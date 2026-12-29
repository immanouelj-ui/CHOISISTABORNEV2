/**
 * Événements e-commerce. Sans consentement, le mode Consent de Google bloque
 * les cookies : on peut donc appeler ces fonctions sans condition.
 */
type Item = { id: string; name: string; price: number; quantity: number };

function gtag(...args: unknown[]) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") window.gtag(...args);
}

const toItems = (items: Item[]) =>
  items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity }));

export function trackCommerce(event: "add_to_cart" | "begin_checkout", items: Item[]) {
  gtag("event", event, {
    currency: "EUR",
    value: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    items: toItems(items),
  });
}

/** Achat : événement standard + conversion Google Ads si le libellé est configuré. */
export function trackPurchase(orderNumber: string, value: number, items: Item[]) {
  gtag("event", "purchase", { transaction_id: orderNumber, currency: "EUR", value, items: toItems(items) });
  const sendTo = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL;
  if (sendTo) gtag("event", "conversion", { send_to: sendTo, transaction_id: orderNumber, currency: "EUR", value });
}
