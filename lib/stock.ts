/** En dessous de ce seuil, on affiche le nombre exact restant. */
export const LOW_STOCK = 5;

/** Quantité réellement achetable : « Disponible » décoché vaut zéro, quel que soit le stock saisi. */
export const availableStock = (p: { stock: number; inStock: boolean }) => (p.inStock ? Math.max(0, p.stock) : 0);

export function stockLabel(stock: number) {
  if (stock <= 0) return "Rupture de stock";
  return stock <= LOW_STOCK ? `Seulement ${stock} en stock` : "En stock";
}

/** Clients prévenus par e-mail du retour en stock, pour l'administration. */
export const notifiedText = (count: number) => (count > 1 ? `${count} clients prévenus par e-mail.` : "1 client prévenu par e-mail.");

export const stockTone = (stock: number) =>
  stock <= 0
    ? { text: "text-fog", dot: "bg-fog" }
    : stock <= LOW_STOCK
      ? { text: "text-amber-700", dot: "bg-amber-500" }
      : { text: "text-emerald-700", dot: "bg-emerald-600" };

/** Stock actuel des produits donnés, lu en base. */
export async function fetchStock(ids: string[]): Promise<Record<string, number> | null> {
  if (ids.length === 0) return {};
  ids = [...new Set(ids)];
  try {
    const response = await fetch(`/api/stock?ids=${ids.map(encodeURIComponent).join(",")}`, { cache: "no-store" });
    return response.ok ? ((await response.json()).stock as Record<string, number>) : null;
  } catch {
    // Réseau coupé : le serveur refera de toute façon le contrôle avant le paiement.
    return null;
  }
}
