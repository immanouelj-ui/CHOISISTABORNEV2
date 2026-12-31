import { NextResponse } from "next/server";
import { requestDueReviews } from "@/lib/reviews";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Appelé chaque jour par Vercel (vercel.json), qui envoie CRON_SECRET dans l'en-tête Authorization. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  try {
    return NextResponse.json(await requestDueReviews());
  } catch (error) {
    console.error("REVIEW_REQUEST_ERROR", error);
    return NextResponse.json({ error: "Envoi impossible." }, { status: 500 });
  }
}
