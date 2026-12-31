import { NextResponse } from "next/server";
import { z } from "zod";
import { sendPasswordResetEmail } from "@/lib/email";
import { createResetToken } from "@/lib/password-reset";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const schema = z.object({ email: z.string().trim().email().max(160) });

/** Durée plancher de la réponse, pour ne pas révéler si un compte existe. */
const MIN_DURATION_MS = 1500;

async function sendLink(email: string) {
  try {
    const token = await createResetToken(email);
    if (!token) return;
    // Jamais l'hôte de la requête : il peut être falsifié pour détourner le lien.
    await sendPasswordResetEmail({ to: email, url: `${SITE_URL}/api/auth/password/reset?token=${token}` });
  } catch (error) {
    console.error("PASSWORD_FORGOT_ERROR", error);
  }
}

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });

  await Promise.all([sendLink(parsed.data.email.toLowerCase()), new Promise((resolve) => setTimeout(resolve, MIN_DURATION_MS))]);
  return NextResponse.json({ ok: true });
}
