import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import ProductGrid from "@/components/products/ProductGrid";
import { getCategoryContent } from "@/lib/catalog-content";
import { getPostsBySlugs } from "@/lib/content";
import { getCategoriesWithCounts, getProductsByCategorySlug } from "@/lib/products";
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params.categorie);
  if (!data) return {};
  const { category, content } = data;
  return {
    title: content?.metaTitle ?? category.name,
    description: content?.metaDescription ?? category.description ?? undefined,
    alternates: { canonical: `/boutique/${category.slug}` },
    // Une catégorie sans produit ne doit pas être indexée (page sans valeur).
    robots: category.count === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params }: Props) {
  const data = await load(params.categorie);
  if (!data) notFound();
  const { category, categories, content } = data;

  const [products, guides] = await Promise.all([
    getProductsByCategorySlug(category.slug),
    getPostsBySlugs(content?.guideSlugs ?? []),
  ]);

  const crumbs = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/produits" },
    { label: category.name },
  ];

  const jsonLd = [
    breadcrumbJsonLd(
      crumbs.map((c) => ({ ...c, href: c.href ?? `/boutique/${category.slug}` })),
      SITE_URL,
    ),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: content?.h1 ?? category.name,
      description: content?.metaDescription,
      url: `${SITE_URL}/boutique/${category.slug}`,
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
          <h1 className="font-display text-display-2 font-light text-paper">{content?.h1 ?? category.name}</h1>
          {content?.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="mt-5 text-base leading-7 text-paper/70">
              {paragraph}
            </p>
          ))}
        </header>

        <nav aria-label="Autres catégories" className="mt-10 flex flex-wrap gap-2">
          {categories
            .filter((c) => c.count > 0 || c.slug === category.slug)
            .map((c) => (
              <Link
                key={c.slug}
                href={`/boutique/${c.slug}`}
                aria-current={c.slug === category.slug ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  c.slug === category.slug
                    ? "border-charge bg-charge text-white"
                    : "border-line text-paper/75 hover:border-paper/40 hover:text-paper"
                }`}
              >
                {c.name}
              </Link>
            ))}
        </nav>

        <section className="mt-12" aria-label="Produits">
          {products.length > 0 ? (
            <>
              <p className="mb-6 text-sm text-paper/60">
                {products.length} produit{products.length > 1 ? "s" : ""}
              </p>
              <ProductGrid products={products} />
            </>
          ) : (
            <div className="rounded-3xl border border-line bg-ink-soft p-10 text-center">
              <p className="font-display text-2xl font-light text-paper">Cette sélection arrive bientôt.</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-paper/60">
                Dites-nous ce que vous cherchez, nous vous répondons avec une recommandation compatible avec votre installation.
              </p>
              <Link href="/contact" className="mt-6 inline-flex rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink transition hover:bg-charge hover:text-white">
                Demander un produit
              </Link>
            </div>
          )}
        </section>

        {content && (
          <section className="mt-24 grid gap-12 md:grid-cols-[1fr_1fr]" aria-label="Guide d'achat">
            <div>
              <h2 className="font-display text-display-3 font-light text-paper">{content.guide.title}</h2>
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
              <h2 className="font-display text-display-3 font-light text-paper">Questions fréquentes</h2>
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

        {guides.length > 0 && (
          <section className="mt-20" aria-label="Guides associés">
            <h2 className="font-display text-display-3 font-light text-paper">Nos conseils pour bien choisir</h2>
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
