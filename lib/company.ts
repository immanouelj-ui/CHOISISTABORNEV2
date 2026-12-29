/**
 * Identité légale du vendeur : À COMPLÉTER avant de vendre.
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
  legalName: "",
  /** Obligatoire pour une société. Ex. « SAS au capital de 1 000 € ». */
  legalForm: "",
  /** Obligatoire. */
  siret: "",
  /** Obligatoire si immatriculée. Ex. « RCS Paris 123 456 789 ». */
  registration: "",
  /** Obligatoire si assujettie à la TVA. */
  vatNumber: "",
  /** Obligatoire. */
  street: "",
  postalCode: "",
  city: "",
  /** Obligatoires. */
  phone: "",
  email: "",
  /** Ex. « du lundi au vendredi, 9 h – 18 h ». */
  hours: "",
  /** Obligatoire. */
  publicationDirector: "",
  /** Obligatoire : tout vendeur aux particuliers doit adhérer à un médiateur de la consommation. */
  mediatorName: "",
  mediatorUrl: "",
};

/** Hébergeur du site (mention obligatoire). */
export const HOST = {
  name: "Vercel Inc.",
  address: "440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis",
  url: "https://vercel.com",
};

export const companyAddress = () =>
  COMPANY.street && COMPANY.city ? `${COMPANY.street}, ${COMPANY.postalCode} ${COMPANY.city}` : "";

export const phoneHref = () => `tel:${COMPANY.phone.replace(/[^\d+]/g, "")}`;
