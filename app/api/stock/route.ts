import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { availableStock } from "@/lib/stock";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Stock actuel des articles d'un panier. Un produit retiré de la vente renvoie 0. */
export async function GET(request: Request) {
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(",").filter(Boolean))].slice(0, 50);
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true, stock: true, inStock: true },
  });
  const stock = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const p of products) stock[p.id] = availableStock(p);
  return NextResponse.json({ stock }, { headers: { "Cache-Control": "no-store" } });
}
