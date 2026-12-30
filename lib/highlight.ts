import type { ProductDTO } from "@/lib/types";

/** Marque mise en avant sur l'accueil et en tête de la boutique. */
export const HIGHLIGHTED_BRAND = "teltonika";

/** La marque mise en avant d'abord (ses bornes par puissance, puis ses accessoires), le reste dans l'ordre reçu. */
export function highlightedFirst(products: ProductDTO[]): ProductDTO[] {
  const rank = (p: ProductDTO) => (p.brand.slug === HIGHLIGHTED_BRAND ? p.powerKw ?? 1000 : Infinity);
  return [...products].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
}

/** Délai affiché au client. Teltonika : expédition sous 48 h et livraison le lendemain, délai donné par la boutique. */
export function shippingDelay(brandSlug: string, leadTimeDays: number): string {
  if (brandSlug === HIGHLIGHTED_BRAND && leadTimeDays === 2) {
    return "Expédition sous 48 h (jours ouvrés), livraison le lendemain de l'expédition";
  }
  const s = leadTimeDays > 1 ? "s" : "";
  return `Expédition estimée sous ${leadTimeDays} jour${s} ouvré${s}`;
}
