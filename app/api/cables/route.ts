import { NextResponse } from "next/server";
import { getCablesForCart } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Câbles à proposer pour un panier ; liste vide s'il en contient déjà un ou n'a pas de borne à prise. */
export async function GET(request: Request) {
  const ids = [...new Set((new URL(request.url).searchParams.get("ids") ?? "").split(",").filter(Boolean))].slice(0, 50);
  const cables = ids.length ? await getCablesForCart(ids) : [];
  return NextResponse.json({ cables }, { headers: { "Cache-Control": "no-store" } });
}
