import { BUSINESS_GUIDES } from "@/lib/business-guides";
import { SALES_GUIDES } from "@/lib/sales-guides";
import { VEHICLE_GUIDES } from "@/lib/vehicle-guides";

/**
 * Versions enrichies des guides les plus vus dans Google.
 *
 * Même principe que catalog-content.ts : si un slug figure ici, ce contenu
 * remplace celui de la table blog_posts. Ne pas y mettre d'affirmation qui ne
 * serait vraie que pour une marque sans la nommer.
 */
export type GuideContent = {
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  updatedAt: string;
  sections: {
    heading: string;
    table?: { head: string[]; rows: string[][] };
    paragraphs?: string[];
    list?: string[];
    ordered?: boolean;
  }[];
  faq: { question: string; answer: string }[];
  /** Guide de dépannage : l'appel à l'action propose de l'aide avant un achat. */
  troubleshooting?: boolean;
};

export const GUIDE_CONTENT: Record<string, GuideContent> = {
  ...VEHICLE_GUIDES,
  ...BUSINESS_GUIDES,
  ...SALES_GUIDES,
  "voyant-rouge-borne-recharge": {
    title: "Voyant rouge sur la borne de recharge : que faire ?",
    metaTitle: "Borne de recharge voyant rouge (fixe ou clignotant) : que faire",
    metaDescription:
      "Votre borne de recharge affiche un voyant rouge ou clignote rouge ? Les vérifications à faire dans l'ordre, les causes probables et quand appeler un électricien.",
    excerpt:
      "Un voyant rouge signale que la borne a détecté une anomalie et bloqué la charge par sécurité. Voici quoi vérifier, dans l'ordre, avant d'appeler un professionnel.",
    updatedAt: "2026-12-29",
    troubleshooting: true,
    sections: [
      {
        heading: "À faire tout de suite",
        ordered: true,
        list: [
          "Si vous sentez une odeur de brûlé, voyez une trace noire ou touchez une prise très chaude : ne manipulez pas le câble, coupez le disjoncteur de la borne au tableau et appelez un électricien.",
          "Sinon, arrêtez la charge depuis la voiture ou l'application, puis débranchez le câble.",
          "Regardez si la prise et le connecteur sont propres, secs et sans contact abîmé.",
          "Vérifiez au tableau électrique que le disjoncteur et l'interrupteur différentiel de la borne sont bien enclenchés.",
          "Coupez le disjoncteur de la borne, attendez environ une minute, puis réenclenchez-le une seule fois.",
          "Rebranchez le câble à fond et relancez une charge.",
        ],
      },
      {
        heading: "Voyant rouge fixe ou clignotant : quelle différence ?",
        paragraphs: [
          "Il n'existe pas de code commun à toutes les marques. Le même clignotement peut avoir un sens différent chez deux fabricants. Beaucoup de bornes réservent le rouge fixe aux défauts qui bloquent la charge et le clignotement aux erreurs temporaires, mais seule la notice de votre modèle fait foi.",
          "Le plus rapide est d'ouvrir l'application de la borne : elle affiche souvent un code d'erreur précis. Sans application, comptez les clignotements et cherchez la correspondance dans la notice, à partir de la référence inscrite sur l'étiquette de la borne.",
        ],
      },
      {
        heading: "Les causes les plus fréquentes",
        list: [
          "Câble mal enclenché ou connecteur sale : la borne ne reconnaît pas la voiture.",
          "Défaut d'isolement : de l'humidité ou un câble abîmé provoque une fuite de courant.",
          "Mise à la terre absente ou insuffisante : la borne refuse de charger par sécurité.",
          "Surchauffe : plein soleil, connexion desserrée ou charge longue à pleine puissance.",
          "Tension du réseau trop haute ou trop basse.",
          "Panne interne de la borne, si l'erreur revient avec un autre câble ou une autre voiture.",
        ],
      },
      {
        heading: "La panne vient-elle de la borne, du câble ou de la voiture ?",
        paragraphs: [
          "Essayez la même voiture sur une borne publique avec le même câble. Si elle charge, le problème vient probablement de votre borne ou de votre installation. Si elle ne charge pas, testez un autre câble : vous saurez si c'est le câble ou la voiture.",
        ],
      },
      {
        heading: "Quand appeler un professionnel",
        paragraphs: [
          "Arrêtez les essais si le voyant rouge revient après un redémarrage, si le différentiel saute à nouveau ou si une pièce chauffe. N'ouvrez pas la borne : l'intervention revient à un électricien qualifié IRVE, et l'ouvrir vous-même peut faire perdre la garantie.",
          "Préparez la marque, la référence, le code d'erreur, une photo du voyant et la date d'achat. Si la borne est encore sous garantie, contactez d'abord le vendeur ou l'installateur.",
        ],
      },
    ],
    faq: [
      {
        question: "Puis-je continuer à charger avec un voyant rouge ?",
        answer: "Non. Le voyant rouge indique que la borne a détecté une anomalie. N'essayez pas de contourner la sécurité : identifiez d'abord la cause.",
      },
      {
        question: "Pourquoi ma borne passe-t-elle au rouge quand il pleut ?",
        answer: "De l'humidité dans le connecteur, le câble ou un raccordement peut créer une fuite de courant que la borne détecte. Laissez sécher, et faites contrôler l'installation si cela se reproduit.",
      },
      {
        question: "Combien de fois peut-on redémarrer la borne ?",
        answer: "Une fois suffit pour effacer une erreur ponctuelle. Si le défaut revient, d'autres redémarrages ne le régleront pas.",
      },
    ],
  },
  "type-2s-borne-recharge": {
    title: "Prise Type 2S : quelle différence avec le Type 2 ?",
    metaTitle: "Prise Type 2S (T2S) : différence avec le Type 2 et norme",
    metaDescription:
      "Le Type 2S est une prise Type 2 équipée d'obturateurs de sécurité. Compatibilité avec votre câble, règle en France et choix entre prise et câble attaché.",
    excerpt:
      "Le Type 2S (ou T2S) est une prise Type 2 avec des obturateurs : des volets ferment les contacts quand rien n'est branché. Votre câble Type 2 habituel est compatible.",
    updatedAt: "2026-12-29",
    sections: [
      {
        heading: "Que veut dire le « S » de Type 2S ?",
        paragraphs: [
          "Le S vient de l'anglais « shutter », qui signifie obturateur. Ce sont de petits volets isolants placés devant les contacts, comme sur les prises électriques de la maison. Ils s'ouvrent quand vous branchez le connecteur et se referment quand vous le retirez.",
          "Leur rôle est d'empêcher un enfant ou un objet d'atteindre les contacts. À ne pas confondre avec le verrouillage du câble pendant la charge, qui est une autre fonction, présente aussi sur des prises Type 2 classiques.",
        ],
      },
      {
        heading: "Mon câble Type 2 fonctionne-t-il sur une prise Type 2S ?",
        paragraphs: [
          "Oui. La forme et les contacts sont les mêmes : un câble Type 2 standard se branche sur une prise Type 2S sans adaptateur. La puissance de charge ne change pas non plus.",
        ],
      },
      {
        heading: "Le Type 2S est-il obligatoire en France ?",
        paragraphs: [
          "La norme française d'installation NF C 15-100 demande des obturateurs pour les socles de prise des logements. C'est pourquoi les bornes à prise vendues pour la maison en France sont en Type 2S, alors que d'autres pays européens acceptent le Type 2 simple.",
          "Si vous achetez une borne sur un site étranger, vérifiez que la référence est bien la version T2S. Votre électricien IRVE vous confirmera la règle qui s'applique à votre installation.",
        ],
      },
      {
        heading: "Borne à prise T2S ou borne à câble attaché ?",
        list: [
          "Prise T2S : borne plus discrète, câble rangé dans la voiture et facile à remplacer. Il faut le brancher des deux côtés à chaque charge.",
          "Câble attaché : plus rapide au quotidien, un seul geste. La longueur est fixe et le câble reste dehors si la borne est à l'extérieur.",
        ],
      },
    ],
    faq: [
      {
        question: "Quelle différence entre Type 2 et Type 2S ?",
        answer: "Le Type 2S est une prise Type 2 avec des obturateurs qui couvrent les contacts lorsqu'aucun câble n'est branché. Le branchement et la puissance sont identiques.",
      },
      {
        question: "Faut-il un câble spécial pour une prise T2S ?",
        answer: "Non, un câble Type 2 vers Type 2 (mode 3) convient. Choisissez-le selon la puissance de votre borne et de votre voiture.",
      },
    ],
  },
};
