/**
 * Notices officielles des fabricants, affichées sur les fiches produits.
 *
 * On renvoie vers le fichier du fabricant, sans copie sur notre site.
 * Règle : une notice n'est ajoutée que si le fabricant l'associe à la référence vendue
 * (référence écrite dans le document, ou document listé sur la fiche du fabricant).
 * Une fiche sans notice sûre n'affiche rien.
 *
 * Pas encore de notice publiée par le fabricant au 31 décembre 2026 :
 * - Teltonika EVC3 et son tore : « Full installation manual » annoncé sans fichier sur wiki.teltonika-energy.com.
 *   Les notices EVC1 et EVC2 du même site concernent d'autres bornes.
 * - Wallbox Pulsar Max 2026 (PLP5) : guide d'installation « Coming soon » sur support.wallbox.com.
 *   L'ancien guide Pulsar Max concerne les générations précédentes.
 */
export type Notice = {
  title: string;
  url: string;
  /** Un PDF s'ouvre directement ; une page est la notice en ligne du fabricant. */
  format: "PDF" | "Page web";
  language: "Français" | "Anglais" | "Plusieurs langues, dont le français";
  sizeMb?: number;
};

// Le manuel « XVR107Sxx » couvre la borne seule et avec la carte TIC (chapitre 7.5).
const HAGER_WITTY_ONE: Notice[] = [
  {
    title: "Manuel d'installation et d'utilisation",
    url: "https://assets.hager.com/step-content/P/HA_96846941/Document/std.lang.all/6LE009775C_Manuel_installation_et_utilisation_Witty_one_s.pdf",
    format: "PDF",
    language: "Français",
    sizeMb: 26,
  },
];

// V2C publie un manuel commun à la gamme Trydan, câblage monophasé et triphasé compris.
const V2C_TRYDAN: Notice[] = [
  { title: "Manuel d'installation", url: "https://v2charge.com/fr/support/trydan/manuel-dinstallation/", format: "Page web", language: "Français" },
  { title: "Manuel d'utilisation", url: "https://v2charge.com/fr/support/trydan/manuel-utilisateur/", format: "Page web", language: "Français" },
];

const WALLBOX_SAFETY: Notice = {
  title: "Consignes de sécurité",
  url: "https://support.wallbox.com/wp-content/uploads/ht_kb/2026/06/Wallbox_Safety_Instructions_Pulsar_Family_Web_b.pdf",
  format: "PDF",
  language: "Plusieurs langues, dont le français",
  sizeMb: 1.7,
};

const NOTICES: Record<string, Notice[]> = {
  "hager-witty-one-7-4kw-t2s-sans-carte-tic": HAGER_WITTY_ONE,
  "hager-witty-borne-recharge-7-4kw-t2s-tic": HAGER_WITTY_ONE,

  // Réf. 0 570 21, citée dans les deux documents.
  "legrand-greenup-premium-7-4kw-plastique-t2s": [
    {
      title: "Notice de montage",
      url: "https://assets.legrand.com/pim/NP-FT-GT/LE14647AA-08.pdf",
      format: "PDF",
      language: "Plusieurs langues, dont le français",
      sizeMb: 9,
    },
    { title: "Guide de l'installateur", url: "https://assets.legrand.com/pim/NP-FT-GT/EXB24041.pdf", format: "PDF", language: "Français", sizeMb: 5.3 },
  ],

  // Réf. EVH5A22N400F8, citée dans le manuel.
  "schneider-electric-charge-7-4kw-t2s": [
    {
      title: "Manuel d'utilisation et guide d'installation",
      url: "https://download.se.com/files?p_Doc_Ref=PKR9462701_FR",
      format: "PDF",
      language: "Français",
      sizeMb: 22,
    },
  ],

  // Réf. EVB4S22N40MG8, citée dans le guide.
  "schneider-charge-pro-22kw-prise-t2s": [
    {
      title: "Guide d'installation",
      url: "https://download.se.com/files?p_Doc_Ref=BRU2882901&p_File_Name=BRU2882901-09-Schneider+Charge+Pro+Installation+Guide_FR.pdf",
      format: "PDF",
      language: "Français",
      sizeMb: 24,
    },
  ],

  "v2c-trydan-7-4kw-monophase-prise-t2s": V2C_TRYDAN,
  "v2c-trydan-7-4kw-gestion-dynamique-solaire": V2C_TRYDAN,
  "v2c-trydan-22kw-triphase-prise-t2s": V2C_TRYDAN,
  "v2c-trydan-22kw-triphase-cable-5m": V2C_TRYDAN,

  // Réf. PLP5-W-2-4-U-002, citée dans la fiche technique.
  "wallbox-pulsar-max-22kw-coul-noir": [
    WALLBOX_SAFETY,
    {
      title: "Fiche technique",
      url: "https://d1lnencgr7glws.cloudfront.net/wp-content/uploads/2026/10/05193926/Pulsar_Max2026_Datasheet_English.pdf",
      format: "PDF",
      language: "Anglais",
      sizeMb: 0.8,
    },
  ],

  // Réf. PPR3-W-2-4-Y-002, citée dans le guide.
  "wallbox-pulsar-pro-22kw-prise-t2s": [
    {
      title: "Guide d'installation",
      url: "https://support.wallbox.com/wp-content/uploads/ht_kb/2026/07/Wallbox_Pulsar_Pro_InstallationGuide_EN_a.pdf",
      format: "PDF",
      language: "Anglais",
      sizeMb: 3.2,
    },
    WALLBOX_SAFETY,
  ],
};

export const productNotices = (slug: string): Notice[] => NOTICES[slug] ?? [];

export const noticeDetails = (n: Notice) =>
  [n.format, n.sizeMb ? `${String(n.sizeMb).replace(".", ",")} Mo` : null, n.language].filter(Boolean).join(" · ");
