import type { ProductDTO } from "@/lib/types";

/** Marque mise en avant sur l'accueil et en tête de la boutique. */
export const HIGHLIGHTED_BRAND = "teltonika";

/** La marque mise en avant d'abord (ses bornes par puissance, puis ses accessoires), le reste dans l'ordre reçu. */
export function highlightedFirst(products: ProductDTO[]): ProductDTO[] {
  const rank = (p: ProductDTO) => (p.brand.slug === HIGHLIGHTED_BRAND ? p.powerKw ?? 1000 : Infinity);
  return [...products].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
}

/** Transport en Chrono 18, délai donné par la boutique : livraison le lendemain de l'expédition. */
const TRANSIT_DAYS = 1;

/** Délai affiché au client. */
export function shippingDelay(leadTimeDays: number): string {
  const s = leadTimeDays > 1 ? "s" : "";
  const dispatch = leadTimeDays === 2 ? "Expédition sous 48 h (jours ouvrés)" : `Expédition estimée sous ${leadTimeDays} jour${s} ouvré${s}`;
  return `${dispatch}, livraison le lendemain de l'expédition`;
}

/** Le même délai pour Google : préparation, puis transport. */
export function deliveryTimeJsonLd(leadTimeDays: number) {
  const days = (minValue: number, maxValue: number) => ({ "@type": "QuantitativeValue", minValue, maxValue, unitCode: "DAY" });
  return {
    "@type": "ShippingDeliveryTime",
    handlingTime: days(0, leadTimeDays),
    transitTime: days(TRANSIT_DAYS, TRANSIT_DAYS),
  };
}
