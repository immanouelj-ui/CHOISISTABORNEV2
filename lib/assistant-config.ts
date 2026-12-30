/** Partagé entre la fenêtre de discussion (navigateur) et la route /api/assistant. */
export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Longueur maximale d'une question : borne aussi le coût d'une réponse. */
export const MAX_QUESTION = 500;
/** Nombre de messages précédents renvoyés avec la question. */
export const MAX_HISTORY = 10;

export const CHAT_SUGGESTIONS = [
  "Quelle borne choisir ?",
  "Quels sont les frais de livraison ?",
  "Pouvez-vous installer ma borne ?",
  "Comment retourner un produit ?",
];
