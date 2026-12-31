import { createHash } from "crypto";
import { sendBackInStockEmails } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { availableStock } from "@/lib/stock";

/** Limite des envois groupés de Resend. */
const BATCH = 100;

export type AlertResult = { notified: number; waiting: number };

/**
 * À appeler après chaque changement de stock ou de mise en vente. Si le produit est achetable,
 * écrit aux clients qui l'attendent puis efface leur adresse. Un envoi refusé garde les adresses
 * pour le prochain enregistrement. Ne lève jamais d'erreur : le stock, lui, est déjà enregistré.
 */
export async function notifyBackInStock(productId: string): Promise<AlertResult> {
  let notified = 0;
  let waiting = 0;
  try {
    const alerts = await prisma.stockAlert.findMany({ where: { productId }, orderBy: { createdAt: "asc" } });
    waiting = alerts.length;
    if (waiting === 0) return { notified, waiting };

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { name: true, slug: true, priceTTC: true, stock: true, inStock: true, isActive: true },
    });
    if (!product?.isActive || availableStock(product) <= 0) return { notified, waiting };

    for (let i = 0; i < alerts.length; i += BATCH) {
      const group = alerts.slice(i, i + BATCH);
      const ids = group.map((a) => a.id);
      // Même groupe envoyé deux fois (double clic, suppression ratée) : Resend n'envoie qu'une fois.
      const key = `retour-stock/${createHash("sha256").update(ids.join()).digest("hex")}`;
      const sent = await sendBackInStockEmails(group.map((a) => a.email), product, key);
      if (sent === null) break;
      await prisma.stockAlert.deleteMany({ where: { id: { in: ids } } });
      notified += sent;
      waiting -= group.length;
    }
  } catch (error) {
    console.error("STOCK_ALERT_NOTIFY_ERROR", error);
  }
  return { notified, waiting };
}
