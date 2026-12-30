import { formatPrice, type ProductDTO } from "@/lib/types";

/** Au-delà, Google coupe le texte. */
const TITLE_MAX = 62;
const DESCRIPTION_MAX = 155;

/**
 * Titres et descriptions Google des fiches : un texte par produit, écrit
 * d'après sa fiche. Le prix est ajouté tout seul, depuis la base. Un produit
 * absent de cette liste utilise son nom et sa phrase d'accroche.
 */
const PRODUCT_SEO: Record<string, { title: string; description: string }> = {
  "teltonika-teltocharge-7-4kw-monophase-prise-t2s": {
    title: "Teltonika EVC3 7,4 kW monophasé, prise T2S",
    description: "Borne Teltonika EVC3 7,4 kW pour la maison : Wi-Fi, 4G, badge NFC, 5 couleurs, garantie 3 ans.",
  },
  "teltonika-evc3-11kw-triphase-prise-t2s": {
    title: "Teltonika EVC3 11 kW triphasé, prise T2S",
    description: "Borne Teltonika EVC3 11 kW pour maison en triphasé : 4G, badge NFC, 5 couleurs, garantie 3 ans.",
  },
  "teltonika-teltocharge-22kw-triphase-4g-rfid": {
    title: "Teltonika EVC3 22 kW triphasé, 4G et badge",
    description: "Borne Teltonika EVC3 22 kW pour entreprise et copropriété : 4G, badge NFC, supervision OCPP.",
  },
  "schneider-electric-charge-7-4kw-t2s": {
    title: "Schneider Charge 7,4 à 22 kW, prise T2S",
    description: "Borne Schneider Charge, mono ou triphasé : module Linky intégré, Wi-Fi, application Wiser Home.",
  },
  "schneider-charge-pro-22kw-prise-t2s": {
    title: "Schneider Charge Pro 22 kW, badge et MID",
    description: "Borne Schneider Charge Pro pour entreprise et copropriété : badge RFID, compteur MID, 4G, Linky.",
  },
  "wallbox-pulsar-max-22kw-coul-noir": {
    title: "Wallbox Pulsar Max 7,4 à 22 kW, prise T2S",
    description: "Wallbox Pulsar Max à prise T2S, mono ou triphasé : badge RFID, Wi-Fi, Ethernet, garantie 5 ans.",
  },
  "wallbox-pulsar-pro-22kw-prise-t2s": {
    title: "Wallbox Pulsar Pro 22 kW, MID et 4G",
    description: "Wallbox Pulsar Pro pour voiture de fonction et entreprise : compteur MID, 4G, badge RFID.",
  },
  "hager-witty-borne-recharge-7-4kw-t2s-tic": {
    title: "Hager Witty One 7,4 kW avec carte Linky",
    description: "Borne Hager Witty One 7,4 kW avec carte TIC pour le compteur Linky : prise T2S, badge RFID, IP55.",
  },
  "hager-witty-one-7-4kw-t2s-sans-carte-tic": {
    title: "Hager Witty One 7,4 kW sans carte Linky",
    description: "Borne Hager Witty One 7,4 kW monophasé, version sans carte Linky : prise T2S, badge RFID, IP55.",
  },
  "legrand-greenup-premium-7-4kw-plastique-t2s": {
    title: "Legrand Green'up Home 7,4 kW, prise T2S",
    description: "Borne Legrand Green'up Home 7,4 kW fabriquée en France : module Linky intégré, Wi-Fi, prise T2S.",
  },
  "v2c-trydan-7-4kw-monophase-prise-t2s": {
    title: "V2C Trydan 7,4 kW monophasé, prise T2S",
    description: "Borne V2C Trydan 7,4 kW à prise T2S : recharge avec le surplus solaire, Wi-Fi, garantie 3 ans.",
  },
  "v2c-trydan-7-4kw-gestion-dynamique-solaire": {
    title: "V2C Trydan 7,4 kW monophasé, câble 5 m",
    description: "Borne V2C Trydan 7,4 kW avec câble Type 2 de 5 m : recharge solaire, Wi-Fi, garantie 3 ans.",
  },
  "v2c-trydan-22kw-triphase-prise-t2s": {
    title: "V2C Trydan 22 kW triphasé, prise T2S",
    description: "Borne V2C Trydan 22 kW triphasé à prise T2S : recharge avec le surplus solaire, garantie 3 ans.",
  },
  "v2c-trydan-22kw-triphase-cable-5m": {
    title: "V2C Trydan 22 kW triphasé, câble 5 m",
    description: "Borne V2C Trydan 22 kW triphasé avec câble Type 2 de 5 m : recharge solaire, garantie 3 ans.",
  },
  "tore-delestage-teltonika-evc3": {
    title: "Tore de délestage Teltonika EVC3",
    description: "Tore de délestage pour borne Teltonika EVC3 : il évite de faire disjoncter pendant la recharge.",
  },
};

function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

export function productSeo(product: ProductDTO) {
  const own = PRODUCT_SEO[product.slug];
  const price = formatPrice(product.price);
  const name = own?.title ?? product.name;
  const title = `${name} — ${price}`;
  const text = truncate(own?.description ?? product.tagline ?? product.description, DESCRIPTION_MAX);
  const offer = ` ${price} TTC, livraison Chronopost.`;
  return {
    title: title.length <= TITLE_MAX ? title : name,
    description: text.length + offer.length <= DESCRIPTION_MAX ? text + offer : text,
  };
}
