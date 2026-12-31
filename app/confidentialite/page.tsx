import type { Metadata } from "next";
import { isAiEnabled } from "@/lib/assistant";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/confidentialite" },
};

const crumbs = [{ label: "Accueil", href: "/" }, { label: "Confidentialité" }];

const SECTIONS = [
  { title: "Données collectées", text: "CHOISISTABORNE collecte les données nécessaires à la gestion des commandes (identité, coordonnées, adresse, et pour les professionnels société, SIRET et numéro de TVA), à la création d'un compte client, aux demandes de retour et au traitement des demandes d'installation (véhicule, logement, adresse d'intervention)." },
  { title: "Finalités", text: "Ces données sont utilisées pour traiter vos commandes, assurer le suivi de vos demandes d'installation, vous contacter et améliorer nos services. Elles ne sont jamais vendues à des tiers." },
  { title: "Base légale", text: "Le traitement repose sur l'exécution du contrat de vente, votre consentement pour les communications commerciales, et l'intérêt légitime de CHOISISTABORNE pour l'amélioration de ses services." },
  { title: "Demande d'avis", text: "Après l'expédition d'une commande, nous pouvons vous écrire une seule fois pour vous demander un avis sur Google, sur la base de notre intérêt légitime à connaître votre expérience. Donner un avis est libre et sans contrepartie. Vous pouvez refuser cet e-mail à tout moment via la page Contact." },
  { title: "Durée de conservation", text: "Les données sont conservées pendant la durée nécessaire aux finalités poursuivies et dans le respect des obligations légales et comptables." },
  { title: "Alerte de retour en stock", text: "Si vous laissez votre e-mail sur la fiche d'un produit en rupture, il sert uniquement à vous prévenir de son retour. Il est effacé de la liste dès cet e-mail envoyé, ou après un an si le produit n'est pas revenu. Pour être retiré avant, écrivez-nous via la page Contact." },
  { title: "Vos droits", text: "Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation et de portabilité de vos données, ainsi que d'un droit d'opposition. Vous pouvez exercer ces droits via la page Contact, et introduire une réclamation auprès de la CNIL (cnil.fr)." },
  { title: "Sous-traitants", text: "Certaines opérations (paiement, hébergement, envoi d'emails) sont confiées à des prestataires tiers soumis à des obligations contractuelles de confidentialité et de sécurité." },
  { title: "Adresse et point relais", text: "Pendant la commande, l'adresse que vous tapez est envoyée à la Base Adresse Nationale (service public de l'IGN) pour vous proposer l'adresse exacte. Si vous choisissez un point relais, votre adresse est envoyée à Chronopost pour trouver les relais proches, et la carte est fournie par l'IGN." },
  {
    title: "Assistant de la boutique",
    text: `L'assistant donne des réponses automatiques. Vos messages servent uniquement à vous répondre et ne sont pas enregistrés par CHOISISTABORNE. N'y écrivez pas de données personnelles.${
      isAiEnabled() ? " Les réponses sont rédigées par une intelligence artificielle : vos messages sont transmis à Anthropic, notre prestataire basé aux États-Unis, qui peut les conserver pour une durée limitée." : ""
    }`,
  },
];

export default function ConfidentialitePage() {
  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-3 font-semibold text-paper">Politique de confidentialité</h1>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((section, index) => (
            <div key={section.title}>
              <h2 className="mb-2 font-display text-lg text-paper">{index + 1}. {section.title}</h2>
              <p className="text-paper/75">{section.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
