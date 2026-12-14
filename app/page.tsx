import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, Compass, Wrench, BadgeCheck } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import { getPostsBySlugs } from "@/lib/content";
import { getCategoriesWithCounts, getFeaturedProducts } from "@/lib/products";
import { formatPrice } from "@/lib/types";

// La page lit la base à la demande (comme le reste de la boutique) et ne doit
// jamais casser si la base est momentanément indisponible : voir les try/catch.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Accessoires et bornes de recharge pour voiture électrique",
  description:
    "Enrouleurs de câble, abris pour borne, câbles Type 2, protections et bornes de recharge AC : tout pour équiper et organiser votre recharge électrique.",
  alternates: { canonical: "/" },
};

const univers = [
  {
    number: "01",
    title: "Ranger",
    slug: "enrouleurs-cable-recharge",
    description: "Enrouleurs, supports muraux et organiseurs pour garder votre câble de recharge propre et à portée de main.",
    detail: "Une zone de recharge nette",
  },
  {
    number: "02",
    title: "Protéger",
    slug: "preaux-abris-borne",
    description: "Préaux, auvents et abris pour protéger votre borne et votre connecteur de la pluie, de la neige et du soleil.",
    detail: "Des équipements qui durent",
  },
  {
    number: "03",
    title: "Améliorer",
    slug: "gadgets-recharge",
    description: "Housses, supports de pistolet, éclairage : les petits gadgets qui rendent chaque recharge plus simple.",
    detail: "La technologie utile",
  },
  {
    number: "04",
    title: "S'équiper",
    slug: "bornes-residentielles",
    description: "Bornes de recharge AC pour la maison, l'entreprise ou la copropriété, du 7,4 kW monophasé au 22 kW triphasé.",
    detail: "Bornes AC 7,4 à 22 kW",
  },
];

const engagements = [
  ["Compatibilité claire", "Longueur de câble, type de connecteur, fixation : chaque fiche indique avec quoi le produit fonctionne."],
  ["Sélection exigeante", "Des produits choisis pour leur utilité et leur finition, pas pour remplir un catalogue."],
  ["Conseils spécialisés", "Des guides rédigés autour de vraies questions de recharge pour choisir sans se tromper."],
];

const POPULAR_GUIDES = [
  "voyant-rouge-borne-recharge",
  "type-2s-borne-recharge",
  "detecteur-dc-6ma-borne-recharge",
];

