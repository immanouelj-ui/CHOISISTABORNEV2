import { NextResponse } from "next/server";
import { isRelayEnabled, searchRelays } from "@/lib/chronopost";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const postalCode = (params.get("cp") || "").trim();
  const city = (params.get("ville") || "").trim().slice(0, 80);
  const address = (params.get("adresse") || "").trim().slice(0, 120);
  if (!/^\d{5}$/.test(postalCode)) return NextResponse.json({ error: "Code postal invalide." }, { status: 400 });
  if (!(await isRelayEnabled())) return NextResponse.json({ error: "Point relais indisponible." }, { status: 503 });

  try {
    return NextResponse.json({ relays: await searchRelays({ address, postalCode, city }) });
  } catch (error) {
    console.error("Relay search error:", error);
    return NextResponse.json({ error: "La liste des relais ne répond pas. Réessayez ou choisissez la livraison à domicile." }, { status: 502 });
  }
}
