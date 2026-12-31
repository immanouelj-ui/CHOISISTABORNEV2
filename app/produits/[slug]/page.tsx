import TeltonikaStory from "@/components/products/TeltonikaStory";
import TrydanStory from "@/components/products/TrydanStory";
import { HIGHLIGHTED_BRAND, deliveryTimeJsonLd } from "@/lib/highlight";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductReveal from "@/components/products/ProductReveal";
import ProductGallery from "@/components/products/ProductGallery";
import ProductNotices from "@/components/products/ProductNotices";
import ProductGrid from "@/components/products/ProductGrid";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { isCable } from "@/lib/cables";
import { getCablesForCharger, getCrossSellProducts, getProductBySlug, getProductVariants, getRelatedProducts } from "@/lib/products";
import { isInternalReference } from "@/lib/product-ids";
import { SITE_URL } from "@/lib/site";
import { WITHDRAWAL_DAYS, shippingCostFor } from "@/lib/shipping";
import SelectionLinks from "@/components/products/SelectionLinks";
import { SELECTIONS } from "@/lib/selections";
import { productSeo } from "@/lib/product-seo";

// Les fiches produits utilisent Prisma/Supabase à la demande.
// On évite generateStaticParams() afin que Vercel ne lance pas une requête
// PostgreSQL pour chaque produit pendant le build.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return {};
  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];
  const { title, description } = productSeo(product);
  return {
    // Sans le nom du site : Google coupe les titres au-delà d'environ 60 caractères.
    title: { absolute: title },
    description,
    openGraph: {
      title: `${product.name} — CHOISISTABORNE`,
      description,
      images: main ? [main.url] : undefined,
    },
    alternates: { canonical: `/produits/${product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [related, crossSell, variants, cables] = await Promise.all([
    getRelatedProducts(product, 4),
    getCrossSellProducts(product, 4),
    getProductVariants(product.slug),
    getCablesForCharger(product),
  ]);
  const relatedIds = new Set(related.map((p) => p.id));
  const completeYourSetup = crossSell.filter((p) => !relatedIds.has(p.id));
  const isCharger = product.productType === "CHARGER";
  const available = product.inStock && product.stock > 0;

  const crumbs = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/produits" },
    { label: product.category.name, href: `/boutique/${product.category.slug}` },
    { label: product.name, href: `/produits/${product.slug}` },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      sku: product.sku,
      // Une référence créée par la boutique n'est pas celle du fabricant : on ne la déclare pas à Google.
      mpn: isInternalReference(product.reference) ? undefined : product.reference,
      brand: { "@type": "Brand", name: product.brand.name },
      category: product.category.name,
      image: product.images.map((i) => new URL(i.url, SITE_URL).toString()),
      url: `${SITE_URL}/produits/${product.slug}`,
      offers: {
        "@type": "Offer",
        priceCurrency: "EUR",
        price: product.price,
        itemCondition: "https://schema.org/NewCondition",
        availability: available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${SITE_URL}/produits/${product.slug}`,
        seller: { "@type": "Organization", name: "CHOISISTABORNE" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          // Le tarif à domicile : Google ne doit jamais annoncer moins que le prix payé.
          shippingRate: { "@type": "MonetaryAmount", value: shippingCostFor(product.price, "home"), currency: "EUR" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "FR" },
          // En rupture, la fiche n'annonce aucun délai : Google non plus.
          deliveryTime: available ? deliveryTimeJsonLd(product.leadTimeDays) : undefined,
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "FR",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: WITHDRAWAL_DAYS,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
        },
      },
    },
    breadcrumbJsonLd(crumbs, SITE_URL),
  ];

  return (
    <>
      {jsonLd.map((block, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }} />
      ))}
      <div className="px-6 pt-24 md:px-12 md:pt-28">
        <div className="mx-auto max-w-content">
          <Breadcrumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c))} />
        </div>
      </div>
      <ProductReveal key={product.id} product={product} variants={variants} cables={cables} />
      <ProductGallery product={product} />
      <ProductNotices slug={product.slug} brand={product.brand.name} />
      {isCharger && product.brand.slug === HIGHLIGHTED_BRAND && <TeltonikaStory />}
      {isCharger && product.brand.slug === "v2c" && <TrydanStory hasCable={product.connectorType === "ATTACHED_CABLE"} />}

      {completeYourSetup.length > 0 && (
        <section className="bg-ink px-6 pt-24 md:px-12" aria-label={isCharger ? "Compléter votre installation" : isCable(product) ? "Bornes compatibles" : "Borne compatible"}>
          <div className="mx-auto max-w-content">
            <h2 className="mb-3 font-display text-display-3 font-semibold text-paper">
              {isCharger ? "Complétez votre installation" : isCable(product) ? "Bornes compatibles" : "Borne compatible"}
            </h2>
            <p className="mb-10 max-w-xl text-sm text-paper/60">
              {isCharger
                ? "Les accessoires compatibles avec cette borne."
                : isCable(product)
                  ? "Ces bornes ont une prise Type 2 : ce câble s'y branche."
                  : "Cet accessoire fonctionne avec la borne ci-dessous."}
            </p>
            <ProductGrid products={completeYourSetup} />
          </div>
        </section>
      )}

      {isCharger && (
        <section className="bg-ink px-6 pt-24 md:px-12" aria-label="Comparer avec d'autres bornes">
          <div className="mx-auto max-w-content">
            <h2 className="mb-6 font-display text-display-3 font-semibold text-paper">Comparer avec d&apos;autres bornes</h2>
            <SelectionLinks selections={SELECTIONS.filter((s) => s.match(product))} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-ink px-6 py-24 md:px-12">
          <div className="mx-auto max-w-content">
            <h2 className="mb-10 font-display text-display-3 font-semibold text-paper">
              {isCharger ? "D'autres bornes qui pourraient vous plaire" : "Dans la même catégorie"}
            </h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
