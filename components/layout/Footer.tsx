import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import LogoMark from "@/components/ui/LogoMark";
import WaveDivider from "@/components/ui/WaveDivider";
import { SELECTIONS, SELECTION_GROUPS, selectionHref } from "@/lib/selections";
import { COMPANY, companyAddress, phoneHref } from "@/lib/company";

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
      { label: "Connexion et commandes", href: "/compte" },
      { label: "Mon panier", href: "/panier" },
      { label: "Retourner un produit", href: "/retours" },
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
];

const LEGAL_LINKS = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "CGV", href: "/cgv" },
  { label: "Retours", href: "/retours" },
  { label: "Politique de confidentialité", href: "/confidentialite" },
  { label: "Gestion des cookies", href: "/cookies" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-ink">
      <WaveDivider />
      <div className="bg-night px-6 pb-10 pt-12 text-white md:px-12 md:pt-16">
      <div className="mx-auto max-w-content">
        <div className="mb-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2.5 font-display text-2xl tracking-tight">
              <LogoMark className="h-9 w-9" />
              <span>choisista<span className="font-extrabold">borne</span></span>
            </p>
            <p className="mt-4 max-w-md text-white/75">Une question avant d&apos;acheter votre borne ? Nous répondons {COMPANY.hours}.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/produits" variant="inverse">Voir les bornes</ButtonLink>
            <a href={phoneHref()} className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-6 text-sm font-semibold transition-colors hover:border-white">{COMPANY.phone}</a>
            <Link href="/retractation" className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-6 text-sm font-semibold transition-colors hover:border-white">Renoncer au contrat ici</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/15 pt-10 md:grid-cols-4">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-sm font-semibold text-white">{col.title}</h3>
              <ul>
                {col.links.map((l) => (
                  <li key={`${col.title}-${l.label}`}>
                    <Link href={l.href} className="inline-block py-1.5 text-sm text-white/75 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <nav aria-label="Bornes par marque, puissance et fonction" className="mt-12 space-y-3 border-t border-white/15 pt-8 text-sm">
          {SELECTION_GROUPS.map((group) => (
            <div key={group} className="flex flex-wrap items-baseline gap-x-5">
              <h3 className="w-full py-1.5 font-semibold text-white md:w-40">Bornes par {group.toLowerCase()}</h3>
              {SELECTIONS.filter((s) => s.group === group).map((s) => (
                <Link key={s.slug} href={selectionHref(s)} className="inline-block py-1.5 text-white/75 transition-colors hover:text-white">
                  {s.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div
          className="mt-14 flex flex-col gap-5 border-t border-white/15 pt-6 text-xs text-white/70 md:flex-row md:items-center md:justify-between"
        >
          <div className="space-y-1">
            {(COMPANY.phone || COMPANY.email) && (
              <p className="flex flex-wrap gap-x-4 text-sm text-white">
                {COMPANY.phone && <a href={phoneHref()} className="underline-offset-4 hover:underline">{COMPANY.phone}</a>}
                {COMPANY.email && <a href={`mailto:${COMPANY.email}`} className="underline-offset-4 hover:underline">{COMPANY.email}</a>}
              </p>
            )}
            <p>{companyAddress()}</p>
            <p>© {new Date().getFullYear()} CHOISISTABORNE. Tous droits réservés.</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-block py-1 transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>
    </footer>
  );
}
