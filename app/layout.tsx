import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import AnimatedHeader from "@/components/layout/AnimatedHeader";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import CookieConsent from "@/components/layout/CookieConsent";
import GoogleTag from "@/components/layout/GoogleTag";

import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CHOISISTABORNE — Accessoires & gadgets pour la recharge électrique",
    template: "%s — CHOISISTABORNE",
  },
  description:
    "Accessoires premium, gadgets pratiques et solutions de rangement pour organiser et simplifier la recharge de votre véhicule électrique.",
  keywords: [
    "accessoires recharge voiture électrique",
    "enrouleur câble recharge",
    "préau borne de recharge",
    "borne de recharge",
    "câble type 2",
    "gadgets voiture électrique",
  ],
  openGraph: {
    title: "CHOISISTABORNE — Accessoires & gadgets pour la recharge",
    description: "Des accessoires utiles et bien pensés pour la recharge électrique.",
    url: SITE_URL,
    siteName: "CHOISISTABORNE",
    images: [{ url: "/images/misc/og-cover.jpg", width: 1200, height: 630, alt: "Borne de recharge CHOISISTABORNE installée sur un mur en briques" }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CHOISISTABORNE",
    description: "Choisissez la borne qui vous correspond.",
    images: ["/images/misc/og-cover.jpg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "CHOISISTABORNE",
  url: SITE_URL,
  logo: `${SITE_URL}/images/misc/og-cover.jpg`,
  slogan: "La recharge, bien pensée.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    url: `${SITE_URL}/contact`,
    availableLanguage: "fr",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CHOISISTABORNE",
  url: SITE_URL,
  inLanguage: "fr-FR",
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/produits?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        {/* Google tag (gtag.js) — consentement refusé par défaut, accordé via GoogleTag après acceptation */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=AW-18509034830" strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied'
            });
            gtag('js', new Date());
            gtag('config', 'AW-18509034830');
          `}
        </Script>
      </head>
      <body className="antialiased font-body">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <AnimatedHeader />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
        <CookieConsent />
        <GoogleTag />
      </body>
    </html>
  );
}
