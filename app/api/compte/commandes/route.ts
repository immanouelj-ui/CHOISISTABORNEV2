import { NextResponse } from "next/server";
import { getAdminStatus } from "@/lib/admin-auth";
import { deliveryPlace, trackingNumbersOf } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Commandes payées du client connecté. */
export async function GET() {
  try {
    const { user } = await getAdminStatus();
    if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

    // Rattachement par compte seulement : une adresse e-mail seule ne prouve pas à qui est la commande.
    const orders = await prisma.order.findMany({
      where: { userId: user.id, paymentStatus: "PAID" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { items: { select: { id: true, productName: true, quantity: true } } },
    });
    return NextResponse.json(
      {
        orders: orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          createdAt: o.createdAt.toISOString(),
          totalTTC: o.totalTTC,
          shipped: o.status === "SHIPPED",
          carrier: o.carrier,
          deliveryPlace: deliveryPlace(o.shippingAddress),
          trackingNumbers: trackingNumbersOf(o.trackingNumber),
          items: o.items,
        })),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("ACCOUNT_ORDERS_ERROR", error);
    return NextResponse.json({ error: "Commandes indisponibles." }, { status: 500 });
  }
}
