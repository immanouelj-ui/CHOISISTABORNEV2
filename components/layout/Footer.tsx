import Link from "next/link";
import { COMPANY, QUALIFICATION, companyAddress, phoneHref } from "@/lib/company";

const COLUMNS = [
  {
    title: "Acheter",
    links: [
      { label: "Toute la boutique", href: "/produits" },
      { label: "Bornes pour la maison", href: "/boutique/bornes-residentielles" },
      { label: "Bornes pour entreprises", href: "/boutique/bornes-professionnelles" },
      { label: "Simulateur", href: "/simulateur" },
    ],
  },
  {
    title: "Installation",
    links: [
      { label: "Installation borne de recharge", href: "/installation" },
      { label: "Demander un devis", href: "/installation#devis" },
      { label: "Zones d'intervention", href: "/installation-borne-recharge" },
    ],
  },
  {
    title: "Informations",
    links: [
      { label: "À propos", href: "/a-propos" },
      { label: "Contact", href: "/contact" },
      { label: "FAQ", href: "/faq" },
      { label: "Guides", href: "/guides" },
    ],
  },
  {
    title: "Mon compte",
    links: [
      { label: "Connexion", href: "/compte" },
      { label: "Créer un compte", href: "/compte" },
      { label: "Mes commandes", href: "/compte" },
    ],
  },
];

const LEGAL_LINKS = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "CGV", href: "/cgv" },
  { label: "Livraison et retours", href: "/cgv#retractation" },
  { label: "Politique de confidentialité", href: "/confidentialite" },
  { label: "Gestion des cookies", href: "/cookies" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink px-6 pt-20 pb-10 md:px-12">
      <div className="mx-auto max-w-content">
        <p className="mb-10 max-w-xl text-lg text-paper/80">
          Votre prochaine recharge commence ici.
        </p>

        <div className="mb-16">
          <h2 className="font-display text-[13vw] leading-[0.85] tracking-tight text-paper md:text-[9rem]">
            choisis<span className="text-fog">ta</span>
            <span className="font-extrabold">borne</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-8 border-t border-line pt-10 md:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-4 text-sm text-fog">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={`${col.title}-${l.label}`}>
                    <Link href={l.href} className="text-sm text-paper/80 transition-colors hover:text-paper">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-xs text-fog md:flex-row md:items-center md:justify-between"
        >
          <div className="space-y-1">
            {(COMPANY.phone || COMPANY.email) && (
              <p className="flex flex-wrap gap-x-4 text-sm text-paper">
                {COMPANY.phone && <a href={phoneHref()} className="hover:text-charge">{COMPANY.phone}</a>}
                {COMPANY.email && <a href={`mailto:${COMPANY.email}`} className="hover:text-charge">{COMPANY.email}</a>}
              </p>
            )}
            {COMPANY.legalName && (
              <p>{[COMPANY.legalName, companyAddress(), COMPANY.siret && `SIRET ${COMPANY.siret}`].filter(Boolean).join(" · ")}</p>
            )}
            <p><a href={QUALIFICATION.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-paper">{QUALIFICATION.label}</a></p>
            <p>© {new Date().getFullYear()} CHOISISTABORNE. Tous droits réservés.</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-paper">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
