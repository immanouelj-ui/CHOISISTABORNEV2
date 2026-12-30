import type { GuideContent } from "@/lib/guide-content";

/**
 * Guides courts que Google avait lus sans les garder, complétés le 30 décembre 2026.
 * Les produits cités le sont d'après leur fiche : à relire si une fiche change.
 * Temps de charge calculés avec environ 10 % de pertes, comme dans charge-time.ts.
 */
const UPDATED_AT = "2026-12-30";

export const SALES_GUIDES: Record<string, GuideContent> = {
  "borne-recharge-panneaux-solaires": {
    title: "Borne de recharge et panneaux solaires : comment les associer ?",
    metaTitle: "Borne de recharge et panneaux solaires : le guide",
    metaDescription: "Charger sa voiture avec ses panneaux solaires : surplus minimum, monophasé ou triphasé, onduleur compatible, compteur à ajouter et erreurs à éviter.",
    excerpt: "Une borne à gestion solaire envoie le surplus de vos panneaux dans la voiture. Il faut environ 1,4 kW de surplus en monophasé pour démarrer.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Comment la borne utilise le surplus",
        paragraphs: [
          "Vos panneaux alimentent d'abord la maison. Ce qui reste part sur le réseau : c'est le surplus. Une borne à gestion solaire mesure ce surplus et règle la charge de la voiture en continu, pour en utiliser le plus possible.",
          "Sans gestion solaire, la borne charge à puissance fixe. Vos panneaux y participent en journée, mais le réseau complète dès que la voiture demande plus que la production.",
        ],
      },
      {
        heading: "Quelle puissance de surplus faut-il ?",
        table: {
          head: ["Alimentation", "Surplus pour démarrer", "Pourquoi"],
          rows: [
            ["Monophasé", "Environ 1,4 kW", "La charge démarre à 6 ampères sur une phase"],
            ["Triphasé", "Environ 4,1 kW", "Il faut 6 ampères sur chacune des trois phases"],
          ],
        },
        paragraphs: ["Une petite installation solaire atteint donc plus facilement le minimum en monophasé. En dessous, la charge s'arrête ou le réseau complète, selon le réglage choisi. Certaines bornes triphasées, comme les Wallbox Pulsar Max et Pro, passent sur une seule phase quand le surplus est faible."],
      },
      {
        heading: "Les deux façons de mesurer le surplus",
        list: [
          "Par l'onduleur : la borne lit la production sans fil. C'est le cas de la V2C Trydan avec les marques d'onduleurs listées dans sa fiche.",
          "Par un compteur d'énergie : il se pose dans le tableau électrique et mesure ce qui entre et sort de la maison. C'est le cas des Wallbox Pulsar Max et Pulsar Pro, avec un compteur Wallbox non inclus.",
        ],
      },
      {
        heading: "Ce qu'il faut préparer avant l'achat",
        ordered: true,
        list: [
          "La marque et le modèle de votre onduleur.",
          "Votre alimentation : monophasée ou triphasée.",
          "Les heures où la voiture est garée à la maison en journée.",
          "La place libre dans le tableau, si un compteur d'énergie est nécessaire.",
        ],
      },
      { heading: "Est-ce intéressant si la voiture est absente la journée ?", paragraphs: ["Beaucoup moins. Le week-end et les jours de télétravail peuvent suffire pour de petits trajets. Sinon, la charge en heures creuses reste le moyen le plus simple de réduire la facture, et une borne qui sait faire les deux garde son intérêt."] },
    ],
    faq: [
      { question: "Peut-on ajouter une borne solaire à une installation existante ?", answer: "Oui, si l'onduleur est compatible avec la borne ou si l'électricien peut ajouter un compteur d'énergie. Donnez-nous le modèle de votre onduleur avant de commander." },
      { question: "Faut-il une batterie domestique ?", answer: "Non. La batterie de la voiture absorbe le surplus quand elle est branchée. Une batterie domestique sert surtout à utiliser le solaire le soir." },
      { question: "Le module Linky suffit-il pour la recharge solaire ?", answer: "Pas forcément. Lire le Linky permet d'éviter de disjoncter, mais suivre le surplus solaire est une autre fonction. Vérifiez qu'elle est écrite dans la fiche de la borne." },
    ],
  },
  "tic-linky-borne-recharge": {
    title: "TIC Linky et borne de recharge : à quoi ça sert ?",
    metaTitle: "TIC Linky et borne de recharge : rôle et branchement",
    metaDescription: "La TIC du compteur Linky permet à la borne d'éviter de disjoncter et de suivre les heures creuses. Branchement, mode historique ou standard, alternatives.",
    excerpt: "La TIC est la sortie d'information du compteur Linky. Une borne reliée à cette sortie baisse sa puissance quand la maison consomme beaucoup.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Ce que la TIC transmet à la borne",
        paragraphs: ["TIC veut dire « télé-information client ». C'est une sortie présente sur tous les compteurs Linky. Elle envoie en continu la puissance utilisée par le logement, la puissance de votre abonnement et la période tarifaire."],
        list: [
          "La borne réduit la charge quand le four, le chauffage ou le chauffe-eau démarrent.",
          "Elle remonte la puissance quand la maison consomme moins.",
          "Elle peut attendre les heures creuses pour démarrer.",
        ],
      },
      {
        heading: "Un exemple avec un abonnement de 9 kVA",
        paragraphs: ["Une borne de 7,4 kW et un four de 2,5 kW dépassent ensemble 9 kVA : le compteur peut couper. Avec la TIC, la borne descend le temps de la cuisson, puis reprend. Vous gardez souvent le même abonnement."],
      },
      {
        heading: "Comment se fait le branchement ?",
        paragraphs: [
          "L'électricien tire un petit câble entre les bornes I1 et I2 du compteur et la borne de recharge. La distance et le passage du câble comptent dans le devis : montrez-lui l'emplacement du Linky.",
          "Le compteur peut envoyer ses données en mode historique ou en mode standard. La notice de la borne dit lequel il lui faut. Le passage en mode standard est gratuit et se fait à distance : il se demande à votre fournisseur d'électricité.",
        ],
      },
      {
        heading: "Quelles bornes lisent la TIC ?",
        table: {
          head: ["Borne", "Lecture du Linky", "Autre solution"],
          rows: [
            ["Schneider Charge et Charge Pro", "Oui, module intégré", "—"],
            ["Legrand Green'up Home", "Oui, module intégré", "—"],
            ["Hager Witty One avec carte TIC", "Oui, carte incluse", "—"],
            ["Hager Witty One sans carte TIC", "Non", "Choisir la version avec carte"],
            ["Teltonika EVC3", "Non", "Tore de délestage, en option"],
            ["Wallbox Pulsar Max et Pro", "Non, pas de module intégré", "Module ou compteur d'énergie, en option"],
            ["V2C Trydan", "Non, pas de module intégré", "Module ou compteur compatible, en option"],
          ],
        },
      },
      { heading: "Que faire si le Linky est loin de la borne ?", paragraphs: ["Si le compteur est en limite de propriété ou dans un local d'immeuble, tirer un câble peut coûter cher. Une borne avec un tore ou un compteur d'énergie placé dans le tableau électrique du logement évite ce trajet."] },
    ],
    faq: [
      { question: "La TIC est-elle payante ?", answer: "Non, la sortie fait partie du compteur Linky. Seuls le câble et le temps de l'électricien sont à prévoir." },
      { question: "La TIC permet-elle la recharge solaire ?", answer: "Pas à elle seule. C'est une fonction de la borne, à vérifier dans sa fiche. Les bornes vendues ici pour la recharge solaire utilisent l'onduleur ou un compteur d'énergie." },
      { question: "Et si je n'ai pas de Linky ?", answer: "Demandez à l'électricien ce que votre compteur permet. Une borne qui mesure la consommation avec un tore ne dépend pas du compteur." },
    ],
  },
  "recharger-voiture-prise-normale-mode-2": {
    title: "Peut-on recharger sa voiture sur une prise domestique classique ?",
    metaTitle: "Recharger sa voiture sur une prise normale : risques",
    metaDescription: "Prise classique, prise renforcée ou borne : puissance, temps de recharge et sécurité. Quand la prise normale suffit et quand il vaut mieux l'éviter.",
    excerpt: "Oui, en dépannage. Une prise classique délivre environ 2 kW : comptez 24 heures ou plus pour une batterie de 50 kWh. Chaque jour, préférez une borne.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Prise classique, prise renforcée ou borne",
        table: {
          head: ["Solution", "Puissance", "Batterie de 50 kWh", "Usage conseillé"],
          rows: [
            ["Prise classique", "2 à 2,3 kW", "24 à 28 h", "Dépannage, vacances"],
            ["Prise renforcée", "Jusqu'à 3,7 kW", "Environ 15 h", "Petits trajets, hybride"],
            ["Borne 7,4 kW", "7,4 kW", "Environ 7 h 30", "Tous les jours"],
          ],
        },
        paragraphs: ["Temps estimés de 0 à 100 %, avec environ 10 % de pertes. Au quotidien, vous ne rechargez que les kilomètres du jour, ce qui prend bien moins de temps."],
      },
      { heading: "Pourquoi la prise classique n'est pas faite pour ça", paragraphs: ["Une prise de la maison alimente un aspirateur quelques minutes, pas une voiture toute la nuit. Une charge longue fait chauffer les contacts, surtout si la prise est ancienne, mal serrée ou partagée avec d'autres appareils."] },
      {
        heading: "Les précautions en dépannage",
        list: [
          "Utilisez le câble prévu par le constructeur, avec son boîtier de contrôle.",
          "Branchez-le directement au mur, sans rallonge ni multiprise.",
          "Déroulez le câble entièrement.",
          "Touchez la prise après une demi-heure : si elle est chaude, arrêtez la charge.",
          "N'utilisez pas une prise abîmée, jaunie ou sans terre.",
        ],
      },
      { heading: "Quand passer à une borne", paragraphs: ["Dès que vous rechargez plusieurs fois par semaine, ou si la voiture n'est pas pleine le matin. La borne a son propre circuit, dialogue avec la voiture et peut charger en heures creuses. Au-delà de 3,7 kW, un professionnel qualifié IRVE doit la poser."] },
    ],
    faq: [
      { question: "Peut-on utiliser une rallonge ?", answer: "Non. Une rallonge peut surchauffer pendant une charge longue, surtout si elle est enroulée ou trop fine." },
      { question: "Une prise renforcée suffit-elle ?", answer: "Oui pour un hybride rechargeable ou de petits trajets. Pour une voiture électrique utilisée tous les jours, une borne 7,4 kW charge deux fois plus vite." },
    ],
  },
  "borne-recharge-hybride-rechargeable": {
    title: "Quelle borne de recharge pour un véhicule hybride rechargeable ?",
    metaTitle: "Borne de recharge hybride rechargeable : que choisir ?",
    metaDescription: "Un hybride rechargeable accepte 3,7 à 7,4 kW, parfois 11 kW. Prise renforcée ou borne 7,4 kW : temps de recharge et conseils pour bien choisir.",
    excerpt: "Tout dépend de la voiture. Limitée à 3,7 kW, elle se contente d'une prise renforcée. Si elle accepte 7,4 kW, une borne divise le temps de recharge par deux.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Temps de recharge d'un hybride",
        table: {
          head: ["Batterie", "Prise classique, 2 kW", "3,7 kW", "7,4 kW"],
          rows: [["12 kWh", "6 h 30", "3 h 30", "2 h"], ["20 kWh", "11 h", "6 h", "3 h"]],
        },
        paragraphs: ["Estimations avec environ 10 % de pertes. La colonne 7,4 kW ne vaut que si votre voiture accepte cette puissance : selon le modèle ou l'option, la limite est de 3,7 kW, 7,4 kW ou parfois 11 kW, même sur une borne plus puissante."],
      },
      {
        heading: "Prise renforcée ou borne ?",
        list: [
          "Prise renforcée : elle coûte moins cher et recharge un hybride en une nuit. Elle utilise le câble avec boîtier de la voiture.",
          "Borne 7,4 kW : elle programme la charge, peut éviter de disjoncter selon le modèle et servira aussi à votre prochaine voiture électrique.",
        ],
      },
      { heading: "Où trouver la puissance de votre voiture", paragraphs: ["Cherchez « chargeur embarqué » ou « puissance de charge AC » dans la fiche technique. La valeur dépend du modèle, de l'année et parfois d'une option."] },
      { heading: "Notre conseil", paragraphs: ["Si votre hybride est limité à 3,7 kW et que vous le gardez longtemps, commencez par une prise renforcée posée par un électricien. Si vous pensez passer à l'électrique, posez directement une borne 7,4 kW : vous évitez de payer deux fois l'installation."] },
    ],
    faq: [
      { question: "Une borne 7,4 kW peut-elle abîmer un hybride ?", answer: "Non. La voiture limite elle-même la puissance qu'elle reçoit." },
      { question: "Faut-il recharger un hybride tous les jours ?", answer: "C'est ce qui le rend économique : une fois la batterie vide, il roule surtout avec son moteur thermique." },
      { question: "Le connecteur est-il le même que sur une voiture électrique ?", answer: "Oui, les modèles récents vendus en Europe utilisent le Type 2. Quelques anciens modèles ont une prise Type 1 et demandent un câble adapté." },
    ],
  },
  "peut-on-recharger-sur-toutes-les-bornes": {
    title: "Peut-on recharger n'importe quel véhicule sur n'importe quelle borne ?",
    metaTitle: "Quelle borne est compatible avec ma voiture électrique ?",
    metaDescription: "Type 2, Type 1, Combo CCS ou CHAdeMO : vérifiez en deux minutes si une borne convient à votre voiture, et à quelle puissance elle chargera vraiment.",
    excerpt: "À la maison, une borne Type 2 convient à presque toutes les voitures récentes. La puissance, elle, dépend du chargeur de la voiture.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Les connecteurs et où ils servent",
        table: {
          head: ["Connecteur", "Où", "Voitures"],
          rows: [
            ["Type 2", "Maison, entreprise, bornes publiques en courant alternatif", "Le standard en Europe"],
            ["Type 1", "Mêmes lieux, avec un câble Type 2 vers Type 1", "Quelques modèles anciens"],
            ["Combo CCS", "Bornes rapides en courant continu", "La plupart des voitures récentes"],
            ["CHAdeMO", "Certaines bornes rapides", "Quelques modèles japonais, comme les Nissan Leaf vendues avant 2026"],
          ],
        },
      },
      { heading: "Se brancher ne veut pas dire charger vite", paragraphs: ["En courant alternatif, c'est le chargeur de la voiture qui fixe la limite. Une voiture limitée à 7,4 kW charge à 7,4 kW au maximum sur une borne 22 kW. Il n'y a aucun danger : elle ne prend que ce qu'elle accepte."] },
      {
        heading: "Vérifier la compatibilité en trois étapes",
        ordered: true,
        list: [
          "Regardez la prise de la voiture : Type 2 ou Type 1.",
          "Cherchez la puissance de charge AC dans la fiche technique : 3,7, 7,4, 11 ou 22 kW.",
          "Vérifiez votre compteur : le 11 et le 22 kW demandent le triphasé.",
        ],
      },
      { heading: "Le cas des Tesla", paragraphs: ["Les Tesla vendues en Europe se rechargent en Type 2 à la maison. Une borne d'une autre marque convient donc, sans adaptateur."] },
    ],
    faq: [
      { question: "Faut-il une borne de la marque de sa voiture ?", answer: "Non. Le connecteur Type 2 est commun à toutes les marques en Europe. Choisissez la borne selon votre compteur et les fonctions utiles." },
      { question: "Peut-on recharger deux voitures différentes sur la même borne ?", answer: "Oui, l'une après l'autre. Avec une borne à prise, chaque voiture utilise son propre câble." },
    ],
  },
};
