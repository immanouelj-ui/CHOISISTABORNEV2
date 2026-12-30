import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ContactForm from "@/components/contact/ContactForm";
import { COMPANY, companyAddress, phoneHref } from "@/lib/company";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur une borne de recharge ou une commande ? Contactez l'équipe CHOISISTABORNE.",
  alternates: { canonical: "/contact" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "Contact" }];

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto grid max-w-content gap-16 lg:grid-cols-2">
        <div>
          <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
          <h1 className="font-display text-display-2 font-semibold text-paper">Une question ? Parlons-en.</h1>
          <p className="mt-6 max-w-md text-paper/70">
            Notre équipe vous répond pour toute question sur nos bornes, une commande en cours ou votre projet
            d&apos;installation.
          </p>
          <address className="mt-10 space-y-2 not-italic text-paper">
            {COMPANY.phone && (
              <p>
                <a href={phoneHref()} className="font-display text-2xl font-semibold hover:text-charge">{COMPANY.phone}</a>
                {COMPANY.hours && <span className="block text-sm text-fog">{COMPANY.hours}</span>}
              </p>
            )}
            {COMPANY.email && <p><a href={`mailto:${COMPANY.email}`} className="underline underline-offset-4">{COMPANY.email}</a></p>}
            {companyAddress() && <p className="text-sm text-paper/70">{COMPANY.brand}<br />{companyAddress()}<br /><Link href="/mentions-legales" className="underline underline-offset-4">Identité du vendeur</Link></p>}
          </address>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
