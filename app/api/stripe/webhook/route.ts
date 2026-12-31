import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendAdminOrderEmail, sendOrderConfirmationEmail } from "@/lib/email";
import { ensureInvoice } from "@/lib/invoice";
import { invoicePdf } from "@/lib/invoice-pdf";
import { verifyStripeWebhookSignature } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });
  }

  try {
    if (!verifyStripeWebhookSignature(payload, signature)) {
      return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
    }

    const event = JSON.parse(payload) as { type: string; data?: { object?: any } };
    const paymentIntent = event.data?.object;
    const orderId = paymentIntent?.metadata?.orderId as string | undefined;

    if (!orderId) return NextResponse.json({ received: true });

    if (event.type === "payment_intent.succeeded") {
      const paid = await prisma.$transaction(async (tx) => {
        // Atomic claim prevents two Stripe deliveries from decrementing stock twice.
        const paymentClaim = await tx.payment.updateMany({
          where: {
            orderId,
            transactionId: paymentIntent?.id,
            // FAILED compris : après un refus de carte, le client peut réussir
            // un second essai sur le même PaymentIntent.
            status: { in: ["PENDING", "FAILED"] },
          },
          data: { status: "PROCESSING", updatedAt: new Date() },
        });

        if (paymentClaim.count !== 1) return null;

        const order = await tx.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });
        if (!order || order.paymentStatus === "PAID") return null;

        const shortages: string[] = [];
        for (const item of order.items) {
          const sold = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (sold.count === 0) {
            // Deux clients ont payé en même temps le dernier exemplaire. L'argent est
            // encaissé : la vente est gardée, le stock tombe à zéro et l'admin est prévenu.
            await tx.product.updateMany({ where: { id: item.productId }, data: { stock: 0 } });
            shortages.push(`${item.productName} × ${item.quantity}`);
          }
        }

        const now = new Date();
        await tx.order.update({
          where: { id: order.id },
          data: { status: "PAID", paymentStatus: "PAID", updatedAt: now },
        });
        await tx.payment.updateMany({
          where: { orderId: order.id, transactionId: paymentIntent.id },
          data: {
            status: "PAID",
            paymentMethod: paymentIntent.payment_method_types?.[0] || "CARD",
            updatedAt: now,
          },
        });
        return { order, shortages };
      });

      // Hors transaction ; send() n'échoue jamais, la vente reste enregistrée.
      if (paid) {
        // Une facture en échec ne bloque pas la vente : elle est créée à la première ouverture dans l'espace client ou l'administration.
        const invoice = await ensureInvoice(paid.order.id)
          .then(async (created) => created && { number: created.number, pdf: await invoicePdf(created) })
          .catch((error) => (console.error("INVOICE_ERROR", paid.order.orderNumber, error), null));
        await Promise.all([sendOrderConfirmationEmail(paid.order, invoice), sendAdminOrderEmail(paid.order, paid.shortages)]);
      }
    }

    if (event.type === "payment_intent.payment_failed") {
      const now = new Date();
      await prisma.$transaction([
        prisma.order.updateMany({
          where: { id: orderId, paymentStatus: { not: "PAID" } },
          // La commande reste ouverte : un refus de carte n'est pas une annulation.
          data: { paymentStatus: "FAILED", updatedAt: now },
        }),
        prisma.payment.updateMany({
          where: { orderId, status: { not: "PAID" } },
          data: { status: "FAILED", updatedAt: now },
        }),
      ]);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
