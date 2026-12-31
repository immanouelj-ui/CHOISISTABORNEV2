import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { z } from "zod";
import { sendPasswordChangedEmail } from "@/lib/email";
import { RESET_COOKIE, RESET_MINUTES, isResetTokenValid, resetPassword } from "@/lib/password-reset";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const COOKIE_PATH = "/api/auth/password";
const EXPIRED = "Ce lien n'est plus valable. Demandez-en un nouveau.";

const schema = z.object({
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .refine((value) => Buffer.byteLength(value) <= 72, "Le mot de passe est trop long (72 caractères maximum)."),
});

/**
 * Lien reçu par e-mail. Le jeton passe dans un cookie illisible par la page :
 * il ne reste ni dans l'adresse affichée, ni dans les mesures d'audience.
 */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  let target = "/compte/mot-de-passe-oublie?lien=expire";
  let valid = false;
  try {
    valid = token !== "" && (await isResetTokenValid(token));
    if (valid) target = "/compte/nouveau-mot-de-passe";
  } catch (error) {
    console.error("PASSWORD_LINK_ERROR", error);
  }

  const response = NextResponse.redirect(new URL(target, request.url), 303);
  if (valid) {
    response.cookies.set(RESET_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: COOKIE_PATH,
      maxAge: RESET_MINUTES * 60,
    });
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Mot de passe invalide." }, { status: 400 });
    }

    const cookieStore = cookies();
    const token = cookieStore.get(RESET_COOKIE)?.value;
    const email = token ? await resetPassword(token, parsed.data.password) : null;
    if (!email) return NextResponse.json({ error: EXPIRED, expired: true }, { status: 410 });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(RESET_COOKIE, "", { path: COOKIE_PATH, maxAge: 0 });
    response.headers.set("Cache-Control", "private, no-store, max-age=0");

    // Le mot de passe est déjà changé : un échec ici oblige seulement à se connecter à la main.
    try {
      const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (items) => items.forEach(({ name, value, options }) => response.cookies.set(name, value, options)),
        },
      });
      const { error } = await supabase.auth.signInWithPassword({ email, password: parsed.data.password });
      if (error) console.error("PASSWORD_RESET_SIGNIN", error.message);
    } catch (error) {
      console.error("PASSWORD_RESET_SIGNIN", error);
    }

    await sendPasswordChangedEmail({ to: email });
    return response;
  } catch (error) {
    console.error("PASSWORD_RESET_ERROR", error);
    return NextResponse.json({ error: "Impossible de changer le mot de passe pour le moment. Réessayez dans quelques minutes." }, { status: 500 });
  }
}
