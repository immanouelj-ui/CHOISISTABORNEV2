export const PHASES = [["MONO", "Monophasé"], ["TRI", "Triphasé"], ["MONO_TRI", "Monophasé ou triphasé"]];
export const CONNECTORS = [["T2S", "Prise Type 2S"], ["ATTACHED_CABLE", "Câble attaché"]];
export const PRODUCT_TYPES = [["CHARGER", "Borne de recharge"], ["ACCESSORY", "Accessoire"]];
/** Photos d'une fiche, dans l'ordre d'affichage. */
export const IMAGE_SLOTS = [
  { label: "Photo principale", kind: "main" },
  { label: "Détail", kind: "detail" },
  { label: "Vue rapprochée", kind: "closeup" },
  { label: "Photo d'installation", kind: "installation" },
  { label: "Détail supplémentaire", kind: "detail" },
];

export const formText = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
export const formBool = (form: FormData, name: string) => form.get(name) === "true";
/** Nombre saisi, virgule française acceptée. null si vide ou invalide. */
export function formNumber(form: FormData, name: string) {
  const raw = formText(form, name).replace(/\s/g, "").replace(",", ".");
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}
/** Seules les images du site et celles envoyées dans Supabase s'affichent : une autre adresse ferait planter la fiche. */
export function isAllowedImage(url: string) {
  if (/^\/(?!\/)/.test(url)) return true;
  try {
    const { protocol, host, pathname } = new URL(url);
    const storageHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).host;
    return (protocol === "https:" && host === "images.unsplash.com") || (host === storageHost && pathname.startsWith("/storage/v1/object/public/"));
  } catch {
    return false;
  }
}
