import type { Metadata } from "next";
import Link from "next/link";
import Filters from "@/components/products/Filters";
import ProductGrid from "@/components/products/ProductGrid";
import { getCategoryContent } from "@/lib/catalog-content";
import { getBrandsAndCategories, getCategoriesWithCounts, getFilteredProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SearchParams = {
  q?: string;
  category?: string;
  brand?: string;
  minPower?: string;
  maxPrice?: string;
  connectivity?: string;
  sort?: "price-asc" | "price-desc" | "power-desc" | "featured";
};

const FILTER_KEYS = ["q", "category", "brand", "minPower", "maxPrice", "connectivity", "sort"] as const;

export function generateMetadata({ searchParams }: { searchParams: SearchParams }): Metadata {
  const filtered = FILTER_KEYS.some((key) => Boolean(searchParams[key]));
  return {
    title: "Bornes de recharge pour voiture électrique : prix et modèles",
    description:
      "Comparez les bornes de recharge 7,4 kW et 22 kW Schneider, Wallbox, Hager, Legrand, Teltonika et V2C. Prix TTC et paiement sécurisé.",
    // Toutes les combinaisons de filtres pointent vers la page sans filtre et ne sont pas indexées.
    alternates: { canonical: "/produits" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ProduitsPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ brands, categories }, counts, products] = await Promise.all([
    getBrandsAndCategories(),
    getCategoriesWithCounts(),
    getFilteredProducts({
      q: searchParams.q,
      category: searchParams.category,
      brand: searchParams.brand,
      minPower: searchParams.minPower ? parseFloat(searchParams.minPower) : undefined,
      maxPrice: searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined,
      connectivity: searchParams.connectivity,
      sort: searchParams.sort,
    }),
  ]);

  const filtered = FILTER_KEYS.some((key) => Boolean(searchParams[key]));
  const visibleCategories = counts.filter((c) => c.count > 0);
  const showPower = products.some((p) => p.productType === "CHARGER");

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12 md:pt-36">
      <div className="mx-auto max-w-content">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-charge">La boutique IRV’OHM</p>
        <h1 className="mb-3 max-w-3xl font-display text-display-2 font-semibold text-paper">
          Bornes de recharge pour voiture électrique
        </h1>
        <p className="mb-10 max-w-2xl text-base leading-7 text-paper/70">
          Bornes 7,4 kW monophasées et 22 kW triphasées, pour la maison, la copropriété ou l&apos;entreprise. Vous hésitez ?
          Le{" "}
          <Link href="/simulateur" className="underline underline-offset-4 hover:text-paper">simulateur</Link> vous aide à
          choisir, et le{" "}
          <Link href="/guides/prix-installation-borne-de-recharge" className="underline underline-offset-4 hover:text-paper">
            guide des prix
          </Link>{" "}
          détaille le coût de la pose.
        </p>

        {!filtered && visibleCategories.length > 0 && (
          <ul className="mb-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCategories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/boutique/${c.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-ink-soft p-6 transition hover:border-paper/40 hover:bg-ink-raised"
                >
                  <div>
                    <p className="font-display text-xl font-light text-paper">{getCategoryContent(c.slug)?.h1 ?? c.name}</p>
                    <p className="mt-2 text-sm text-paper/60">
                      {c.count} produit{c.count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span aria-hidden="true" className="mt-6 text-paper/40 transition group-hover:translate-x-1 group-hover:text-charge-bright">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Filters brands={brands} categories={categories} showPower={showPower} />
        <p className="mb-6 text-sm text-paper/60">
          {products.length} produit{products.length > 1 ? "s" : ""}
          {filtered ? " pour cette recherche" : ""}
        </p>
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