export default async function HomePage() {
  const [products, categories, guides] = await Promise.all([
    getFeaturedProducts(4).catch(() => []),
    getCategoriesWithCounts().catch(() => []),
    getPostsBySlugs(POPULAR_GUIDES).catch(() => []),
  ]);
  const available = new Set(categories.filter((c) => c.count > 0).map((c) => c.slug));

  return (
    <main className="min-h-screen bg-ink text-paper">
      <section className="px-6 pb-16 pt-32 md:px-12 md:pb-24 md:pt-40">
        <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="mb-5 inline-flex rounded-full bg-charge-dim px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-charge-bright">
              La boutique de la recharge électrique
            </p>
            <h1 className="font-display text-display-2 font-semibold leading-[1.02] text-paper">
              Accessoires et bornes de recharge pour voiture électrique.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-paper/70 md:text-lg">
              Enrouleurs de câble, abris pour borne, protections et bornes AC : équipez votre recharge avec des produits
              dont la compatibilité est toujours indiquée.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/produits" className="inline-flex items-center rounded-full bg-paper px-8 py-4 text-sm font-semibold text-ink transition hover:bg-charge hover:text-white">
                Voir la boutique
              </Link>
              <Link href="/guides" className="inline-flex items-center rounded-full border border-line px-8 py-4 text-sm font-medium text-paper transition hover:border-paper">
                Lire nos conseils
              </Link>
            </div>
          </div>

          {(() => {
            const hero = products[0];
            const image = hero?.images.find((i) => i.kind === "main") ?? hero?.images[0];
            return (
              <div className="relative">
                <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-charge-dim" />
                {hero && image ? (
                  <Link href={`/produits/${hero.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink-raised ring-1 ring-line lg:aspect-[5/4]">
                    <Image src={image.url} alt={image.alt} fill priority quality={95} sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    <span className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl bg-ink-soft/95 px-5 py-4 shadow-lg backdrop-blur">
                      <span className="min-w-0">
                        <span className="block text-xs uppercase tracking-wide text-fog">{hero.brand.name}</span>
                        <span className="block truncate font-medium text-paper">{hero.name}</span>
                      </span>
                      <span className="shrink-0 font-display text-lg font-semibold text-paper">{formatPrice(hero.price)}</span>
                    </span>
                  </Link>
                ) : (
                  <div className="aspect-[4/3] rounded-[2rem] bg-ink-raised ring-1 ring-line lg:aspect-[5/4]" />
                )}
              </div>
            );
          })()}
        </div>
      </section>

      <section aria-label="Nos engagements" className="border-y border-line bg-ink-soft px-6 py-8 md:px-12">
        <ul className="mx-auto grid max-w-content gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [BadgeCheck, "Compatibilité indiquée", "Sur chaque fiche produit"],
            [CreditCard, "Paiement sécurisé", "Carte bancaire, paiement en 3x"],
            [Compass, "Conseils de spécialistes", "Guides et simulateur de borne"],
            [Wrench, "Installation sur devis", "Par un professionnel"],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof BadgeCheck;
            return (
              <li key={title as string} className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-charge-dim text-charge"><I size={20} /></span>
                <span>
                  <span className="block text-sm font-semibold text-paper">{title as string}</span>
                  <span className="block text-xs text-fog">{text as string}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="univers" className="px-6 py-24 md:px-12 md:py-28">
        <div className="mx-auto max-w-content">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-charge">Les rayons</p>
              <h2 className="max-w-2xl font-display text-display-3 font-light">Chaque détail compte autour de votre recharge.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-paper/60">
              Du garage au coffre de votre voiture, retrouvez ce qui rend la recharge plus pratique et mieux organisée.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {univers.map((item) => {
              const body = (
                <>
                  <div className="flex items-start justify-between">
                    <span className="text-xs tracking-[0.2em] text-charge">{item.number}</span>
                    <span aria-hidden="true" className="text-2xl text-paper/25 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-charge">↗</span>
                  </div>
                  <h3 className="mt-10 font-display text-3xl font-light">{item.title}</h3>
                  <p className="mt-4 max-w-md text-sm leading-6 text-paper/65">{item.description}</p>
                  <p className="mt-7 text-xs uppercase tracking-[0.12em] text-paper/40">
                    {available.has(item.slug) ? item.detail : "Bientôt disponible"}
                  </p>
                </>
              );
              const cls = "group block min-h-[250px] rounded-3xl border border-line bg-ink-soft p-8 transition-all duration-300 md:p-10";
              return available.has(item.slug) ? (
                <Link key={item.number} href={`/boutique/${item.slug}`} className={`${cls} hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(20,23,28,0.4)]`}>
                  {body}
                </Link>
              ) : (
                <article key={item.number} className={cls}>
                  {body}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="px-6 pb-24 md:px-12 md:pb-28" aria-label="Sélection">
          <div className="mx-auto max-w-content">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 className="font-display text-display-3 font-light">La sélection du moment</h2>
              <Link href="/produits" className="text-sm text-paper/70 underline-offset-4 transition hover:text-paper hover:underline">
                Tout voir
              </Link>
            </div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}

      <section className="bg-ink-raised px-6 py-24 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-content gap-14 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-charge">L’esprit ChoisisTaBorne</p>
            <h2 className="font-display text-display-3 font-light">
              Du pratique.<br />Du beau.<br /><span className="font-semibold">Du vraiment utile.</span>
            </h2>
          </div>
          <div className="space-y-8">
            {engagements.map(([title, description], index) => (
              <div key={title} className="border-b border-line pb-7">
                <div className="flex gap-5">
                  <span className="pt-1 text-xs text-charge">0{index + 1}</span>
                  <div>
                    <h3 className="text-lg font-medium">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-paper/60">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="px-6 py-24 md:px-12" aria-label="Conseils">
          <div className="mx-auto max-w-content">
            <h2 className="mb-8 font-display text-display-3 font-light">Les questions les plus posées</h2>
            <ul className="grid gap-4 md:grid-cols-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="block h-full rounded-2xl border border-line p-6 transition hover:border-paper/40">
                    <p className="font-medium text-paper">{g.title}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-paper/60">{g.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="px-6 pb-24 md:px-12 md:pb-28">
        <div className="mx-auto flex max-w-content flex-col justify-between gap-8 rounded-3xl border border-line bg-ink-soft p-8 md:flex-row md:items-center md:p-14">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-charge">Besoin d’un conseil ?</p>
            <h2 className="max-w-xl font-display text-display-3 font-light">
              Trouvons les accessoires adaptés à votre installation.
            </h2>
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center justify-center rounded-full bg-charge px-7 py-4 text-sm font-semibold text-white transition hover:bg-charge-bright">
            Parler à l’équipe
          </Link>
        </div>
      </section>
    </main>
  );
}
