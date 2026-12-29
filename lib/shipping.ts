/** Tarifs de livraison : une seule source pour le panier, le paiement, les CGV et Google. */
export const SHIPPING_FEE = 9.9;
export const FREE_SHIPPING_FROM = 1000;

export const shippingCostFor = (subtotalTTC: number) => (subtotalTTC >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);

/** Délai légal de rétractation pour un achat à distance. */
export const WITHDRAWAL_DAYS = 14;
