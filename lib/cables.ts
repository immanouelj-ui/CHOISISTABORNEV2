import type { ProductDTO } from "@/lib/types";

/**
 * Câbles de recharge Type 2 vendus avec les bornes à prise.
 *
 * Un câble est un accessoire rangé dans la catégorie « Câbles de recharge », avec sa
 * longueur, son alimentation et sa puissance. Dès qu'un câble est en vente et en stock,
 * il est proposé sur la fiche des bornes à prise et dans le panier. Sans câble, rien
 * n'est proposé : les fiches rappellent seulement qu'il n'est pas fourni.
 */
export const CABLE_CATEGORY = "cables-de-recharge";
export const CABLE_GUIDE = "/guides/cable-de-recharge-type-2";

/** Les quatre calibres de câble Type 2 vendus pour la maison et l'entreprise. */
export const CABLE_TYPES = [
  { id: "TRI-32", label: "Triphasé 32 A (22 kW)", phaseType: "TRI", powerKw: 22 },
  { id: "TRI-16", label: "Triphasé 16 A (11 kW)", phaseType: "TRI", powerKw: 11 },
  { id: "MONO-32", label: "Monophasé 32 A (7,4 kW)", phaseType: "MONO", powerKw: 7.4 },
  { id: "MONO-16", label: "Monophasé 16 A (3,7 kW)", phaseType: "MONO", powerKw: 3.7 },
];

type Electric = Pick<ProductDTO, "phase" | "powerKw">;
export type CableOption = Pick<ProductDTO, "id" | "slug" | "name" | "price" | "stock" | "phase"> & {
  brand: string;
  image: string;
  lengthMeters: number;
  /** Puissance maximale de l'ensemble borne et câble. */
  maxPowerKw: number;
};

/** Un câble mal renseigné (sans longueur ou sans puissance) n'est jamais proposé avec une borne. */
export const isCable = (p: Pick<ProductDTO, "productType" | "category" | "powerKw" | "cableLengthMeters">) =>
  p.productType === "ACCESSORY" && p.category.slug === CABLE_CATEGORY && Boolean(p.powerKw && p.cableLengthMeters);

export const needsCable = (p: Pick<ProductDTO, "productType" | "connectorType">) =>
  p.productType === "CHARGER" && p.connectorType === "T2S";

const amps = ({ phase, powerKw }: Electric) => ((powerKw ?? 0) > (phase === "monophase" ? 3.7 : 11) ? 32 : 16);

/** Puissance que le câble laisse passer avec cette borne ; 0 si l'association n'a pas de sens. */
export function powerWithCable(charger: Electric, cable: Electric) {
  const cableTri = cable.phase !== "monophase";
  // Une borne seulement triphasée se vend avec un câble triphasé.
  if (charger.phase === "triphase" && !cableTri) return 0;
  const a = Math.min(amps(charger), amps(cable));
  return charger.phase !== "monophase" && cableTri ? (a === 32 ? 22 : 11) : a === 32 ? 7.4 : 3.7;
}

/** Câbles en stock pour toutes les bornes données, du plus puissant au moins puissant, puis du plus court au plus long. */
export function cableOptions(chargers: Electric[], cables: ProductDTO[]): CableOption[] {
  return cables
    .filter((c) => isCable(c) && c.stock > 0)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      price: c.price,
      stock: c.stock,
      phase: c.phase,
      brand: c.brand.name,
      image: (c.images.find((i) => i.kind === "main") ?? c.images[0])?.url ?? "",
      lengthMeters: c.cableLengthMeters!,
      maxPowerKw: Math.min(...chargers.map((charger) => powerWithCable(charger, c))),
    }))
    .filter((c) => c.maxPowerKw > 0)
    .sort((a, b) => b.maxPowerKw - a.maxPowerKw || a.lengthMeters - b.lengthMeters || a.price - b.price);
}

export const cableLine = (c: CableOption) => ({
  productId: c.id,
  slug: c.slug,
  name: c.name,
  brand: c.brand,
  price: c.price,
  image: c.image,
  stock: c.stock,
});

export const decimal = (value: number) => String(value).replace(".", ",");
