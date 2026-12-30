import { NextResponse } from "next/server";
import { z } from "zod";
import { sendAdminReturnEmail, sendReturnAcknowledgementEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { COMPANY } from "@/lib/company";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (max: number) => z.string().trim().max(max);
const schema = z
  .object({
    type: z.enum(["RETRACTATION", "PROBLEME"]),
    firstName: text(80).min(1),
    lastName: text(80).min(1),
    email: text(200).toLowerCase().email(),
    orderNumber: text(60).min(1),
    products: text(500).optional(),
    message: text(2000).optional(),
  })
  .refine((r) => r.type !== "PROBLEME" || !!r.message);

/** Au-delà, le formulaire servirait à envoyer des e-mails en masse à un tiers. */
const MAX_PER_DAY = 5;

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Merci de vérifier les champs obligatoires et l'adresse e-mail." }, { status: 400 });
  }
  const { type, firstName, lastName, email, products, message } = parsed.data;
  const orderNumber = parsed.data.orderNumber.toUpperCase();

  try {
    const createdAt = new Date();
    const recent = await prisma.returnRequest.count({
      where: { email, createdAt: { gte: new Date(createdAt.getTime() - 86_400_000) } },
    });
    if (recent >= MAX_PER_DAY) {
      return NextResponse.json(
        { error: `Trop de demandes aujourd'hui avec cette adresse. Écrivez-nous à ${COMPANY.email}.` },
        { status: 429 },
      );
    }

    // Un numéro inconnu n'est jamais bloquant : une faute de frappe ne doit pas
    // faire perdre son droit au client. Rien ne lui révèle si la commande existe.
    const order = await prisma.order.findUnique({ where: { orderNumber }, select: { id: true } });
    const id = crypto.randomUUID();
    const saved = await prisma.returnRequest.create({
      data: {
        id,
        reference: `RET-${id.slice(0, 8).toUpperCase()}`,
        type,
        orderNumber,
        orderId: order?.id ?? null,
        firstName,
        lastName,
        email,
        products: products || null,
        message: (type === "PROBLEME" && message) || null,
        createdAt,
        updatedAt: createdAt,
      },
    });

    // La demande est enregistrée : un souci d'e-mail ne doit plus la faire échouer.
    const ackSent = await sendReturnAcknowledgementEmail(saved);
    if (ackSent) {
      await prisma.returnRequest
        .update({ where: { id }, data: { ackSentAt: new Date() } })
        .catch((error) => console.error("RETURN_ACK_UPDATE_ERROR", error));
    }
    await sendAdminReturnEmail(saved, !!order, ackSent);

    return NextResponse.json({ reference: saved.reference, createdAt: createdAt.toISOString(), ackSent });
  } catch (error) {
    console.error("RETURN_REQUEST_ERROR", error);
    return NextResponse.json(
      { error: `Votre demande n'a pas pu être enregistrée. Réessayez ou écrivez-nous à ${COMPANY.email}.` },
      { status: 500 },
    );
  }
}
