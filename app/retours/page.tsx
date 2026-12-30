import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReturnForm from "@/components/returns/ReturnForm";
import { ButtonLink } from "@/components/ui/Button";
import { WITHDRAWAL_DAYS } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Retourner un produit",
  description: `Changer d'avis sous ${WITHDRAWAL_DAYS} jours ou signaler un produit abîmé, en panne ou erroné : faites votre demande en ligne.`,
  alternates: { canonical: "/retours" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "Retours" }];

export default function RetoursPage() {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-3 font-semibold text-paper">Retourner un produit</h1>

        <section className="mt-10">
          <h2 className="font-display text-2xl text-paper">Vous avez changé d&apos;avis</h2>
          <p className="mb-5 mt-3 text-paper/70">
            Vous avez {WITHDRAWAL_DAYS} jours après la réception pour vous rétracter, sans motif. Vous payez le renvoi, nous remboursons le produit
            et la livraison standard.
          </p>
          <ButtonLink href="/retractation">Renoncer au contrat ici</ButtonLink>
        </section>

        <section className="mt-14">
          <h2 className="font-display text-2xl text-paper">Le produit est abîmé, en panne ou ce n&apos;est pas le bon</h2>
          <p className="mb-6 mt-3 text-paper/70">
            La garantie légale de conformité vous couvre pendant deux ans après la livraison, sans frais pour vous. Décrivez le problème, nous
            revenons vers vous.
          </p>
          <ReturnForm type="PROBLEME" />
        </section>
      </div>
    </div>
  );
}
