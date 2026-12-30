import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import ProductGrid from "@/components/products/ProductGrid";
import { getCategoryContent } from "@/lib/catalog-content";
import { getPostsBySlugs } from "@/lib/content";
import SelectionLinks from "@/components/products/SelectionLinks";
import CompareTable from "@/components/products/CompareTable";
import { getCategoriesWithCounts, getProductsByCategorySlug, getProductsWithSpecs } from "@/lib/products";
import { MIN_PRODUCTS, SELECTIONS, getSelection, productsOf, selectionHref, type Selection } from "@/lib/selections";
import { formatPrice } from "@/lib/types";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = { params: { categorie: string } };

async function load(slug: string) {
  const categories = await getCategoriesWithCounts();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const content = getCategoryContent(slug);
  return { category, categories, content };
}

/** Produits et textes d'une page par marque, puissance ou fonction. */
const loadSelection = cache(async (selection: Selection) => {
  const products = productsOf(selection, await getProductsWithSpecs());
  const from = products.length ? formatPrice(Math.min(...products.map((p) => p.price))) : "";
  return { products, description: from ? selection.metaDescription({ from }) : selection.intro[0] };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const selection = getSelection(params.categorie);
  if (selection) {
    const { products, description } = await loadSelection(selection);
    const image = products[0]?.images[0]?.url;
    return {
      title: { absolute: selection.metaTitle },
      description,
      alternates: { canonical: selectionHref(selection) },
      openGraph: { title: selection.metaTitle, description, images: image ? [image] : undefined },
      // Avec une seule borne, la fiche du produit répond mieux à la recherche.
      robots: products.length < MIN_PRODUCTS ? { index: false, follow: true } : undefined,
    };
  }
  const data = await load(params.categorie);
  if (!data) return {};
  const { category, content } = data;
  return {
    title: content ? { absolute: content.metaTitle } : category.name,
    description: content?.metaDescription ?? category.description ?? undefined,
    alternates: { canonical: `/boutique/${category.slug}` },
    // Une catégorie sans produit ne doit pas être indexée (page sans valeur).
    robots: category.count === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params }: Props) {
  const selection = getSelection(params.categorie);
  const data = selection ? null : await load(params.categorie);
  if (!selection && !data) notFound();
  const content = selection ?? data?.content;
  const slug = params.categorie;
  const name = selection ? selection.label : data!.category.name;
  const categories = data?.categories ?? [];

  const [{ products, description }, guides] = await Promise.all([
    selection
      ? loadSelection(selection)
      : getProductsByCategorySlug(slug).then((items) => ({ products: items, description: data?.content?.metaDescription })),
    getPostsBySlugs(content?.guideSlugs ?? []),
  ]);
  // Les caractéristiques ne servent qu'au tableau : la grille n'en a pas besoin côté navigateur.
  const cards = products.map(({ specifications: _specs, ...p }) => p);

  const crumbs = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/produits" },
    { label: name },
  ];

  const jsonLd = [
    breadcrumbJsonLd(
      crumbs.map((c) => ({ ...c, href: c.href ?? `/boutique/${slug}` })),
      SITE_URL,
    ),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: content?.h1 ?? name,
      description,
      url: `${SITE_URL}/boutique/${slug}`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: products.length,
        itemListElement: products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/produits/${p.slug}`,
          name: p.name,
        })),
      },
    },
  ];

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-content">
        <Breadcrumbs items={crumbs} />

        <header className="mt-8 max-w-3xl">
          <h1 className="font-display text-display-2 font-semibold text-paper">{(content?.h1 ?? name).replace(/(\d) kW/g, "$1\u00a0kW")}</h1>
          {content?.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-5 text-base leading-7 text-paper/70">
              {paragraph}
            </p>
          ))}
        </header>

        {selection && (
          <nav aria-label={`Autres pages par ${selection.group.toLowerCase()}`} className="mt-10">
            <SelectionLinks selections={SELECTIONS.filter((s) => s.group === selection.group)} current={slug} />
          </nav>
        )}
        {!selection && <nav aria-label="Autres catégories" className="mt-10 flex flex-wrap gap-2">
          {categories
            .filter((c) => c.count > 0 || c.slug === slug)
            .map((c) => (
              <Link
                key={c.slug}
                href={`/boutique/${c.slug}`}
                aria-current={c.slug === slug ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  c.slug === slug
                    ? "border-charge bg-charge text-white"
                    : "border-line text-paper/75 hover:border-paper/40 hover:text-paper"
                }`}
              >
                {c.name}
              </Link>
            ))}
        </nav>}

        <section className="mt-12" aria-label="Produits">
          {products.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-paper/60">
                {products.length} produit{products.length > 1 ? "s" : ""}
              </p>
              <ProductGrid products={cards} />
            </>
          ) : (
            <div className="rounded-3xl border border-line bg-ink-soft p-10 text-center">
              <p className="font-display text-2xl font-light text-paper">Cette sélection arrive bientôt.</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-paper/60">
                Dites-nous ce que vous cherchez, nous vous répondons avec une recommandation compatible avec votre installation.
              </p>
              <Link href="/contact" className="mt-6 inline-flex rounded-full btn-wave btn-wave-primary bg-paper px-6 py-3 text-sm font-semibold text-white">
                Demander un produit
              </Link>
            </div>
          )}
        </section>

        {selection && products.length >= MIN_PRODUCTS && (
          <section className="mt-24" aria-label="Tableau comparatif">
            <h2 className="mb-6 font-display text-display-3 font-semibold text-paper">Comparer les modèles</h2>
            <CompareTable products={products} />
          </section>
        )}

        {content && (
          <section className="mt-24 grid gap-12 md:grid-cols-[1fr_1fr]" aria-label="Guide d'achat">
            <div>
              <h2 className="font-display text-display-3 font-semibold text-paper">{content.guide.title}</h2>
              <dl className="mt-8 space-y-6">
                {content.guide.points.map((point) => (
                  <div key={point.heading}>
                    <dt className="font-medium text-paper">{point.heading}</dt>
                    <dd className="mt-1 text-sm leading-6 text-paper/65">{point.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className="font-display text-display-3 font-semibold text-paper">Questions fréquentes</h2>
              <div className="mt-8 divide-y divide-line border-y border-line">
                {content.faq.map((item) => (
                  <details key={item.question} className="group py-4">
                    <summary className="cursor-pointer list-none font-medium text-paper marker:hidden">
                      {item.question}
                    </summary>
                    <p className="mt-3 text-sm leading-6 text-paper/65">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {selection && (
          <nav className="mt-20" aria-label="Autres façons de choisir">
            <h2 className="mb-6 font-display text-display-3 font-semibold text-paper">Continuer votre recherche</h2>
            <SelectionLinks selections={SELECTIONS.filter((s) => s.group !== selection.group)} />
          </nav>
        )}

        {guides.length > 0 && (
          <section className="mt-20" aria-label="Guides associés">
            <h2 className="font-display text-display-3 font-semibold text-paper">Nos conseils pour bien choisir</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="block h-full rounded-2xl border border-line p-6 transition hover:border-paper/40">
                    <p className="font-medium text-paper">{g.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
