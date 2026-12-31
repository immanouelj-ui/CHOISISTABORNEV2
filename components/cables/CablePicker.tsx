"use client";

import Link from "next/link";
import { CABLE_GUIDE, decimal, type CableOption } from "@/lib/cables";
import { formatPrice } from "@/lib/types";

/** Choix d'un câble sur la fiche d'une borne à prise. « Sans câble » est toujours le choix de départ. */
export default function CablePicker({ cables, selected, onSelect }: { cables: CableOption[]; selected: string; onSelect: (id: string) => void }) {
  const choices = [{ id: "", title: "Sans câble", detail: "J'ai déjà un câble Type 2", price: "" }].concat(
    cables.map((c) => ({
      id: c.id,
      title: `Câble ${decimal(c.lengthMeters)} m, ${c.phase === "monophase" ? "monophasé" : "triphasé"}`,
      detail: `Jusqu'à ${decimal(c.maxPowerKw)} kW avec cette borne`,
      price: `+ ${formatPrice(c.price)}`,
    })),
  );
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-semibold text-paper">Câble de recharge, non fourni avec la borne</legend>
      <div className="mt-3 grid gap-2">
        {choices.map((c) => (
          <label key={c.id} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors focus-within:ring-2 focus-within:ring-charge ${c.id === selected ? "border-charge bg-charge-dim" : "border-line bg-white hover:border-charge/50"}`}>
            <input type="radio" name="cable" value={c.id} checked={c.id === selected} onChange={() => onSelect(c.id)} className="h-4 w-4 shrink-0 accent-charge" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-paper">{c.title}</span>
              <span className="block text-xs leading-5 text-paper/70">{c.detail}</span>
            </span>
            {c.price && <span className="shrink-0 font-semibold text-paper">{c.price}</span>}
          </label>
        ))}
      </div>
      <Link href={CABLE_GUIDE} className="mt-2 inline-block py-1 text-xs text-paper/70 underline underline-offset-4 hover:text-paper">Quel câble choisir ?</Link>
    </fieldset>
  );
}
