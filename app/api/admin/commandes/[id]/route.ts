import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminStatus } from "@/lib/admin-auth";
import { sendShippingEmail } from "@/lib/email";
import { parseTrackingNumbers } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ trackingNumber: z.string().max(500) });

/** Enregistre le suivi, passe la commande en « Expédiée » et prévient le client. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await getAdminStatus()).isAdmin) return NextResponse.json({ error: "Non autorisé." }, { status: 403 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  const numbers = parsed.success ? parseTrackingNumbers(parsed.data.trackingNumber) : null;
  if (!numbers) {
    return NextResponse.json({ error: "Numéro invalide : recopie celui de l'étiquette Chronopost, lettres et chiffres." }, { status: 400 });
  }

  try {
    const before = await prisma.order.findUnique({ where: { id: params.id }, select: { status: true, shippedAt: true } });
    // Une commande non payée ne doit jamais partir.
    const updated = await prisma.order.updateMany({
      where: { id: params.id, paymentStatus: "PAID", status: { in: ["PAID", "SHIPPED"] } },
      data: { trackingNumber: numbers.join(", "), status: "SHIPPED", shippedAt: before?.shippedAt ?? new Date(), updatedAt: new Date() },
    });
    if (updated.count === 0) return NextResponse.json({ error: "Seule une commande payée peut être expédiée." }, { status: 409 });

    const order = await prisma.order.findUniqueOrThrow({ where: { id: params.id }, include: { items: true } });
    const emailSent = await sendShippingEmail(order, numbers, before?.status === "SHIPPED");
    return NextResponse.json({ trackingNumbers: numbers, emailSent });
  } catch (error) {
    console.error("ORDER_SHIPPING_ERROR", error);
    return NextResponse.json({ error: "Enregistrement impossible, réessaie." }, { status: 500 });
  }
}

/** Annule une expédition saisie par erreur. Aucun e-mail n'est envoyé. */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!(await getAdminStatus()).isAdmin) return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
  try {
    await prisma.order.updateMany({
      where: { id: params.id, status: "SHIPPED" },
      data: { trackingNumber: null, shippedAt: null, status: "PAID", updatedAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("ORDER_SHIPPING_CANCEL_ERROR", error);
    return NextResponse.json({ error: "Annulation impossible, réessaie." }, { status: 500 });
  }
}
