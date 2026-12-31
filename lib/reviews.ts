import { COMPANY } from "@/lib/company";
import { sendReviewRequestEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

const DAY = 86_400_000;
/** Laisse le temps au colis d'arriver, y compris en point relais, et à la borne d'être posée. */
const DAYS_AFTER_SHIPPING = 10;
/** Au-delà, on n'écrit plus : évite d'envoyer d'un coup de vieilles commandes. */
const MAX_DAYS_AFTER_SHIPPING = 30;
const MAX_PER_RUN = 50;

/**
 * Demande un avis Google une seule fois à chaque client livré. Google interdit de
 * choisir les clients contents : aucun filtre sur la satisfaction ou les retours.
 */
export async function requestDueReviews(now = new Date()) {
  const reviewUrl = COMPANY.googleReviewUrl;
  if (!reviewUrl) return { sent: 0, failed: 0 };

  const orders = await prisma.order.findMany({
    where: {
      status: "SHIPPED",
      paymentStatus: "PAID",
      reviewRequestedAt: null,
      shippedAt: {
        lte: new Date(now.getTime() - DAYS_AFTER_SHIPPING * DAY),
        gte: new Date(now.getTime() - MAX_DAYS_AFTER_SHIPPING * DAY),
      },
    },
    include: { items: true },
    orderBy: { shippedAt: "asc" },
    take: MAX_PER_RUN,
  });

  let sent = 0;
  let failed = 0;
  for (const order of orders) {
    // Réserve la commande avant l'envoi : deux passages simultanés n'écrivent pas deux fois.
    const claim = await prisma.order.updateMany({
      where: { id: order.id, reviewRequestedAt: null },
      data: { reviewRequestedAt: now },
    });
    if (claim.count === 0) continue;

    if (await sendReviewRequestEmail(order, reviewUrl)) {
      sent++;
    } else {
      failed++;
      // L'e-mail n'est pas parti : nouvel essai au prochain passage.
      await prisma.order.updateMany({ where: { id: order.id }, data: { reviewRequestedAt: null } });
    }
  }
  return { sent, failed };
}
