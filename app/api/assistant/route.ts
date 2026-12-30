import { NextResponse } from "next/server";
import { z } from "zod";
import { answer } from "@/lib/assistant";
import { MAX_HISTORY, MAX_QUESTION } from "@/lib/assistant-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(MAX_HISTORY + 1)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user")
    .refine((m) => m.every((x) => x.role === "assistant" || x.content.length <= MAX_QUESTION)),
});

/**
 * Frein simple contre les abus, propre à chaque instance du serveur. Le vrai
 * plafond de dépense se règle sur le compte Anthropic.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { count: number; until: number }>();

function tooMany(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.forEach((v, k) => v.until < now && hits.delete(k));
  const entry = hits.get(ip);
  if (!entry || entry.until < now) {
    hits.set(ip, { count: 1, until: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(ip)) {
    return NextResponse.json({ error: "Vous avez posé beaucoup de questions. Réessayez dans quelques minutes." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Question invalide." }, { status: 400 });

  try {
    return NextResponse.json({ reply: await answer(parsed.data.messages) });
  } catch (error) {
    console.error("ASSISTANT_ERROR", (error as Error).name);
    return NextResponse.json({ error: "L'assistant est indisponible pour le moment." }, { status: 500 });
  }
}
