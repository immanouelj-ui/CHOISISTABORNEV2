import { COMPANY, companyAddress } from "@/lib/company";
import { WITHDRAWAL_DAYS } from "@/lib/shipping";

export type ReturnType = "RETRACTATION" | "PROBLEME";

export const RETURN_TYPE_LABELS: Record<ReturnType, string> = {
  RETRACTATION: "Rétractation",
  PROBLEME: "Produit à problème",
};

export const RETURN_STATUSES = ["NOUVEAU", "ATTENTE_COLIS", "COLIS_RECU", "REMBOURSE", "RESOLU", "REFUSE"] as const;
export type ReturnStatus = (typeof RETURN_STATUSES)[number];

export const RETURN_STATUS_LABELS: Record<ReturnStatus, string> = {
  NOUVEAU: "Nouveau",
  ATTENTE_COLIS: "Colis attendu",
  COLIS_RECU: "Colis reçu",
  REMBOURSE: "Remboursé",
  RESOLU: "Réparé ou échangé",
  REFUSE: "Refusé",
};

export const CLOSED_RETURN_STATUSES: readonly string[] = ["REMBOURSE", "RESOLU", "REFUSE"];

/** Adresse où le client renvoie le produit. */
export const RETURN_ADDRESS = [COMPANY.legalName, companyAddress()].filter(Boolean).join(", ");

export const WITHDRAWAL_STATEMENT = "Je vous notifie ma rétractation du contrat portant sur la vente du bien ci-dessous.";

/** Repris dans les CGV, la page de rétractation et l'accusé de réception (annexe à l'article R. 221-3). */
export const WITHDRAWAL_NEXT_STEPS = [
  `Vous devrez renvoyer le bien à ${RETURN_ADDRESS}, sans retard excessif et au plus tard ${WITHDRAWAL_DAYS} jours après nous avoir communiqué votre décision. Vous devrez prendre en charge les frais directs de renvoi du bien.`,
  `Nous vous rembourserons tous les paiements reçus de vous, y compris les frais de livraison (sauf les frais supplémentaires si vous avez choisi un mode de livraison plus coûteux que la livraison standard), au plus tard ${WITHDRAWAL_DAYS} jours après avoir été informés de votre décision. Nous utiliserons le même moyen de paiement que pour votre achat, sauf accord de votre part pour un autre moyen, et sans frais pour vous.`,
  "Nous pouvons différer le remboursement jusqu'à ce que nous ayons reçu le bien ou jusqu'à ce que vous ayez fourni une preuve d'expédition du bien, la date retenue étant celle du premier de ces faits.",
];

export const refundDeadline = (requestedAt: Date) => new Date(requestedAt.getTime() + WITHDRAWAL_DAYS * 86_400_000);

export const formatParisDateTime = (date: Date) =>
  date.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "medium", timeZone: "Europe/Paris" });

export const formatParisDate = (date: Date) =>
  date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
