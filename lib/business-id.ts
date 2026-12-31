/** Contrôle des identifiants d'entreprise saisis à la commande. Utilisé par le formulaire et par le serveur. */

const digitsSum = (digits: string) => [...digits].reduce((sum, d) => sum + Number(d), 0);

function luhn(digits: string) {
  const sum = [...digits].reverse().reduce((total, d, index) => {
    const value = Number(d) * (index % 2 === 1 ? 2 : 1);
    return total + (value > 9 ? value - 9 : value);
  }, 0);
  return sum % 10 === 0;
}

/** « 105 633 374 00019 » → « 10563337400019 ». Renvoie null si le numéro est faux. */
export function parseSiret(input: string): string | null {
  const siret = input.replace(/[\s.-]/g, "");
  if (!/^\d{14}$/.test(siret) || /^0+$/.test(siret)) return null;
  // Les établissements de La Poste suivent une autre règle que les autres entreprises.
  const valid = luhn(siret) || (siret.startsWith("356000000") && digitsSum(siret) % 5 === 0);
  return valid ? siret : null;
}

/** N° de TVA français, qui doit contenir le SIREN de la société. Renvoie null si l'un ou l'autre est faux. */
export function parseVatNumber(input: string, siret: string): string | null {
  const vat = input.replace(/[\s.-]/g, "").toUpperCase();
  return /^FR[0-9A-Z]{2}\d{9}$/.test(vat) && vat.slice(4) === siret.slice(0, 9) ? vat : null;
}

export const sirenOf = (siret: string) => siret.replace(/\s/g, "").slice(0, 9);

export const formatSiret = (siret: string) => siret.replace(/\s/g, "").replace(/^(\d{3})(\d{3})(\d{3})(\d{5})$/, "$1 $2 $3 $4");
