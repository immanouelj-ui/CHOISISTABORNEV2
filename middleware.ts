import { NextResponse, type NextRequest } from "next/server";

/**
 * Un seul hôte canonique.
 *
 * Search Console montre le même contenu servi sur choisistaborne.fr et sur
 * www.choisistaborne.fr (pages « dupliquées », « autre page avec balise
 * canonique »). On redirige donc en 301 la variante avec/sans « www » vers
 * l'hôte de NEXT_PUBLIC_SITE_URL. La règle ne s'applique qu'à cette paire
 * d'hôtes : aucun risque de boucle, et les URLs *.vercel.app et localhost ne
 * sont pas touchées.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export function middleware(request: NextRequest) {
  if (!siteUrl) return NextResponse.next();

  let canonicalHost: string;
  try {
    canonicalHost = new URL(siteUrl).host;
  } catch {
    return NextResponse.next();
  }

  const host = request.headers.get("host") ?? "";
  const bare = (h: string) => h.replace(/^www\./, "");
  const isSiblingHost = host !== canonicalHost && bare(host) === bare(canonicalHost);

  if (isSiblingHost) {
    const url = request.nextUrl.clone();
    url.host = canonicalHost;
    url.protocol = "https:";
    url.port = "";
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  // Pages seulement : on laisse passer les assets et les routes d'API (webhook Stripe).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|.well-known).*)"],
};
