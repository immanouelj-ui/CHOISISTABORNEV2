"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cableLine, decimal, type CableOption } from "@/lib/cables";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/types";

/** Rappel dans le panier : une borne à prise s'y trouve, sans aucun câble. */
export default function CartCableOffer({ active = true }: { active?: boolean }) {
  const ids = useCartStore((s) => [...new Set(s.lines.map((l) => l.productId))].sort().join(","));
  const addItem = useCartStore((s) => s.addItem);
  const isOpen = useCartStore((s) => s.isOpen);
  const [offer, setOffer] = useState<{ ids: string; cables: CableOption[] }>({ ids: "", cables: [] });

  useEffect(() => {
    if (!active || !ids) return;
    const controller = new AbortController();
    fetch(`/api/cables?ids=${ids.split(",").map(encodeURIComponent).join(",")}`, { cache: "no-store", signal: controller.signal })
      .then((r) => (r.ok ? r.json() : { cables: [] }))
      .then(({ cables }) => setOffer({ ids, cables }))
      // Simple suggestion : sans réponse, le panier s'affiche sans elle.
      .catch(() => {});
    return () => controller.abort();
  }, [active, ids]);

  // Une réponse qui date d'un autre contenu du panier n'est pas montrée.
  if (offer.ids !== ids || offer.cables.length === 0) return null;
  return (
    <section aria-label="Ajouter un câble de recharge" className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <p className="font-semibold text-paper">Votre borne est livrée sans câble</p>
      <p className="mt-1 text-sm text-paper/70">Sans câble Type 2 dans votre voiture, il vous en faut un pour recharger.</p>
      <ul className="mt-3 divide-y divide-line">
        {offer.cables.slice(0, 3).map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 py-3 last:pb-0">
            <span className="min-w-0 text-sm">
              <span className="block font-medium text-paper">Câble {decimal(c.lengthMeters)} m, {c.phase === "monophase" ? "monophasé" : "triphasé"}</span>
              <span className="block text-paper/70">{formatPrice(c.price)}, jusqu&apos;à {decimal(c.maxPowerKw)} kW</span>
            </span>
            <Button size="sm" variant="secondary" className="min-h-11 shrink-0" aria-label={`Ajouter le câble ${c.name}`} onClick={() => addItem(cableLine(c), 1, isOpen)}>
              Ajouter
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
