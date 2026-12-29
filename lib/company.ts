/**
 * Identité légale du vendeur (sources : registre des entreprises et irvohm.fr).
 *
 * Un champ vide n'est pas affiché sur le site (on n'invente jamais une
 * information et on ne montre jamais de texte provisoire aux clients), mais les
 * champs marqués « obligatoire » doivent légalement figurer sur le site.
 * Ce fichier alimente les mentions légales, les CGV, la page contact, le pied
 * de page, les e-mails et les données structurées lues par Google.
 */
export const COMPANY = {
  brand: "CHOISISTABORNE",
  /** Obligatoire. Dénomination sociale, ou nom et prénom + « EI » en entreprise individuelle. */
  legalName: "IRV'OHM",
  /** Obligatoire pour une société. Ex. « SAS au capital de 1 000 € ». */
  legalForm: "SAS au capital de 1 000 €",
  /** Obligatoire. */
  siret: "105 633 374 00019",
  /** Obligatoire si immatriculée. Ex. « RCS Paris 123 456 789 ». */
  registration: "RCS Pontoise 105 633 374",
  /** Obligatoire si assujettie à la TVA. */
  vatNumber: "FR67105633374",
  /** Obligatoire. */
  street: "10 avenue Raphaël",
  postalCode: "95200",
  city: "Sarcelles",
  /** Obligatoires. */
  phone: "06 51 07 88 28",
  email: "contact@irvohm.fr",
  /** Ex. « du lundi au vendredi, 9 h – 18 h ». */
  hours: "du lundi au vendredi, 9 h – 18 h",
  /** Obligatoire. */
  publicationDirector: "Gérald Jaich, président",
  /** Obligatoire : tout vendeur aux particuliers doit adhérer à un médiateur de la consommation. */
  mediatorName: "",
  mediatorUrl: "",
};

/** Qualification vérifiable par le client. Garder « probatoire » tant que l'annuaire Qualit'EnR l'indique. */
export const QUALIFICATION = {
  label: "Qualification IRVE Recharge Élec+ (probatoire)",
  url: "https://www.qualit-enr.org/entreprises/irvohm/",
};

/** Chiffre déclaré par le dirigeant le 29/12/2026. Garder de quoi le justifier (factures, attestations). */
export const TRACK_RECORD = "Plus de 500 installations réalisées";

/** Autres pages officielles de l'entreprise, lues par Google. */
export const COMPANY_PROFILES = [
  "https://www.irvohm.fr/",
  "https://www.instagram.com/irvohm.fr/",
  QUALIFICATION.url,
];

/** Hébergeur du site (mention obligatoire). */
export const HOST = {
  name: "Vercel Inc.",
  address: "440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis",
  url: "https://vercel.com",
};

export const companyAddress = () =>
  COMPANY.street && COMPANY.city ? `${COMPANY.street}, ${COMPANY.postalCode} ${COMPANY.city}` : "";

export const phoneHref = () => `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
