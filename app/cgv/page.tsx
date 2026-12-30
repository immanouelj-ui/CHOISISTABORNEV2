import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY, companyAddress } from "@/lib/company";
import { FREE_SHIPPING_FROM, PICKUP_MAX_ITEMS, SHIPPING_FEE, WITHDRAWAL_DAYS } from "@/lib/shipping";
import { formatPrice } from "@/lib/types";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  description: "Prix, livraison, rétractation de 14 jours, garanties : les conditions de vente de CHOISISTABORNE.",
  alternates: { canonical: "/cgv" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "CGV" }];

const seller = [COMPANY.legalName, COMPANY.legalForm, companyAddress(), COMPANY.siret && `SIRET ${COMPANY.siret}`]
  .filter(Boolean)
  .join(", ");

const SECTIONS: { title: string; text: string[] }[] = [
  {
    title: "Objet et vendeur",
    text: [
      "Ces conditions s'appliquent aux ventes de bornes de recharge et d'accessoires conclues sur le site CHOISISTABORNE, avec livraison en France.",
      ...(seller ? [`Vendeur : ${seller}.`] : []),
    ],
  },
  {
    title: "Prix",
    text: [
      "Les prix sont indiqués en euros, toutes taxes comprises. Le prix appliqué est celui affiché au moment de la commande.",
      `La livraison coûte ${formatPrice(SHIPPING_FEE)} par commande et elle est offerte à partir de ${formatPrice(FREE_SHIPPING_FROM)} d'achats. Son montant est affiché dans le panier, avant le paiement.`,
    ],
  },
  {
    title: "Commande et paiement",
    text: [
      "La vente est conclue lorsque le paiement est confirmé. Le paiement est traité en ligne par Stripe : aucune donnée bancaire n'est stockée par CHOISISTABORNE.",
    ],
  },
  {
    title: "Livraison",
    text: [
      `Les commandes sont confiées à Chronopost. Vous choisissez avant le paiement la livraison à domicile ou le retrait dans un relais Pickup. Le retrait en relais est possible jusqu'à ${PICKUP_MAX_ITEMS} articles par commande.`,
      "Le délai d'expédition estimé figure sur chaque fiche produit. Sans indication de date, la livraison intervient au plus tard 30 jours après la commande.",
      "En cas de retard, vous pouvez nous demander de livrer dans un délai supplémentaire raisonnable puis, si ce délai n'est pas respecté, annuler la commande et être remboursé sous 14 jours.",
      "Vérifiez l'état du colis à la réception et signalez-nous rapidement tout dommage, photos à l'appui.",
    ],
  },
  {
    title: "Droit de rétractation",
    text: [
      `Vous disposez de ${WITHDRAWAL_DAYS} jours après la réception du produit pour changer d'avis, sans donner de motif. Il suffit de nous l'indiquer par écrit, par exemple avec le formulaire en bas de cette page.`,
      "Renvoyez ensuite le produit sous 14 jours. Les frais de retour sont à votre charge. Vous pouvez examiner le produit, mais une borne installée ou abîmée peut entraîner une réduction du remboursement.",
      "Nous remboursons le prix et les frais de livraison standard sous 14 jours après votre décision. Le remboursement peut attendre la réception du produit ou la preuve de son expédition. Il utilise le même moyen de paiement que l'achat.",
    ],
  },
  {
    title: "Garanties",
    text: [
      "Vous bénéficiez de la garantie légale de conformité pendant deux ans à compter de la livraison (articles L. 217-3 et suivants du Code de la consommation). Vous pouvez obtenir la réparation ou le remplacement du produit, sans frais, ou à défaut une réduction du prix ou l'annulation de la vente. Vous n'avez pas à prouver l'existence du défaut au moment de la livraison pendant ce délai.",
      "Vous bénéficiez aussi de la garantie des vices cachés (articles 1641 à 1649 du Code civil), pendant deux ans à compter de la découverte du défaut.",
      "La garantie commerciale éventuelle du fabricant s'ajoute à ces garanties légales, sans les remplacer.",
    ],
  },
  {
    title: "Installation",
    text: [
      "L'installation n'est pas comprise dans le prix de la borne. Elle fait l'objet d'un devis et d'un contrat séparés avec le professionnel qui la réalise. Une borne de plus de 3,7 kW doit être posée par un électricien qualifié IRVE.",
    ],
  },
  {
    title: "Réclamations et litiges",
    text: [
      "Contactez-nous d'abord : nous cherchons toujours une solution amiable.",
      ...(COMPANY.mediatorName
        ? [`À défaut d'accord, vous pouvez saisir gratuitement le médiateur de la consommation : ${COMPANY.mediatorName}${COMPANY.mediatorUrl ? ` (${COMPANY.mediatorUrl})` : ""}.`]
        : []),
      "Ces conditions sont soumises au droit français.",
    ],
  },
];

export default function CgvPage() {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-3 font-semibold text-paper">Conditions générales de vente</h1>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((section, index) => (
            <section key={section.title}>
              <h2 className="mb-2 font-display text-lg text-paper">{index + 1}. {section.title}</h2>
              <div className="space-y-3 text-paper/75">
                {section.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>

        <section id="retractation" className="mt-14 rounded-2xl border border-line bg-ink-soft p-7">
          <h2 className="font-display text-lg text-paper">Modèle de formulaire de rétractation</h2>
          <p className="mt-2 text-sm text-paper/60">
            À copier et à nous envoyer{" "}
            {COMPANY.email ? `à ${COMPANY.email}` : <>depuis la <Link href="/contact" className="underline underline-offset-4">page contact</Link></>}{" "}
            uniquement si vous souhaitez vous rétracter.
          </p>
          <div className="mt-5 space-y-2 text-paper/75">
            <p>À l&apos;attention de {COMPANY.legalName || COMPANY.brand} :</p>
            <p>Je vous notifie par la présente ma rétractation du contrat portant sur la vente du bien ci-dessous :</p>
            <p>Produit et numéro de commande :</p>
            <p>Commandé le / reçu le :</p>
            <p>Nom et adresse du client :</p>
            <p>Date (et signature si le formulaire est envoyé sur papier) :</p>
          </div>
        </section>
      </div>
    </div>
  );
}
