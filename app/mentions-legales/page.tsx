import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY, HOST, QUALIFICATION, companyAddress } from "@/lib/company";

export const metadata: Metadata = {
  title: "Mentions légales",
  robots: { index: true, follow: true },
  alternates: { canonical: "/mentions-legales" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "Mentions légales" }];

export default function MentionsLegalesPage() {
  const publisher = [
    ["Raison sociale", COMPANY.legalName],
    ["Forme juridique", COMPANY.legalForm],
    ["Siège social", companyAddress()],
    ["SIRET", COMPANY.siret],
    ["Immatriculation", COMPANY.registration],
    ["TVA intracommunautaire", COMPANY.vatNumber],
    ["Téléphone", COMPANY.phone],
    ["E-mail", COMPANY.email],
    ["Directeur de la publication", COMPANY.publicationDirector],
  ].filter(([, value]) => value);

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-3 font-semibold text-paper">Mentions légales</h1>
        <div className="mt-10 space-y-10 text-paper/75">
          <section>
            <h2 className="mb-3 font-display text-lg text-paper">Éditeur du site</h2>
            <p>Le site {COMPANY.brand} est une boutique en ligne de bornes et d&apos;accessoires de recharge.</p>
            {publisher.length > 0 && (
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {publisher.map(([label, value]) => (
                  <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_1.6fr]">
                    <dt className="text-sm text-fog">{label}</dt>
                    <dd className="text-paper">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-4">
              {COMPANY.legalName} :{" "}
              <a href={QUALIFICATION.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{QUALIFICATION.label}</a>,
              à vérifier dans l&apos;annuaire Qualit&apos;EnR.
            </p>
            <p className="mt-4">
              Pour nous joindre : <Link href="/contact" className="underline underline-offset-4">page contact</Link>.
            </p>
          </section>
          <section>
            <h2 className="mb-3 font-display text-lg text-paper">Hébergement</h2>
            <p>{HOST.name}, {HOST.address}. <a href={HOST.url} className="underline underline-offset-4">{HOST.url}</a></p>
          </section>
          <section>
            <h2 className="mb-3 font-display text-lg text-paper">Propriété intellectuelle</h2>
            <p>
              Les textes et la présentation du site appartiennent à son éditeur. Les marques et logos des fabricants
              cités restent la propriété de leurs titulaires.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
