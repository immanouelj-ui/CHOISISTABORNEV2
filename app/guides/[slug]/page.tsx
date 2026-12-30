import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { getBlogPostBySlug, getPriorityCities, getRelatedGuides, withoutNetworkClaims } from "@/lib/content";
import { COMPANY } from "@/lib/company";
import { guideCover } from "@/lib/images";
import GuideTable from "@/components/guides/GuideTable";
import ProductGrid from "@/components/products/ProductGrid";
import { GUIDE_CONTENT } from "@/lib/guide-content";
import { getChargersForGuide } from "@/lib/products";
import { GUIDE_META } from "@/lib/guide-meta";
import { VEHICLE_GUIDES } from "@/lib/vehicle-guides";
import { selectionsForGuide } from "@/lib/selections";
import SelectionLinks from "@/components/products/SelectionLinks";

// Page mise en cache et recalculée au plus une fois par heure : réponse rapide pour Google et les visiteurs.
export const revalidate = 3600;
export const generateStaticParams = () => [];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getBlogPostBySlug(params.slug);
  if (!post) return {};
  const rich = GUIDE_CONTENT[post.slug];
  const title = rich?.metaTitle ?? post.title;
  const description = rich?.metaDescription ?? GUIDE_META[post.slug] ?? post.metaDescription ?? post.excerpt;
  return {
    // Sans le nom du site : Google coupe les titres au-delà d'environ 60 caractères.
    title: { absolute: title },
    description,
    alternates: { canonical: `/guides/${post.slug}` },
    openGraph: {
      title,
      description,
      images: [guideCover(post.coverImage, post.slug)],
    },
  };
}

export default async function GuideArticlePage({ params }: { params: { slug: string } }) {
  const post = await getBlogPostBySlug(params.slug);
  if (!post || !post.isPublished) notFound();
  const rich = GUIDE_CONTENT[post.slug];
  const title = rich?.title ?? post.title;
  const excerpt = rich?.excerpt ?? post.excerpt;
  const [cities, chargers, related] = await Promise.all([
    getPriorityCities(),
    getChargersForGuide(post.slug).catch(() => []),
    getRelatedGuides(post.slug),
  ]);

  const selections = selectionsForGuide(post.slug, post.slug in VEHICLE_GUIDES);

  const crumbs = [
    { label: "Accueil", href: "/" },
    { label: "Conseils & guides", href: "/guides" },
    { label: title },
  ];

  const cover = guideCover(post.coverImage, post.slug);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt,
    image: [new URL(cover, SITE_URL).toString()],
    datePublished: post.publishedAt.toISOString(),
    dateModified: rich ? new Date(rich.updatedAt).toISOString() : post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: COMPANY.brand, url: `${SITE_URL}/a-propos` },
    publisher: { "@type": "Organization", name: "CHOISISTABORNE", url: SITE_URL },
  };

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div data-progress aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-charge" />
      <div className="mx-auto max-w-3xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs, SITE_URL)) }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        {post.category && <p className="mb-4 text-sm font-medium text-charge">{post.category}</p>}
        <h1 className="font-display text-display-2 font-semibold text-paper">{title}</h1>
        <p className="mt-6 text-lg text-paper/70">{excerpt}</p>
        <p className="mt-4 text-sm text-fog">
          Par <Link href="/a-propos" className="underline underline-offset-4">{COMPANY.brand}</Link>, boutique en ligne de
          bornes de recharge. Mis à jour le{" "}
          {new Date(rich?.updatedAt ?? post.updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.
        </p>

        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-ink-raised">
          <Image src={cover} alt={post.title} fill sizes="768px" className="object-cover" priority />
        </div>

        <article className="prose-invert mt-10 max-w-none space-y-6 text-paper/80">
          {rich
            ? rich.sections.map((section) => {
                const List = section.ordered ? "ol" : "ul";
                return (
                  <section key={section.heading} className="space-y-4 pt-4">
                    <h2 className="font-display text-2xl text-paper">{section.heading}</h2>
                    {section.table && <GuideTable {...section.table} caption={section.heading} />}
                    {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {section.list && (
                      <List className={`space-y-3 pl-6 ${section.ordered ? "list-decimal" : "list-disc"}`}>
                        {section.list.map((item) => <li key={item}>{item}</li>)}
                      </List>
                    )}
                  </section>
                );
              })
            : withoutNetworkClaims(post.content.replace(/\r/g, "")).split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {rich && (
            <section className="space-y-4 pt-4">
              <h2 className="font-display text-2xl text-paper">Questions fréquentes</h2>
              {rich.faq.map((item) => (
                <div key={item.question}>
                  <h3 className="font-medium text-paper">{item.question}</h3>
                  <p className="mt-1">{item.answer}</p>
                </div>
              ))}
            </section>
          )}
        </article>

        <div className="mt-16 rounded-3xl border border-line bg-ink-soft p-8 text-center">
          <p className="font-display text-xl text-paper">{rich?.troubleshooting ? "Le problème persiste ?" : "Prêt à choisir votre borne ?"}</p>
          <p className="mt-2 text-paper/60">
            {rich?.troubleshooting
              ? "Décrivez-nous la panne, ou comparez les modèles si votre borne doit être remplacée."
              : "Trouvez la borne adaptée à votre véhicule et faites-la installer par un professionnel."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/produits">Voir les bornes</ButtonLink>
            {rich?.troubleshooting ? (
              <ButtonLink href="/contact" variant="secondary">Décrire ma panne</ButtonLink>
            ) : (
              <ButtonLink href="/installation" variant="secondary">Demander une installation</ButtonLink>
            )}
          </div>
        </div>

        {chargers.length > 0 && (
          <section className="mt-16" aria-label="Bornes disponibles">
            <h2 className="mb-6 font-display text-lg text-paper">Bornes en stock</h2>
            <ProductGrid products={chargers} compact />
          </section>
        )}

        {selections.length > 0 && (
          <nav className="mt-16" aria-label="Bornes liées à ce guide">
            <h2 className="mb-6 font-display text-lg text-paper">Voir les bornes par type</h2>
            <SelectionLinks selections={selections} />
          </nav>
        )}

        {related.length > 0 && (
          <nav className="mt-16" aria-label="Guides liés">
            <h2 className="mb-6 font-display text-lg text-paper">À lire aussi</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {related.map((guide) => (
                <li key={guide.id}>
                  <Link href={`/guides/${guide.slug}`} className="text-sm text-paper/80 underline-offset-4 transition hover:text-paper hover:underline">
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {cities.length > 0 && (
          <div className="mt-16">
            <h2 className="mb-6 font-display text-lg text-paper">Installation près de chez vous</h2>
            <div className="flex flex-wrap gap-2">
              {cities.map((city) => (
                <Link
                  key={city.id}
                  href={`/installation-borne-recharge/${city.department.slug}/${city.slug}`}
                  className="rounded-full border border-line px-4 py-2 text-sm text-paper/80 transition hover:border-charge hover:text-paper"
                >
                  {city.name}
                </Link>
              ))}
              <Link
                href="/installation-borne-recharge"
                className="rounded-full border border-line px-4 py-2 text-sm text-paper/60 transition hover:border-charge hover:text-paper"
              >
                Toutes nos zones d&apos;intervention →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
