import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductReveal from "@/components/products/ProductReveal";
import ProductGallery from "@/components/products/ProductGallery";
import ProductGrid from "@/components/products/ProductGrid";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { getCrossSellProducts, getProductBySlug, getRelatedProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { WITHDRAWAL_DAYS, shippingCostFor } from "@/lib/shipping";
import { formatPrice } from "@/lib/types";

// Les fiches produits utilisent Prisma/Supabase à la demande.
// On évite generateStaticParams() afin que Vercel ne lance pas une requête
// PostgreSQL pour chaque produit pendant le build.
export const dynamic = "force-dynamic";
export const revalidate = 0;

function truncate(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return {};
  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];
  const description = truncate(product.tagline ?? product.description);
  return {
    title: `${product.name} — ${formatPrice(product.price)}`,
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

  const [related, crossSell] = await Promise.all([getRelatedProducts(product, 4), getCrossSellProducts(product, 4)]);
  const relatedIds = new Set(related.map((p) => p.id));
  const completeYourSetup = crossSell.filter((p) => !relatedIds.has(p.id));
  const isCharger = product.productType === "CHARGER";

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
      mpn: product.reference,
      brand: { "@type": "Brand", name: product.brand.name },
      category: product.category.name,
      image: product.images.map((i) => i.url),
      url: `${SITE_URL}/produits/${product.slug}`,
      offers: {
        "@type": "Offer",
        priceCurrency: "EUR",
        price: product.price,
        itemCondition: "https://schema.org/NewCondition",
        availability:
          product.inStock && product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/BackOrder",
        url: `${SITE_URL}/produits/${product.slug}`,
        seller: { "@type": "Organization", name: "CHOISISTABORNE" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: shippingCostFor(product.price), currency: "EUR" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "FR" },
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
      <div className="pointer-events-none absolute inset-x-0 top-28 z-20 px-6 md:px-12">
        <div className="pointer-events-auto mx-auto max-w-content">
          <Breadcrumbs items={crumbs.map((c, i) => (i === crumbs.length - 1 ? { label: c.label } : c))} />
        </div>
      </div>
      <ProductReveal product={product} />
      <ProductGallery product={product} />

      {completeYourSetup.length > 0 && (
        <section className="bg-ink px-6 pt-24 md:px-12" aria-label="Compléter votre installation">
          <div className="mx-auto max-w-content">
            <h2 className="mb-3 font-display text-display-3 font-light text-paper">Complétez votre installation</h2>
            <p className="mb-10 max-w-xl text-sm text-paper/60">
              Rangement, protection et confort : les accessoires les plus utiles autour de votre recharge.
            </p>
            <ProductGrid products={completeYourSetup} />
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-ink px-6 py-24 md:px-12">
          <div className="mx-auto max-w-content">
            <h2 className="mb-10 font-display text-display-3 font-light text-paper">
              {isCharger ? "D'autres bornes qui pourraient vous plaire" : "Dans la même catégorie"}
            </h2>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
