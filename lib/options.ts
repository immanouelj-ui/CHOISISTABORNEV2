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

/**
 * Photo montrée dans les listes quand plusieurs versions d'une borne partagent la même
 * photo principale : la grille reste variée et montre les couleurs. La fiche, elle, ne change pas.
 */
const CARD_PHOTOS: Record<string, { url: string; color?: string }> = {
  "teltonika-evc3-11kw-triphase-prise-t2s": { url: `${EVC3}-bordeaux.webp`, color: "Bordeaux" },
  "teltonika-teltocharge-22kw-triphase-4g-rfid": { url: `${EVC3}-blanc.webp`, color: "Blanc" },
  "v2c-trydan-22kw-triphase-cable-5m": { url: "/images/products/hd/v2c-trydan-pluie.webp" },
  "v2c-trydan-22kw-triphase-prise-t2s": { url: "/images/products/hd/v2c-trydan-prise-detail.webp" },
  "hager-witty-borne-recharge-7-4kw-t2s-tic": { url: "/images/products/hd/hager-witty-detail.webp" },
};

/** `mainPhoto` = photo principale de la fiche ; si elle a été changée dans l'administration, c'est elle qu'on montre. */
export function cardPhoto(slug: string, mainPhoto?: string) {
  const shared = [`${EVC3}-gris.webp`, "/images/products/hd/v2c-trydan-face.webp", "/images/products/hd/v2c-trydan-prise.webp", "/images/products/hd/hager-witty-face.webp"];
  return mainPhoto && shared.includes(mainPhoto) ? CARD_PHOTOS[slug] : undefined;
}

export const colorPhoto = (mainPhoto?: string, color?: string): string | undefined =>
  mainPhoto && color ? COLOR_PHOTOS[mainPhoto]?.[color] : undefined;
