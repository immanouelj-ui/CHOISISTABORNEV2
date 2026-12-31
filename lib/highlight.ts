import type { ProductDTO } from "@/lib/types";

/** Marque mise en avant sur l'accueil et en tête de la boutique. */
export const HIGHLIGHTED_BRAND = "teltonika";

/** La marque mise en avant d'abord (ses bornes par puissance, puis ses accessoires), le reste dans l'ordre reçu. */
export function highlightedFirst(products: ProductDTO[]): ProductDTO[] {
  const rank = (p: ProductDTO) => (p.brand.slug === HIGHLIGHTED_BRAND ? p.powerKw ?? 1000 : Infinity);
  return [...products].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
}

/** Teltonika : expédition sous 48 h et livraison le lendemain, délai donné par la boutique. Inconnu pour les autres marques. */
const isNextDayDelivery = (brandSlug: string, leadTimeDays: number) => brandSlug === HIGHLIGHTED_BRAND && leadTimeDays === 2;

/** Délai affiché au client. */
export function shippingDelay(brandSlug: string, leadTimeDays: number): string {
  if (isNextDayDelivery(brandSlug, leadTimeDays)) {
    return "Expédition sous 48 h (jours ouvrés), livraison le lendemain de l'expédition";
  }
  const s = leadTimeDays > 1 ? "s" : "";
  return `Expédition estimée sous ${leadTimeDays} jour${s} ouvré${s}`;
}

/** Le même délai pour Google : préparation, puis transport seulement s'il est annoncé au client. */
export function deliveryTimeJsonLd(brandSlug: string, leadTimeDays: number) {
  const days = (minValue: number, maxValue: number) => ({ "@type": "QuantitativeValue", minValue, maxValue, unitCode: "DAY" });
  return {
    "@type": "ShippingDeliveryTime",
    handlingTime: days(0, leadTimeDays),
    transitTime: isNextDayDelivery(brandSlug, leadTimeDays) ? days(1, 1) : undefined,
  };
}
