/**
 * Couleurs de façade proposées à la vente. Elles sont saisies dans la fiche, comme une
 * caractéristique « Option / Couleur de façade » : « Noir, Gris, Blanc ». Même prix et
 * même stock pour toutes : le choix est seulement noté dans la commande.
 */
export const OPTION_GROUP = "Option";
export const COLOR_OPTION = "Couleur de façade";

export function facadeColors(specifications: { group: string; name: string; value: string }[] = []): string[] {
  const option = specifications.find((s) => s.group === OPTION_GROUP && s.name === COLOR_OPTION);
  return option ? option.value.split(",").map((color) => color.trim()).filter(Boolean) : [];
}

/** Nom enregistré dans la commande, les e-mails et l'administration. */
export const nameWithColor = (name: string, color?: string) => (color ? `${name} (façade : ${color.toLowerCase()})` : name);

/** Pastilles indicatives : la teinte exacte est celle du fabricant. */
export const COLOR_SWATCHES: Record<string, string> = {
  Noir: "#17181A",
  Gris: "#45535C",
  Bordeaux: "#5E262E",
  Blanc: "#F4F4F1",
  Marron: "#573A2B",
};

const EVC3 = "/images/products/hd/teltonika-evc3";
/** Photo de chaque façade, rangée sous la photo principale de la fiche. Une couleur absente n'a pas encore de photo. */
const COLOR_PHOTOS: Record<string, Record<string, string>> = {
  [`${EVC3}-gris.webp`]: {
    Gris: `${EVC3}-gris.webp`,
    Noir: `${EVC3}-noir.webp`,
    Bordeaux: `${EVC3}-bordeaux.webp`,
    Blanc: `${EVC3}-blanc.webp`,
    Marron: `${EVC3}-marron.webp`,
  },
};

/** Façades sans photo du fabricant : l'image est une photo recolorée, la fiche le dit. */
export const ILLUSTRATED_COLORS = ["Noir"];

export const colorPhoto = (mainPhoto?: string, color?: string): string | undefined =>
  mainPhoto && color ? COLOR_PHOTOS[mainPhoto]?.[color] : undefined;
