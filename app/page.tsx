import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CreditCard, RotateCcw, Truck, Wrench } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import { getPostsBySlugs } from "@/lib/content";
import { getCategoriesWithCounts, getFeaturedProducts } from "@/lib/products";
import { formatPrice } from "@/lib/types";
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from "@/lib/shipping";

// La page lit la base à la demande (comme le reste de la boutique) et ne doit
// jamais casser si la base est momentanément indisponible : voir les try/catch.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Borne de recharge pour voiture électrique : maison et entreprise",
  description:
    "Achetez votre borne de recharge 7,4 kW ou 22 kW : Schneider, Wallbox, Hager, Legrand, Teltonika, V2C. Prix TTC, conseils et installation sur devis.",
  alternates: { canonical: "/" },
};

const univers = [
  {
    title: "Pour la maison",
    slug: "bornes-residentielles",
    description: "Bornes murales de 7,4 à 22 kW pour un garage, une allée ou une façade.",
  },
  {
    title: "Pour l'entreprise et la copropriété",
    slug: "bornes-professionnelles",
    description: "Bornes avec badge RFID, 4G et supervision pour plusieurs utilisateurs.",
  },
  {
    title: "Ranger son câble",
    slug: "enrouleurs-cable-recharge",
    description: "Enrouleurs, supports muraux et organiseurs pour câble de recharge.",
  },
  {
    title: "Protéger sa borne",
    slug: "preaux-abris-borne",
    description: "Préaux, auvents et abris contre la pluie, la neige et le soleil.",
  },
  {
    title: "Accessoires",
    slug: "gadgets-recharge",
    description: "Housses, supports de pistolet et éclairage.",
  },
];

const engagements = [
  ["Des caractéristiques complètes", "Puissance, phase, type de prise, longueur de câble : chaque fiche indique ce qu'il faut vérifier avant d'acheter."],
  ["Un catalogue court", "Quelques modèles de marques reconnues, pour comparer sans s'y perdre."],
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
  // Un rayon vide n'est pas montré : « Bientôt disponible » donne l'image d'un site inachevé.
  const available = new Set(categories.filter((c) => c.count > 0).map((c) => c.slug));
  const rayons = univers.filter((item) => available.has(item.slug));

  return (
    <main className="min-h-screen bg-ink text-paper">
      <section className="px-6 pb-16 pt-32 md:px-12 md:pb-24 md:pt-40">
        <div className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="mb-5 inline-flex rounded-full bg-charge-dim px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-charge-bright">
              7,4 kW monophasé · 22 kW triphasé
            </p>
            <h1 className="font-display text-display-2 font-semibold leading-[1.02] text-paper">
              La borne de recharge adaptée à votre voiture et à votre maison.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-paper/70 md:text-lg">
              Schneider, Wallbox, Hager, Legrand, Teltonika, V2C : comparez, commandez en ligne et demandez un devis
              d&apos;installation si vous en avez besoin.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/produits" className="inline-flex items-center rounded-full bg-paper px-8 py-4 text-sm font-semibold text-ink transition hover:bg-charge hover:text-white">
                Voir les bornes et les prix
              </Link>
              <Link href="/simulateur" className="inline-flex items-center rounded-full border border-line px-8 py-4 text-sm font-medium text-paper transition hover:border-paper">
                M&apos;aider à choisir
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
            [Truck, "Livraison Chronopost", `${formatPrice(SHIPPING_FEE)}, offerte dès ${formatPrice(FREE_SHIPPING_FROM)}`],
            [CreditCard, "Paiement sécurisé", "Carte bancaire, paiement en 3x"],
            [RotateCcw, "14 jours pour changer d'avis", "Après la livraison"],
            [Wrench, "Installation sur devis", "Par un professionnel"],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Truck;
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

      {products.length > 0 && (
        <section className="px-6 py-20 md:px-12 md:py-24" aria-label="Sélection">
          <div className="mx-auto max-w-content">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 className="font-display text-display-3 font-light">Nos bornes de recharge</h2>
              <Link href="/produits" className="text-sm text-paper/70 underline-offset-4 transition hover:text-paper hover:underline">
                Tout voir
              </Link>
            </div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}

      {rayons.length > 0 && (
        <section id="univers" className="px-6 pb-24 md:px-12 md:pb-28">
          <div className="mx-auto max-w-content">
            <h2 className="mb-10 font-display text-display-3 font-light">Où allez-vous recharger ?</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {rayons.map((item) => (
                <Link
                  key={item.slug}
                  href={`/boutique/${item.slug}`}
                  className="group flex items-start justify-between gap-6 rounded-3xl border border-line bg-ink-soft p-8 transition-colors hover:border-charge md:p-10"
                >
                  <span>
                    <span className="block font-display text-2xl">{item.title}</span>
                    <span className="mt-3 block max-w-md text-sm leading-6 text-paper/65">{item.description}</span>
                  </span>
                  <ArrowRight size={22} aria-hidden="true" className="mt-1 shrink-0 text-charge" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-ink-raised px-6 py-24 md:px-12 md:py-28">
        <div className="mx-auto grid max-w-content gap-14 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <h2 className="font-display text-display-3 font-light">
              Acheter une borne sans se tromper.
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
              Dites-nous votre voiture et votre logement, nous vous aidons à choisir.
            </h2>
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center justify-center rounded-full bg-charge px-7 py-4 text-sm font-semibold text-white transition hover:bg-charge-bright">
            Poser une question
          </Link>
        </div>
      </section>
    </main>
  );
}
