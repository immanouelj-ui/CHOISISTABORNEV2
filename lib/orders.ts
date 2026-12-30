/** Statuts de commande utilisés par la boutique (colonne orders.status). */
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Non payée",
  PAID: "À expédier",
  SHIPPED: "Expédiée",
};

/** Lettres et chiffres seulement : la longueur varie selon le service Chronopost. */
const TRACKING_NUMBER = /^[A-Z0-9]{8,20}$/;
const MAX_PARCELS = 10;

/** Numéros séparés par une virgule ou un retour à la ligne. Renvoie null si l'un d'eux est invalide. */
export function parseTrackingNumbers(input: string): string[] | null {
  const numbers = [...new Set(input.split(/[,;\n]/).map((n) => n.replace(/[\s.-]/g, "").toUpperCase()).filter(Boolean))];
  return numbers.length > 0 && numbers.length <= MAX_PARCELS && numbers.every((n) => TRACKING_NUMBER.test(n)) ? numbers : null;
}

/** Relit la colonne orders.trackingNumber (« NUM1, NUM2 »). */
export const trackingNumbersOf = (stored: string | null) => (stored ? stored.split(", ") : []);

export const trackingUrl = (number: string) =>
  `https://www.chronopost.fr/tracking-no-cms/suivi-page?listeNumerosLT=${encodeURIComponent(number)}&langue=fr`;

/** Pour un relais, la commande garde aussi l'adresse du client : inutile de la lui répéter. */
export const deliveryPlace = (shippingAddress: string) => shippingAddress.split(". Adresse du client")[0];
