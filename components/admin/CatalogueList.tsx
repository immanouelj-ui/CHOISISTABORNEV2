"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import StockEditor, { type Saved } from "@/components/admin/StockEditor";
import { LOW_STOCK } from "@/lib/stock";

export type CatalogueItem = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  category: string;
  priceTTC: number;
  stock: number;
  inStock: boolean;
  isActive: boolean;
  /** Clients à prévenir au retour en stock. */
  waiting: number;
  image: string | null;
};

const FILTERS: Array<{ id: string; label: string; test: (p: CatalogueItem) => boolean }> = [
  { id: "all", label: "Tous", test: () => true },
  { id: "low", label: "Stock bas", test: (p) => p.stock > 0 && p.stock <= LOW_STOCK },
  { id: "out", label: "Rupture", test: (p) => p.stock <= 0 },
  { id: "off", label: "Vente coupée", test: (p) => !p.inStock },
  { id: "hidden", label: "Brouillons", test: (p) => !p.isActive },
];

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function CatalogueList({ products }: { products: CatalogueItem[] }) {
  const [items, setItems] = useState(products);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  const test = FILTERS.find((f) => f.id === filter)!.test;
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const visible = items.filter((p) => {
    const haystack = normalize(`${p.name} ${p.brand} ${p.sku} ${p.category}`);
    return test(p) && words.every((word) => haystack.includes(word));
  });

  function update(item: CatalogueItem, next: Saved, text?: string) {
    setItems((list) => list.map((p) => (p.id === item.id ? { ...p, stock: next.stock, inStock: next.inStock, waiting: next.waiting ?? p.waiting } : p)));
    setMessage(text ? `${item.name} : ${text}` : "");
  }

  return (
    <>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher un article"
          aria-label="Chercher un article"
          className="w-full rounded-xl border border-line bg-ink-soft px-4 py-3 text-base outline-none focus:border-charge lg:max-w-sm"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les articles">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 rounded-full border px-4 text-sm ${filter === f.id ? "border-charge bg-charge text-ink" : "border-line bg-ink-soft hover:border-charge/50"}`}
            >
              {f.label} ({items.filter(f.test).length})
            </button>
          ))}
        </div>
      </div>

      <p role="status" className={message ? "mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" : "sr-only"}>{message}</p>

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-ink-soft">
        {visible.map((p) => (
          <li key={p.id} className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_110px_390px_100px] lg:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-raised">
                {p.image && <Image src={p.image} alt="" fill sizes="64px" className="object-contain p-1" />}
              </div>
              <div className="min-w-0">
                <p className="font-medium leading-snug">{p.name}</p>
                <p className="mt-1 break-words text-xs text-paper/60">{p.sku} · {p.category}</p>
                {!p.isActive && <span className="mt-2 inline-block rounded-full bg-ink-raised px-2.5 py-1 text-xs font-medium">Brouillon, pas visible sur le site</span>}
                {p.waiting > 0 && <span className="mt-2 block text-xs font-medium text-amber-700">{p.waiting > 1 ? `${p.waiting} clients attendent son retour` : "1 client attend son retour"}</span>}
              </div>
            </div>
            <p className="text-sm font-medium">{p.priceTTC.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</p>
            <StockEditor id={p.id} name={p.name} stock={p.stock} inStock={p.inStock} onSaved={(next, text) => update(p, next, text)} />
            <Link href={`/admin/catalogue/${p.id}`} aria-label={`Modifier ${p.name}`} className="flex min-h-11 items-center justify-center rounded-xl border border-line px-4 text-sm hover:border-charge/50">Modifier</Link>
          </li>
        ))}
        {visible.length === 0 && <li className="p-6 text-sm text-paper/60">Aucun article ici.</li>}
      </ul>
    </>
  );
}
