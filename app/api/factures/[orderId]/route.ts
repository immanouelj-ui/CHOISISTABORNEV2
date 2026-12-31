import { NextResponse } from "next/server";
import { getAdminStatus } from "@/lib/admin-auth";
import { ensureInvoice } from "@/lib/invoice";
import { invoicePdf } from "@/lib/invoice-pdf";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => NextResponse.json({ error: "Facture introuvable." }, { status: 404 });

/** Facture PDF, pour le client connecté qui a passé la commande ou pour l'administrateur. */
export async function GET(_request: Request, { params }: { params: { orderId: string } }) {
  try {
    const { user, isAdmin } = await getAdminStatus();
    if (!user) return NextResponse.json({ error: "Connectez-vous pour voir cette facture." }, { status: 401 });

    const order = await prisma.order.findUnique({ where: { id: params.orderId }, select: { userId: true } });
    // Même réponse dans les deux cas : on ne révèle pas qu'une commande existe.
    if (!order || (order.userId !== user.id && !isAdmin)) return notFound();

    const invoice = await ensureInvoice(params.orderId);
    if (!invoice) return notFound();

    return new NextResponse(Buffer.from(await invoicePdf(invoice)), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="facture-${invoice.number}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("INVOICE_DOWNLOAD_ERROR", error);
    return NextResponse.json({ error: "Facture indisponible pour le moment." }, { status: 500 });
  }
}
