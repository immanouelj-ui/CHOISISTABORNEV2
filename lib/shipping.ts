/** Tarifs de livraison : une seule source pour le panier, le paiement, les CGV et Google. */
export const FREE_SHIPPING_FROM = 1000;

export type DeliveryMode = "home" | "pickup";

/** Prix TTC par commande, en dessous du seuil de livraison offerte. */
export const SHIPPING_FEES: Record<DeliveryMode, number> = { home: 19.9, pickup: 9.9 };

export const shippingCostFor = (subtotalTTC: number, mode: DeliveryMode) =>
  subtotalTTC >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEES[mode];

/** Modes proposés au client. `carrier` est enregistré sur la commande. */
export const DELIVERY_MODES: { id: DeliveryMode; label: string; text: string; carrier: string }[] = [
  { id: "home", label: "Chronopost à domicile", text: "Livraison à l'adresse de votre choix", carrier: "Chronopost à domicile" },
  { id: "pickup", label: "Chronopost en point relais", text: "Retrait dans le relais Pickup de votre choix", carrier: "Chronopost relais Pickup" },
];

/** Un relais refuse les colis de plus de 20 kg : au-delà de ce nombre d'articles, livraison à domicile seulement. */
export const PICKUP_MAX_ITEMS = 2;

/** Délai légal de rétractation pour un achat à distance. */
export const WITHDRAWAL_DAYS = 14;
