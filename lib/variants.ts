/**
 * Versions d'une même borne vendues chacune avec sa propre fiche, son prix et son stock.
 * La fiche propose de passer de l'une à l'autre. Une version retirée de la vente disparaît du choix.
 */
const VARIANT_ROWS = { power: "Réseau et puissance", output: "Sortie", linky: "Lecture du compteur Linky" };
type VariantKey = keyof typeof VARIANT_ROWS;
export type VariantChoice = { slug: string } & Partial<Record<VariantKey, string>>;

const VARIANT_GROUPS: VariantChoice[][] = [
  [
    { slug: "v2c-trydan-7-4kw-monophase-prise-t2s", power: "Monophasé 7,4 kW", output: "Prise T2S" },
    { slug: "v2c-trydan-7-4kw-gestion-dynamique-solaire", power: "Monophasé 7,4 kW", output: "Câble 5 m" },
    { slug: "v2c-trydan-22kw-triphase-prise-t2s", power: "Triphasé 22 kW", output: "Prise T2S" },
    { slug: "v2c-trydan-22kw-triphase-cable-5m", power: "Triphasé 22 kW", output: "Câble 5 m" },
  ],
  [
    { slug: "hager-witty-one-7-4kw-t2s-sans-carte-tic", linky: "Sans carte TIC" },
    { slug: "hager-witty-borne-recharge-7-4kw-t2s-tic", linky: "Avec carte TIC filaire" },
  ],
];

export const variantGroup = (slug: string): VariantChoice[] =>
  VARIANT_GROUPS.find((group) => group.some((v) => v.slug === slug)) ?? [];

/** Pour chaque choix proposé, la fiche à ouvrir en gardant les autres choix quand elle existe. */
export function variantOptions(variants: VariantChoice[], slug: string) {
  const current = variants.find((v) => v.slug === slug);
  if (!current || variants.length < 2) return [];
  const keys = Object.keys(VARIANT_ROWS) as VariantKey[];
  return keys
    .map((key) => ({
      label: VARIANT_ROWS[key],
      options: [...new Set(variants.map((v) => v[key]).filter((value): value is string => !!value))].map((value) => {
        const same = variants.filter((v) => v[key] === value);
        const closest = same.find((v) => keys.every((k) => k === key || v[k] === current[k])) ?? same[0];
        return { value, slug: closest.slug, selected: current[key] === value };
      }),
    }))
    .filter((row) => row.options.length > 1);
}
