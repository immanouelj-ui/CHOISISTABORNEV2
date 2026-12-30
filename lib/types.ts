export type ProductImageDTO = {
  id: string;
  url: string;
  alt: string;
  kind: string;
  position: number;
};

export type ProductDTO = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  powerKw: number | null;
  productType: string;
  sku: string;
  reference: string;
  updatedAt: string;
  inStock: boolean;
  phase: string;
  connectivity: string;
  installation: string;
  badge: string | null;
  featured: boolean;
  stock: number;
  brand: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
  images: ProductImageDTO[];
  leadTimeDays: number;
  connectorType: string;
  cableLengthMeters: number | null;
  /** Couleurs de façade au choix ; vide si le produit n'a pas cette option. */
  colors: string[];
  /** Renseigné uniquement sur la fiche produit. */
  specifications?: { group: string; name: string; value: string }[];
};

export const isCharger = (p: { productType: string }) => p.productType === "CHARGER";

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    // 749 € reste « 749 € », mais 9,90 € ne doit jamais s'afficher « 10 € ».
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);

export const connectivityLabel: Record<string, string> = {
  none: "Sans Wi-Fi",
  wifi: "Wi-Fi",
  wifi_bluetooth: "Wi-Fi + Bluetooth",
  wifi_4g: "Wi-Fi + 4G",
};

export const installationLabel: Record<string, string> = {
  interieur: "Intérieur",
  exterieur: "Extérieur",
  les_deux: "Intérieur ou extérieur",
};

export const phaseLabel: Record<string, string> = {
  monophase: "Monophasé",
  triphase: "Triphasé",
  mono_tri: "Monophasé ou triphasé",
};
