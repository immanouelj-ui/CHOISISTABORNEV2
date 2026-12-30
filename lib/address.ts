/** Base Adresse Nationale, servie par l'IGN : gratuite, sans clé, appelée depuis le navigateur. */
const API = "https://data.geopf.fr/geocodage/search";

export type AddressMatch = {
  label: string;
  line1: string;
  postalCode: string;
  city: string;
  /** Le numéro dans la rue est connu, pas seulement la rue. */
  exact: boolean;
  score: number;
};

/** null = service injoignable : on n'empêche jamais une commande pour cette raison. */
export async function searchAddress(query: string, options: { limit?: number; postalCode?: string; signal?: AbortSignal } = {}): Promise<AddressMatch[] | null> {
  const params = new URLSearchParams({ q: query.slice(0, 200), limit: String(options.limit ?? 5), autocomplete: "1" });
  if (options.postalCode) params.set("postcode", options.postalCode);
  try {
    const response = await fetch(`${API}?${params}`, { signal: options.signal ?? AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { features?: { properties: Record<string, any> }[] };
    return (data.features ?? [])
      .map(({ properties: p }) => ({
        label: String(p.label ?? ""),
        line1: String(p.name ?? ""),
        postalCode: String(p.postcode ?? ""),
        city: String(p.city ?? ""),
        exact: p.type === "housenumber",
        score: Number(p.score) || 0,
        type: p.type,
      }))
      .filter((match) => match.type !== "municipality" && match.line1 && match.postalCode)
      .map(({ type: _type, ...match }) => match);
  } catch {
    return null;
  }
}
