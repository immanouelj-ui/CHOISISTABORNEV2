/**
 * Référence interne et adresse de page générées à partir de la marque et du nom.
 * Utilisé par le formulaire (aperçu) et par le serveur (valeur définitive, rendue unique).
 */

/** Toute référence créée par la boutique commence ainsi : elle ne vient pas du fabricant. */
export const INTERNAL_PREFIX = "CB-";
export const isInternalReference = (reference: string) => reference.startsWith(INTERNAL_PREFIX);

const plain = (value: string) =>
  value
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export function slugify(value: string, max = 80) {
  const slug = plain(value)
    .replace(/['’]/g, "")
    .replace(/(\d)\s*kw\b/g, "$1kw")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= max) return slug;
  const cut = slug.slice(0, max + 1);
  return cut.slice(0, cut.lastIndexOf("-") > 0 ? cut.lastIndexOf("-") : max);
}

export function productSlug(brand: string, name: string) {
  const nameSlug = slugify(name);
  const firstBrandWord = slugify(brand).split("-")[0];
  if (!nameSlug || !firstBrandWord || nameSlug.split("-").includes(firstBrandWord)) return nameSlug;
  return slugify(`${brand} ${name}`);
}

const NOISE = new Set(["borne", "bornes", "recharge", "de", "du", "des", "la", "le", "les", "l", "d", "et", "a", "au", "pour", "avec", "en", "kw"]);

export function internalReference(brand: string, name: string) {
  const brandWords = slugify(brand).split("-").filter(Boolean);
  const words = slugify(name.replace(/(\d)[.,](\d)/g, "$1$2"))
    .split("-")
    .filter((word) => word && !NOISE.has(word) && !brandWords.includes(word))
    .slice(0, 4)
    .map((word) => word.slice(0, 10));
  const parts = [brandWords[0]?.slice(0, 10), ...words].filter(Boolean);
  return parts.length ? `${INTERNAL_PREFIX}${parts.join("-").toUpperCase()}` : "";
}

/** Première valeur libre : base, base-2, base-3… */
export function firstFree(base: string, taken: Iterable<string>) {
  const used = new Set([...taken].map((value) => value.toLowerCase()));
  if (!used.has(base.toLowerCase())) return base;
  let n = 2;
  while (used.has(`${base}-${n}`.toLowerCase())) n += 1;
  return `${base}-${n}`;
}

export const priceWithoutVat = (priceTTC: number, vatRate: number) =>
  Math.round((priceTTC / (1 + vatRate / 100)) * 100) / 100;
