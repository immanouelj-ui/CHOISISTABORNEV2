"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

type Option = { name: string; slug: string };
type Choice = { value: string; label: string };

const POWER: Choice[] = [
  { value: "7.4", label: "7,4 kW et plus" },
  { value: "22", label: "22 kW" },
];
const CONNECTIVITY: Choice[] = [
  { value: "wifi", label: "Wi-Fi" },
  { value: "wifi_bluetooth", label: "Wi-Fi + Bluetooth" },
  { value: "wifi_4g", label: "Wi-Fi + 4G" },
  { value: "none", label: "Sans connectivité" },
];
const SORT: Choice[] = [
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
  { value: "power-desc", label: "Puissance" },
];
const FILTERS = ["category", "brand", "minPower", "connectivity"];

const toChoices = (options: Option[]) => options.map((o) => ({ value: o.slug, label: o.name }));

export default function Filters({ brands, categories, showPower = true }: { brands: Option[]; categories: Option[]; showPower?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [open, setOpen] = useState(false);

  const activeCount = FILTERS.filter((key) => searchParams.get(key)).length;
  const hasAny = activeCount > 0 || Boolean(searchParams.get("q")) || Boolean(searchParams.get("sort"));

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.push(query ? `/produits?${query}` : "/produits", { scroll: false });
  };

  const reset = () => {
    setQ("");
    router.push("/produits", { scroll: false });
  };

  const select = (key: string, label: string, options: Choice[]) => {
    const value = searchParams.get(key) ?? "";
    return (
      <select
        key={key}
        aria-label={label}
        value={value}
        onChange={(e) => updateParam(key, e.target.value || null)}
        className={`h-11 w-full min-w-0 rounded-full border bg-ink-soft px-4 text-sm lg:w-auto ${value ? "border-charge font-medium text-charge-bright" : "border-line text-paper/85"}`}
      >
        <option value="">{label}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  };

  return (
    <div className="mb-8 flex flex-col gap-3 border-b border-line pb-6 lg:flex-row lg:items-center">
      <div className="flex gap-3 lg:w-72 lg:shrink-0">
        <form
          role="search"
          onSubmit={(e) => { e.preventDefault(); updateParam("q", q.trim() || null); }}
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-ink-soft px-4 focus-within:border-charge"
        >
          <Search size={16} aria-hidden="true" className="shrink-0 text-fog" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Rechercher un produit"
            placeholder="Rechercher"
            className="w-full min-w-0 bg-transparent text-base text-paper placeholder:text-fog focus:outline-none lg:text-sm"
          />
        </form>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="filtres"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-ink-soft px-4 text-sm font-medium text-paper lg:hidden"
        >
          <SlidersHorizontal size={16} aria-hidden="true" /> Filtrer{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
      </div>

      <div id="filtres" className={`${open ? "grid" : "hidden"} grid-cols-2 gap-3 lg:flex lg:flex-1 lg:flex-wrap`}>
        {categories.length > 1 && select("category", "Usage", toChoices(categories))}
        {brands.length > 1 && select("brand", "Marque", toChoices(brands))}
        {showPower && select("minPower", "Puissance", POWER)}
        {select("connectivity", "Connectivité", CONNECTIVITY)}
        {select("sort", "Trier par", SORT)}
      </div>

      {hasAny && (
        <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-charge underline-offset-4 hover:underline lg:self-auto">
          <X size={15} aria-hidden="true" /> Tout effacer
        </button>
      )}
    </div>
  );
}
