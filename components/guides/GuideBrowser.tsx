"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

export type GuideItem = { slug: string; title: string; excerpt: string; topic: string };

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Tous les guides restent dans la page (utile à Google) ; le filtre ne fait que masquer. */
export default function GuideBrowser({ guides, topics }: { guides: GuideItem[]; topics: string[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const visible = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    return new Set(
      guides
        .filter((g) => (!topic || g.topic === topic) && words.every((w) => normalize(`${g.title} ${g.excerpt}`).includes(w)))
        .map((g) => g.slug),
    );
  }, [guides, query, topic]);

  return (
    <>
      <div className="mt-10">
        <label className="flex h-14 max-w-xl items-center gap-3 rounded-full border border-line bg-ink-soft px-5 focus-within:border-charge">
          <Search size={20} aria-hidden="true" className="shrink-0 text-fog" />
          <span className="sr-only">Rechercher un guide</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Votre voiture, une panne, un prix…" className="w-full min-w-0 bg-transparent text-base text-paper placeholder:text-fog focus:outline-none" />
        </label>
        <div role="group" aria-label="Filtrer par thème" className="-mx-6 mt-5 flex gap-2 overflow-x-auto px-6 pb-2 md:mx-0 md:flex-wrap md:px-0">
          {[null, ...topics].map((t) => (
            <button
              key={t ?? "tous"}
              type="button"
              aria-pressed={topic === t}
              onClick={() => setTopic(t)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${topic === t ? "border-charge bg-charge text-white" : "border-line text-paper/80 hover:border-paper/50"}`}
            >
              {t ?? "Tous les guides"}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className={visible.size === 0 ? "mt-12 text-paper/70" : "sr-only"}>
        {visible.size === 0 ? "Aucun guide ne correspond. Essayez un autre mot." : `${visible.size} guides affichés`}
      </p>

      {topics.map((t) => {
        const items = guides.filter((g) => g.topic === t);
        const shown = items.some((g) => visible.has(g.slug));
        return (
          <section key={t} hidden={!shown} className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-paper">{t}</h2>
            <ul className="mt-5 grid gap-x-10 border-t border-line md:grid-cols-2">
              {items.map((g) => (
                <li key={g.slug} hidden={!visible.has(g.slug)} className="border-b border-line">
                  <Link href={`/guides/${g.slug}`} className="group block py-5">
                    <h3 className="font-medium text-paper transition-colors group-hover:text-charge">{g.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-paper/70">{g.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
