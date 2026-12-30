"use client";

import { Minus, Plus } from "lucide-react";
import { inCart, lineKey, useCartStore, type CartLine } from "@/lib/cart-store";
import { LOW_STOCK } from "@/lib/stock";

const BUTTON = "flex h-10 w-10 items-center justify-center text-paper/70 hover:text-paper disabled:cursor-not-allowed disabled:text-paper/25";

export default function QuantityStepper({ line }: { line: CartLine }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const total = useCartStore((s) => inCart(s.lines, line.productId));
  const atMax = line.stock !== undefined && total >= line.stock;
  const low = line.stock !== undefined && line.stock <= LOW_STOCK;

  return (
    <div>
      <div className="flex w-fit items-center rounded-full border border-line">
        <button type="button" onClick={() => setQuantity(lineKey(line), line.quantity - 1)} className={BUTTON} aria-label="Diminuer la quantité"><Minus size={14} /></button>
        <span className="min-w-5 text-center text-sm">{line.quantity}</span>
        <button type="button" disabled={atMax} onClick={() => setQuantity(lineKey(line), line.quantity + 1)} className={BUTTON} aria-label="Augmenter la quantité"><Plus size={14} /></button>
      </div>
      {(low || atMax) && <p className="mt-1.5 text-xs font-medium text-amber-700">{atMax && !low ? `Maximum disponible : ${line.stock}` : `Seulement ${line.stock} en stock`}</p>}
    </div>
  );
}
