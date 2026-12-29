"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart-store";
import { fetchStock } from "@/lib/stock";

/** Relit le stock réel quand le panier s'affiche : il a pu être ajouté il y a plusieurs jours. */
export function useCartStock(active = true) {
  const ids = useCartStore((s) => s.lines.map((l) => l.productId).sort().join(","));
  useEffect(() => {
    if (!active || !ids) return;
    let cancelled = false;
    fetchStock(ids.split(",")).then((stock) => {
      if (stock && !cancelled) useCartStore.getState().applyStock(stock);
    });
    return () => {
      cancelled = true;
    };
  }, [active, ids]);
}
