/**
 * Versions d'une même borne vendues chacune avec sa propre fiche, son prix et son stock.
 * La fiche propose de passer de l'une à l'autre. Une version retirée de la vente disparaît du choix.
 */
export type VariantChoice = { slug: string; power: string; output: string };

const VARIANT_GROUPS: VariantChoice[][] = [
  [
    { slug: "v2c-trydan-7-4kw-monophase-prise-t2s", power: "Monophasé 7,4 kW", output: "Prise T2S" },
    { slug: "v2c-trydan-7-4kw-gestion-dynamique-solaire", power: "Monophasé 7,4 kW", output: "Câble 5 m" },
    { slug: "v2c-trydan-22kw-triphase-prise-t2s", power: "Triphasé 22 kW", output: "Prise T2S" },
    { slug: "v2c-trydan-22kw-triphase-cable-5m", power: "Triphasé 22 kW", output: "Câble 5 m" },
  ],
  // La puissance est écrite dans le choix : la version à câble n'existe qu'en 7,4 kW monophasé.
  [
    { slug: "wallbox-pulsar-max-22kw-coul-noir", power: "Pulsar Max", output: "Prise T2S, 7,4 à 22 kW" },
    { slug: "wallbox-pulsar-max-7-4kw-cable-t2s-5m", power: "Pulsar Max", output: "Câble 5 m, 7,4 kW" },
  ],
];

export const variantGroup = (slug: string): VariantChoice[] =>
  VARIANT_GROUPS.find((group) => group.some((v) => v.slug === slug)) ?? [];

/** Pour chaque réseau et chaque sortie, la fiche à ouvrir en gardant l'autre choix quand elle existe. */
export function variantOptions(variants: VariantChoice[], slug: string) {
  const current = variants.find((v) => v.slug === slug);
  if (!current || variants.length < 2) return [];
  const row = (label: string, key: "power" | "output", other: "power" | "output") => ({
    label,
    options: [...new Set(variants.map((v) => v[key]))].map((value) => {
      const same = variants.filter((v) => v[key] === value);
      return { value, slug: (same.find((v) => v[other] === current[other]) ?? same[0]).slug, selected: current[key] === value };
    }),
  });
  return [row("Réseau et puissance", "power", "output"), row("Sortie", "output", "power")].filter((r) => r.options.length > 1);
}
