import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY, companyAddress } from "@/lib/company";
import { FREE_SHIPPING_FROM, PICKUP_MAX_ITEMS, SHIPPING_FEES, WITHDRAWAL_DAYS } from "@/lib/shipping";
import { WITHDRAWAL_NEXT_STEPS } from "@/lib/returns";
import { SITE_URL } from "@/lib/site";
import { ButtonLink } from "@/components/ui/Button";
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

const SECTIONS: { id?: string; title: string; text: string[] }[] = [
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
      `La livraison coûte ${formatPrice(SHIPPING_FEES.home)} par commande à domicile et ${formatPrice(SHIPPING_FEES.pickup)} en point relais. Elle est offerte à partir de ${formatPrice(FREE_SHIPPING_FROM)} d'achats. Son montant est affiché avant le paiement.`,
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
    id: "droit-retractation",
    title: "Droit de rétractation",
    text: [
      `Vous avez le droit de vous rétracter sans donner de motif dans un délai de ${WITHDRAWAL_DAYS} jours. Ce délai expire ${WITHDRAWAL_DAYS} jours après le jour où vous-même, ou un tiers autre que le transporteur et désigné par vous, prend physiquement possession du bien. Si les biens d'une même commande sont livrés séparément, il court à partir de la réception du dernier.`,
      `Pour exercer ce droit, notifiez-nous votre décision par une déclaration dénuée d'ambiguïté, par exemple par courrier ou par e-mail : ${[COMPANY.legalName, companyAddress(), COMPANY.phone, COMPANY.email].filter(Boolean).join(", ")}. Vous pouvez utiliser le modèle de formulaire en bas de cette page, mais ce n'est pas obligatoire. Il suffit d'envoyer votre déclaration avant la fin du délai.`,
      `Vous pouvez également exercer votre droit de rétractation en ligne sur ${SITE_URL}/retractation, avec le bouton « Renoncer au contrat ici » présent en bas de chaque page et dans l'e-mail de confirmation de commande. Si vous utilisez cette fonctionnalité en ligne, nous vous enverrons, dans les meilleurs délais, un accusé de réception de la rétractation sur un support durable (par exemple, par courriel), y compris son contenu ainsi que la date et l'heure de sa soumission.`,
      ...WITHDRAWAL_NEXT_STEPS,
      "Votre responsabilité n'est engagée qu'à l'égard de la dépréciation du bien résultant de manipulations autres que celles nécessaires pour établir la nature, les caractéristiques et le bon fonctionnement de ce bien. Une borne déjà posée ou abîmée peut donc entraîner une réduction du remboursement.",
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
            <section key={section.title} id={section.id} className="scroll-mt-28">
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
          <ButtonLink href="/retractation" size="sm" className="mt-4">Renoncer au contrat ici</ButtonLink>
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
