"use client";

import { useCartStore } from "@/lib/cart-store";

/** Prévient le client quand le stock a changé depuis l'ajout au panier. */
export default function CartNotices({ className = "" }: { className?: string }) {
  const notices = useCartStore((s) => s.notices);
  return (
    <div role="status" className={notices.length > 0 ? className : ""}>
      {notices.length > 0 && (
        <div className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {notices.map((n) => <p key={n}>{n}</p>)}
        </div>
      )}
    </div>
  );
}
