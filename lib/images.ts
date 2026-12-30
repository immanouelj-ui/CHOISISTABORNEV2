const HD = "/images/products/hd";
const SCENES = "/images/scenes";

/** Photos larges, assez grandes pour un bandeau pleine largeur (pages villes et départements). */
const WIDE_SCENES = [
  `${HD}/teltocharge-maison.webp`,
  `${HD}/v2c-trydan-maison.webp`,
  `${SCENES}/legrand-garage.webp`,
  `${HD}/teltocharge-parking.webp`,
  `${SCENES}/schneider-allee.webp`,
  `${HD}/v2c-trydan-application.webp`,
  `${SCENES}/legrand-mur-gris.webp`,
];

/** Photos plus petites, pour l'image d'un guide. Toutes montrent des marques vendues dans la boutique. */
const GUIDE_SCENES = [
  ...WIDE_SCENES,
  `${SCENES}/wallbox-briques.webp`,
  `${SCENES}/v2c-terrasse.webp`,
  `${SCENES}/wallbox-solaire.webp`,
  `${SCENES}/wallbox-jardin.webp`,
  `${SCENES}/v2c-usage.webp`,
  `${SCENES}/wallbox-hiver.webp`,
];

/** Anciens dessins provisoires (borne au trait sur fond noir) encore cités comme couverture de guides en base. */
const PLACEHOLDER = /\/(abb-terra-ac|easee-one|zaptec-go-2|myenergi-zappi|legrand-green-up-(detail|main)|delta-ac-mini-installation)[^/]*\.webp$/;

function hashString(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

const pick = (list: string[], seed: string) => list[hashString(seed) % list.length];

/**
 * Choisit une image de mise en avant de façon déterministe à partir d'un slug,
 * pour varier les visuels d'une page à l'autre sans dupliquer la même image.
 */
export const pickShowcaseImage = (seed: string): string => pick(WIDE_SCENES, seed);

/** Couverture d'un guide : celle de la base, ou une vraie photo si elle manque ou n'est qu'un dessin provisoire. */
export const guideCover = (cover: string | null, slug: string): string =>
  !cover || PLACEHOLDER.test(cover) ? pick(GUIDE_SCENES, slug) : cover;
