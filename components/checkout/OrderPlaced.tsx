"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart-store";
import { trackPurchase } from "@/lib/analytics";

/** Vide le panier et compte la vente, uniquement une fois le paiement accepté. */
export default function OrderPlaced({
  orderNumber,
  total,
  items,
}: {
  orderNumber: string;
  total: number;
  items: { id: string; name: string; price: number; quantity: number }[];
}) {
  const clear = useCartStore((s) => s.clear);

  useEffect(() => {
    const key = `ctb-order-${orderNumber}`;
    try {
      // Un rechargement de la page ne doit ni recompter la vente ni vider un nouveau panier.
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // stockage bloqué : on continue
    }
    clear();
    // Laisse le temps au script Google de se charger au retour de Klarna ou de la banque.
    const timer = setTimeout(() => trackPurchase(orderNumber, total, items), 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber]);

  return null;
}
