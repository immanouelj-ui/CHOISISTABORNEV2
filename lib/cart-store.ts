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
  /** Couleur de façade choisie, pour les bornes qui en proposent plusieurs. */
  color?: string;
  /** Stock connu au dernier contrôle ; absent des paniers enregistrés avant cette règle. */
  stock?: number;
};

/** Une même borne en deux couleurs fait deux lignes, qui partagent le même stock. */
export const lineKey = (l: { productId: string; color?: string }) => (l.color ? `${l.productId}:${l.color}` : l.productId);

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  lastAddedKey: string | null;
  notices: string[];
  open: () => void;
  close: () => void;
  toggle: () => void;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number, openDrawer?: boolean) => void;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  applyStock: (stock: Record<string, number>) => void;
  clear: () => void;
};

const clamp = (quantity: number, stock?: number) => (stock === undefined ? quantity : Math.min(quantity, stock));

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      lastAddedKey: null,
      notices: [],
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),
      addItem: (line, quantity = 1, openDrawer = true) => {
        const key = lineKey(line);
        const existing = get().lines.find((l) => lineKey(l) === key);
        const already = existing?.quantity ?? 0;
        const added = clamp(quantity, line.stock === undefined ? undefined : line.stock - inCart(get().lines, line.productId));
        if (added <= 0) {
          // Tout le stock est déjà dans le panier : on le montre, sans rien ajouter.
          set({ lines: get().lines.map((l) => (l.productId === line.productId ? { ...l, stock: line.stock } : l)), isOpen: openDrawer });
          return;
        }
        trackCommerce("add_to_cart", [{ id: line.productId, name: line.name, price: line.price, quantity: added }]);
        if (existing) {
          set({
            lines: get().lines.map((l) =>
              lineKey(l) === key ? { ...l, ...line, quantity: already + added } : l,
            ),
            isOpen: openDrawer,
            lastAddedKey: key,
            notices: [],
          });
        } else {
          set({
            lines: [...get().lines, { ...line, quantity: added }],
            isOpen: openDrawer,
            lastAddedKey: key,
            notices: [],
          });
        }
      },
      removeItem: (key) => set({ lines: get().lines.filter((l) => lineKey(l) !== key), notices: [] }),
      setQuantity: (key, quantity) =>
        set({
          lines:
            quantity <= 0
              ? get().lines.filter((l) => lineKey(l) !== key)
              : get().lines.map((l) =>
                  lineKey(l) === key
                    ? { ...l, quantity: clamp(quantity, l.stock === undefined ? undefined : l.stock - (inCart(get().lines, l.productId) - l.quantity)) }
                    : l,
                ),
          notices: [],
        }),
      applyStock: (stock) => {
        const notices: string[] = [];
        const remaining = { ...stock };
        const lines = get().lines.flatMap((l) => {
          const left = stock[l.productId];
          if (left === undefined) return [l];
          if (left <= 0) {
            notices.push(`« ${l.name} » est en rupture de stock et a été retiré de votre panier.`);
            return [];
          }
          // Déjà pris par la même borne dans une autre couleur.
          const free = remaining[l.productId];
          remaining[l.productId] = Math.max(0, free - l.quantity);
          if (free <= 0) {
            notices.push(`« ${l.name} » (${l.color}) a été retiré : seulement ${left} en stock, toutes couleurs comprises.`);
            return [];
          }
          if (l.quantity > free) notices.push(`« ${l.name} » : seulement ${left} en stock, la quantité a été ajustée.`);
          return [{ ...l, stock: left, quantity: clamp(l.quantity, free) }];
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

/** Quantité déjà au panier pour ce produit, toutes couleurs comprises. */
export const inCart = (lines: CartLine[], productId: string) =>
  lines.reduce((sum, l) => (l.productId === productId ? sum + l.quantity : sum), 0);

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0);
export const cartTotal = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity * l.price, 0);
