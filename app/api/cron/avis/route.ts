import { NextResponse } from "next/server";
import { requestDueReviews } from "@/lib/reviews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Appelé chaque jour par Vercel (vercel.json). Sans secret, volontairement : l'appel ne
 * prend aucun paramètre, ne révèle rien et n'écrit qu'une fois à chaque client dont la
 * demande est déjà due. Un appel venu d'ailleurs ne peut donc rien envoyer de plus.
 * Garder ces trois propriétés, ou remettre un secret.
 */
export async function GET() {
  try {
    const { sent, failed } = await requestDueReviews();
    if (sent || failed) console.log("REVIEW_REQUESTS", { sent, failed });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("REVIEW_REQUEST_ERROR", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
