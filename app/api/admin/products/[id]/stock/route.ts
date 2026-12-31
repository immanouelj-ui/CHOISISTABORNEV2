import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminStatus } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { notifyBackInStock } from "@/lib/stock-alerts";

export const runtime = "nodejs";

const Body = z.union([
  // `previous` : le stock affiché à l'écran. S'il a changé entre-temps (vente), on n'écrase rien.
  z.object({ stock: z.number().int().min(0).max(100000), previous: z.number().int() }),
  z.object({ inStock: z.boolean() }),
]);

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { isAdmin } = await getAdminStatus();
  if (!isAdmin) return NextResponse.json({ error: "Ta session a expiré. Reconnecte-toi." }, { status: 403 });

  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Entre un nombre entier, 0 ou plus." }, { status: 400 });

  try {
    const { count } =
      "stock" in body.data
        ? await prisma.product.updateMany({
            where: { id: params.id, stock: body.data.previous },
            data: { stock: body.data.stock, updatedAt: new Date() },
          })
        : await prisma.product.updateMany({
            where: { id: params.id },
            data: { inStock: body.data.inStock, updatedAt: new Date() },
          });

    const product = await prisma.product.findUnique({ where: { id: params.id }, select: { stock: true, inStock: true, isActive: true } });
    if (!product) return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
    if (count === 0) {
      return NextResponse.json(
        { error: `Le stock vient de changer (sans doute une vente) : il est maintenant de ${product.stock}. Vérifie puis enregistre à nouveau.`, ...product },
        { status: 409 },
      );
    }
    return NextResponse.json({ ...product, ...(await notifyBackInStock(params.id)) });
  } catch (error) {
    console.error("ADMIN_STOCK_UPDATE", error);
    return NextResponse.json({ error: "Enregistrement impossible. Réessaie." }, { status: 500 });
  }
}
