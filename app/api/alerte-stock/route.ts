import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { availableStock } from "@/lib/stock";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  productId: z.string().min(1).max(100),
  email: z.string().trim().max(200).toLowerCase().email(),
});

/** Au-delà, on n'inscrit plus la même adresse : elle appartient sans doute à un tiers. */
const MAX_PER_EMAIL = 10;
/** Durée annoncée dans la politique de confidentialité. */
const KEEP_DAYS = 365;

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Vérifiez votre adresse e-mail." }, { status: 400 });
  const { productId, email } = parsed.data;

  try {
    const product = await prisma.product.findFirst({
      where: { id: productId, isActive: true },
      select: { stock: true, inStock: true },
    });
    if (!product) return NextResponse.json({ error: "Ce produit n'est plus en vente." }, { status: 404 });
    if (availableStock(product) > 0) return NextResponse.json({ available: true });

    await prisma.stockAlert.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - KEEP_DAYS * 86_400_000) } } });
    // Même réponse dans tous les cas : personne ne peut savoir si une adresse est déjà inscrite.
    if ((await prisma.stockAlert.count({ where: { email } })) < MAX_PER_EMAIL) {
      await prisma.stockAlert.createMany({ data: { id: crypto.randomUUID(), productId, email }, skipDuplicates: true });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("STOCK_ALERT_ERROR", error);
    return NextResponse.json({ error: "Votre adresse n'a pas pu être enregistrée. Réessayez dans un instant." }, { status: 500 });
  }
}
