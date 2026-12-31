import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CreditCard, MessageCircle, RotateCcw, Truck } from "lucide-react";
import ChargeTime from "@/components/home/ChargeTime";
import BrandHighlight from "@/components/home/BrandHighlight";
import MediaStage from "@/components/home/MediaStage";
import ProductGrid from "@/components/products/ProductGrid";
import { ButtonLink } from "@/components/ui/Button";
import WaveDivider from "@/components/ui/WaveDivider";
import { COMPANY } from "@/lib/company";
import { getPostsBySlugs } from "@/lib/content";
import { getAllProducts, getCategoriesWithCounts } from "@/lib/products";
import { HIGHLIGHTED_BRAND, highlightedFirst } from "@/lib/highlight";
import { variantGroup } from "@/lib/variants";
import { formatPrice } from "@/lib/types";
import { FREE_SHIPPING_FROM, SHIPPING_FEES, WITHDRAWAL_DAYS } from "@/lib/shipping";

// La page lit la base à la demande (comme le reste de la boutique) et ne doit
// jamais casser si la base est momentanément indisponible : voir les try/catch.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Borne de recharge pour voiture électrique : maison et entreprise",
  description:
    "Achetez votre borne de recharge 7,4, 11 ou 22 kW : Teltonika, Schneider, Wallbox, Hager, Legrand, V2C. Prix TTC, stock affiché et livraison Chronopost.",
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
    title: "Câbles de recharge",
    slug: "cables-de-recharge",
    description: "Câbles Type 2 pour brancher la voiture à une borne à prise.",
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
  const [catalog, categories, guides] = await Promise.all([
    getAllProducts().catch(() => []),
    getCategoriesWithCounts().catch(() => []),
    getPostsBySlugs(POPULAR_GUIDES).catch(() => []),
  ]);
  // Un rayon vide n'est pas montré : « Bientôt disponible » donne l'image d'un site inachevé.
  const available = new Set(categories.filter((c) => c.count > 0).map((c) => c.slug));
  const rayons = univers.filter((item) => available.has(item.slug));

  const chargers = highlightedFirst(catalog.filter((p) => p.productType === "CHARGER" && p.powerKw));
  const highlighted = chargers.filter((p) => p.brand.slug === HIGHLIGHTED_BRAND);
  const others = chargers.filter((p) => p.brand.slug !== HIGHLIGHTED_BRAND);
  // Les produits cochés « à la une » dans l'administration passent en premier.
  const ranked = [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)];
  // Une seule version de chaque borne d'abord : la grille montre des modèles différents.
  const isFirstVersion = (p: (typeof ranked)[number]) => {
    const versions = variantGroup(p.slug).map((v) => v.slug);
    return versions.length === 0 || ranked.find((r) => versions.includes(r.slug)) === p;
  };
  const products = [...ranked.filter(isFirstVersion), ...ranked.filter((p) => !isFirstVersion(p))].slice(0, 8);
  const inStock = chargers.filter((p) => p.stock > 0).length;
  const hero = chargers[0];

  return (
    <div className="bg-ink text-paper">
      <section className="px-6 pb-14 pt-24 md:px-12 md:pb-20 md:pt-32">
        <div className="mx-auto grid max-w-content items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="rise-in">
            <h1 className="text-balance font-display text-display-2 font-semibold text-paper">
              La borne de recharge adaptée à votre voiture et à votre maison
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-paper/75 md:text-lg md:leading-8">
              Teltonika, Schneider, Wallbox, Hager, Legrand, V2C : comparez les prix, commandez en ligne et
              recevez votre borne par Chronopost.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/produits" size="lg">Voir les bornes et les prix</ButtonLink>
              <ButtonLink href="/simulateur" variant="secondary" size="lg">M&apos;aider à choisir</ButtonLink>
            </div>
            <p className="mt-7 text-sm text-paper/75">
              {inStock > 1 && <>{inStock} modèles en stock. </>}Vous avez {WITHDRAWAL_DAYS} jours après la livraison pour changer d&apos;avis.
            </p>
          </div>

          <div className="unveil overflow-hidden rounded-[2rem] border border-line bg-ink-soft">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image data-parallax src="/images/hero/hero-main.webp" alt="Borne de recharge posée contre un mur en briques, branchée à une voiture électrique" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
            {hero && (
              <Link href={`/produits/${hero.slug}`} className="group flex items-center justify-between gap-4 px-5 py-4 md:px-6">
                <span className="min-w-0">
                  <span className="block text-sm text-fog">Notre sélection</span>
                  <span className="mt-0.5 line-clamp-2 block font-semibold leading-snug text-paper transition-colors group-hover:text-charge">{hero.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3 font-display text-xl font-semibold text-paper">
                  {formatPrice(hero.price)}
                  <ArrowRight size={20} aria-hidden="true" className="text-charge transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Nos engagements" className="border-y border-line bg-ink-soft px-6 py-8 md:px-12">
        <ul className="mx-auto grid max-w-content grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {[
            [Truck, "Livraison Chronopost", `Dès ${formatPrice(SHIPPING_FEES.pickup)}, offerte à partir de ${formatPrice(FREE_SHIPPING_FROM)}`],
            [CreditCard, "Paiement sécurisé", "Carte bancaire, paiement en 3x"],
            [RotateCcw, "14 jours pour changer d'avis", "Après la livraison"],
            [MessageCircle, "Conseil avant l'achat", `Au ${COMPANY.phone}`],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Truck;
            return (
              <li key={title as string} className="group flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-charge-dim text-charge transition duration-300 ease-premium group-hover:-rotate-12 group-hover:scale-110 group-hover:bg-charge group-hover:text-white"><I size={20} /></span>
                <span>
                  <span className="block text-sm font-semibold text-paper">{title as string}</span>
                  <span className="block text-sm text-fog">{text as string}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {highlighted.length > 0 && <BrandHighlight products={highlighted} />}

      {products.length > 0 && (
        <section className="px-6 py-16 md:px-12 md:py-24" aria-label="Sélection">
          <div className="mx-auto max-w-content">
            <div className="mb-10 flex items-end justify-between gap-6">
              <h2 className="font-display text-display-3 font-semibold">{highlighted.length > 0 ? "Nos autres bornes de recharge" : "Nos bornes de recharge"}</h2>
              <Link href="/produits" className="shrink-0 py-2 text-sm font-semibold text-charge underline-offset-4 hover:underline">
                Tout voir
              </Link>
            </div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}

      {rayons.length > 0 && (
        <section id="univers" className="px-6 pb-16 md:px-12 md:pb-20">
          <div className="mx-auto max-w-content">
            <h2 className="mb-10 font-display text-display-3 font-semibold">Où allez-vous recharger ?</h2>
            <div data-reveal-group className="grid gap-4 md:grid-cols-2">
              {rayons.map((item) => (
                <div key={item.slug}>
                <Link
                  href={`/boutique/${item.slug}`}
                  data-tilt
                  data-glow
                  className="group flex h-full items-start justify-between gap-6 rounded-3xl bg-charge-dim p-7 md:p-10"
                >
                  <span>
                    <span className="block font-display text-2xl font-semibold">{item.title}</span>
                    <span className="mt-3 block max-w-md text-sm leading-6 text-paper/75">{item.description}</span>
                  </span>
                  <ArrowRight size={22} aria-hidden="true" className="mt-1 shrink-0 text-charge transition-transform group-hover:translate-x-1" />
                </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <WaveDivider />
      <ChargeTime />
      <WaveDivider className="-mt-px rotate-180 text-night" />

      <MediaStage />

      <section className="px-6 py-14 md:px-12 md:py-20">
        <div className="mx-auto grid max-w-content gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <h2 className="font-display text-display-3 font-semibold">
              Acheter une borne sans se tromper.
            </h2>
          </div>
          <div data-reveal-group>
            {engagements.map(([title, description]) => (
              <div key={title} className="border-t border-line py-6">
                <h3 className="font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 max-w-xl leading-7 text-paper/75">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section className="px-6 py-14 md:px-12 md:py-20" aria-label="Conseils">
          <div className="mx-auto max-w-content">
            <h2 className="mb-8 font-display text-display-3 font-semibold">Les questions les plus posées</h2>
            <ul data-reveal-group className="grid gap-4 md:grid-cols-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="block h-full rounded-2xl border border-line bg-ink-soft p-6 transition-colors hover:border-charge">
                    <p className="font-display text-lg font-semibold leading-snug text-paper">{g.title}</p>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-paper/75">{g.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="px-6 pb-14 md:px-12 md:pb-20">
        <div data-reveal className="mx-auto flex max-w-content flex-col justify-between gap-8 rounded-3xl border border-line bg-ink-soft p-8 md:flex-row md:items-center md:p-14">
          <div>
            <h2 className="max-w-xl font-display text-display-3 font-semibold">
              Dites-nous votre voiture et votre logement, nous vous aidons à choisir.
            </h2>
          </div>
          <ButtonLink href="/contact" size="lg" className="shrink-0">Poser une question</ButtonLink>
        </div>
      </section>
    </div>
  );
}
