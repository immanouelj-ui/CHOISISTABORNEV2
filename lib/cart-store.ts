"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { trackCommerce } from "@/lib/analytics";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  quantity: number;
  /** Stock connu au dernier contrôle ; absent des paniers enregistrés avant cette règle. */
  stock?: number;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  lastAddedId: string | null;
  notices: string[];
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number, openDrawer?: boolean) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  applyStock: (stock: Record<string, number>) => void;
  clear: () => void;
};

const clamp = (quantity: number, stock?: number) => (stock === undefined ? quantity : Math.min(quantity, stock));

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      lastAddedId: null,
      notices: [],
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (line, quantity = 1, openDrawer = true) => {
        const existing = get().lines.find((l) => l.productId === line.productId);
        const already = existing?.quantity ?? 0;
        const added = clamp(already + quantity, line.stock) - already;
        if (added <= 0) {
          // Tout le stock est déjà dans le panier : on le montre, sans rien ajouter.
          set({ lines: get().lines.map((l) => (l.productId === line.productId ? { ...l, stock: line.stock } : l)), isOpen: openDrawer });
          return;
        }
        trackCommerce("add_to_cart", [{ id: line.productId, name: line.name, price: line.price, quantity: added }]);
        if (existing) {
          set({
            lines: get().lines.map((l) =>
              l.productId === line.productId ? { ...l, ...line, quantity: already + added } : l,
            ),
            isOpen: openDrawer,
            lastAddedId: line.productId,
            notices: [],
          });
        } else {
          set({
            lines: [...get().lines, { ...line, quantity: added }],
            isOpen: openDrawer,
            lastAddedId: line.productId,
            notices: [],
          });
        }
      },
      removeItem: (productId) => set({ lines: get().lines.filter((l) => l.productId !== productId), notices: [] }),
      setQuantity: (productId, quantity) =>
        set({
          lines:
            quantity <= 0
              ? get().lines.filter((l) => l.productId !== productId)
              : get().lines.map((l) => (l.productId === productId ? { ...l, quantity: clamp(quantity, l.stock) } : l)),
          notices: [],
        }),
      applyStock: (stock) => {
        const notices: string[] = [];
        const lines = get().lines.flatMap((l) => {
          const left = stock[l.productId];
          if (left === undefined) return [l];
          if (left <= 0) {
            notices.push(`« ${l.name} » est en rupture de stock et a été retiré de votre panier.`);
            return [];
          }
          if (l.quantity > left) notices.push(`« ${l.name} » : seulement ${left} en stock, la quantité a été ajustée.`);
          return [{ ...l, stock: left, quantity: clamp(l.quantity, left) }];
        });
        // Un second contrôle sans changement n'efface pas un message pas encore lu.
        set(notices.length > 0 ? { lines, notices } : { lines });
      },
      clear: () => set({ lines: [], notices: [] }),
    }),
    {
      name: "choisistaborne-cart",
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity * l.price, 0);
