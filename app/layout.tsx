import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import Motion from "@/components/animations/Motion";
import PageTransition from "@/components/animations/PageTransition";
import Pointer from "@/components/animations/Pointer";
import ChatWidget from "@/components/assistant/ChatWidget";
import AnimatedHeader from "@/components/layout/AnimatedHeader";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import CookieConsent from "@/components/layout/CookieConsent";
import GoogleTag from "@/components/layout/GoogleTag";

import { isAiEnabled } from "@/lib/assistant";
import { COMPANY, COMPANY_PROFILES } from "@/lib/company";
import { SITE_URL } from "@/lib/site";

// Fichiers servis par le site : aucune requête vers Google Fonts.
const manrope = localFont({ src: "./fonts/manrope.woff2", weight: "200 800", variable: "--ff-manrope", display: "swap" });
const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--ff-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CHOISISTABORNE — Bornes de recharge pour voiture électrique",
    template: "%s — CHOISISTABORNE",
  },
  description:
    "Bornes de recharge Schneider, Wallbox, Hager, Legrand, Teltonika et V2C pour la maison et l'entreprise. Prix TTC, conseils et installation sur devis.",
  openGraph: {
    title: "CHOISISTABORNE — Bornes de recharge pour voiture électrique",
    description: "Bornes de recharge pour la maison et l'entreprise, conseils et installation sur devis.",
    siteName: "CHOISISTABORNE",
    images: [{ url: "/images/misc/og-cover.jpg", width: 1200, height: 630, alt: "Borne de recharge CHOISISTABORNE installée sur un mur en briques" }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    // Titre, description et image viennent de chaque page.
    card: "summary_large_image",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "CHOISISTABORNE",
  url: SITE_URL,
  logo: `${SITE_URL}/images/misc/logo-plug.png`,
  legalName: COMPANY.legalName || undefined,
  vatID: COMPANY.vatNumber || undefined,
  email: COMPANY.email || undefined,
  telephone: COMPANY.phone || undefined,
  sameAs: COMPANY_PROFILES,
  address: COMPANY.street
    ? { "@type": "PostalAddress", streetAddress: COMPANY.street, postalCode: COMPANY.postalCode, addressLocality: COMPANY.city, addressCountry: "FR" }
    : undefined,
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
    <html lang="fr" className={`${manrope.variable} ${inter.variable}`}>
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
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-paper focus:px-5 focus:py-3 focus:text-sm focus:text-white">
          Aller au contenu
        </a>
        <AnimatedHeader />
        <main id="contenu">{children}</main>
        <Footer />
        <CartDrawer />
        <ChatWidget ai={isAiEnabled()} />
        <CookieConsent />
        <GoogleTag />
        <Motion />
        <Pointer />
        <PageTransition />
      </body>
    </html>
  );
}
