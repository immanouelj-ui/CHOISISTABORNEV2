import type { Metadata } from "next";
import Link from "next/link";
import Filters from "@/components/products/Filters";
import ProductGrid from "@/components/products/ProductGrid";
import SelectionLinks from "@/components/products/SelectionLinks";
import { SELECTIONS, SELECTION_GROUPS } from "@/lib/selections";
import { getCategoryContent } from "@/lib/catalog-content";
import { getAllProducts, getBrandsAndCategories, getCategoriesWithCounts, getFilteredProducts } from "@/lib/products";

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
    title: { absolute: "Bornes de recharge pour voiture électrique : prix et modèles" },
    description:
      "Comparez les bornes de recharge 7,4, 11 et 22 kW Teltonika, Schneider, Wallbox, Hager, Legrand et V2C. Prix TTC, stock affiché, livraison Chronopost.",
    // Toutes les combinaisons de filtres pointent vers la page sans filtre et ne sont pas indexées.
    alternates: { canonical: "/produits" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ProduitsPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ brands }, counts, products, allProducts] = await Promise.all([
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
    getAllProducts(),
  ]);

  const filtered = FILTER_KEYS.some((key) => Boolean(searchParams[key]));
  const visibleCategories = counts.filter((c) => c.count > 0);
  // Une marque ou un rayon sans produit n'est pas proposé dans les filtres.
  const stockedBrands = new Set(allProducts.map((p) => p.brand.slug));
  const showPower = products.some((p) => p.productType === "CHARGER");

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12 md:pt-36">
      <div className="mx-auto max-w-content">
        <h1 className="mb-5 max-w-3xl font-display text-display-2 font-semibold text-paper">
          Bornes de recharge pour voiture électrique
        </h1>
        <p className="mb-10 max-w-2xl text-base leading-7 text-paper/70">
          Bornes 7,4 kW monophasées, 11 et 22 kW triphasées, pour la maison, la copropriété ou l&apos;entreprise. Vous hésitez ?
          Le{" "}
          <Link href="/simulateur" className="underline underline-offset-4 hover:text-paper">simulateur</Link> vous aide à
          choisir, et le{" "}
          <Link href="/guides/prix-installation-borne-de-recharge" className="underline underline-offset-4 hover:text-paper">
            guide des prix
          </Link>{" "}
          détaille le coût de la pose.
        </p>

        {!filtered && visibleCategories.length > 0 && (
          <ul className="mb-10 flex flex-wrap gap-3">
            {visibleCategories.map((c) => (
              <li key={c.slug}>
                <Link href={`/boutique/${c.slug}`} className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-charge-dim px-5 py-2.5 text-sm font-semibold text-charge-bright transition-colors hover:bg-charge hover:text-white">
                  {getCategoryContent(c.slug)?.h1 ?? c.name}
                  <span className="font-normal opacity-80">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Filters brands={brands.filter((b) => stockedBrands.has(b.slug))} categories={visibleCategories} showPower={showPower} />
        <p className="mb-6 text-sm text-paper/60">
          {products.length} produit{products.length > 1 ? "s" : ""}
          {filtered ? " pour cette recherche" : ""}
        </p>
        <ProductGrid products={products} />

        {!filtered && (
          <nav aria-label="Bornes par marque, puissance et fonction" className="mt-24 grid gap-8 md:grid-cols-3">
            {SELECTION_GROUPS.map((group) => (
              <div key={group}>
                <h2 className="mb-4 font-display text-xl font-semibold text-paper">Bornes par {group.toLowerCase()}</h2>
                <SelectionLinks selections={SELECTIONS.filter((s) => s.group === group)} />
              </div>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
