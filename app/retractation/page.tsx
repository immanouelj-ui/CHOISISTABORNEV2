import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ReturnForm from "@/components/returns/ReturnForm";
import { WITHDRAWAL_DAYS } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Renoncer au contrat",
  description: "Exercez votre droit de rétractation en ligne, sans compte et sans motif.",
  alternates: { canonical: "/retractation" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "Retours", href: "/retours" }, { label: "Renoncer au contrat" }];

export default function RetractationPage({ searchParams }: { searchParams: { commande?: string | string[] } }) {
  const order = typeof searchParams.commande === "string" ? searchParams.commande.slice(0, 60) : "";
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-3 font-semibold text-paper">Renoncer au contrat ici</h1>
        <p className="mb-8 mt-4 text-paper/70">
          Vous avez {WITHDRAWAL_DAYS} jours après la réception de votre commande pour changer d&apos;avis. C&apos;est gratuit, sans compte et sans
          motif à donner. Les frais de renvoi du produit restent à votre charge.{" "}
          <Link href="/cgv#droit-retractation" className="underline underline-offset-4">Lire les conditions</Link>
        </p>
        <ReturnForm type="RETRACTATION" defaultOrder={order} />
      </div>
    </div>
  );
}
