import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { companyAddress } from "@/lib/company";

export const metadata: Metadata = {
  title: "À propos de CHOISISTABORNE",
  description:
    "CHOISISTABORNE, la boutique en ligne pour choisir et acheter sa borne de recharge, à la maison ou en entreprise.",
  alternates: { canonical: "/a-propos" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "À propos" }];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-2 font-semibold text-paper">
          La mobilité électrique, simplement.
        </h1>

        <div className="mt-10 space-y-6 text-lg text-paper/75">
          <p>
            CHOISISTABORNE est né d&apos;un constat simple : choisir une borne de recharge pour véhicule électrique
            reste souvent complexe, entre les puissances, les prises et les options de connectivité. Nous avons
            construit une boutique pensée pour lever ces obstacles, du premier clic jusqu&apos;à la livraison.
          </p>
          <p>
            Notre catalogue rassemble des bornes de marques reconnues, sélectionnées pour leur fiabilité et leur
            compatibilité avec les véhicules électriques et hybrides rechargeables du marché. Chaque fiche produit
            détaille les caractéristiques techniques essentielles pour un choix éclairé, que vous soyez un particulier
            équipant sa maison ou un professionnel équipant un parking d&apos;entreprise.
          </p>
          <p>
            Notre boutique est basée en France ({companyAddress()}). L&apos;identité complète du vendeur est dans nos{" "}
            <Link href="/mentions-legales" className="text-charge underline underline-offset-4">mentions légales</Link>.
          </p>
          <p>
            Besoin de quelqu&apos;un pour la pose ? Vous pouvez aussi demander un{" "}
            <Link href="/installation#devis" className="text-charge underline underline-offset-4">devis d&apos;installation</Link>, gratuit et sans engagement.
          </p>
        </div>

        <div className="mt-14 flex flex-wrap gap-4">
          <ButtonLink href="/produits" size="lg">Découvrir les bornes</ButtonLink>
          <ButtonLink href="/simulateur" variant="secondary" size="lg">M&apos;aider à choisir</ButtonLink>
        </div>
      </div>
    </div>
  );
}
