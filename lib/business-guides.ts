import type { GuideContent } from "@/lib/guide-content";

/**
 * Guides prix, aides et entreprises. Règles vérifiées le 29 décembre 2026 sur
 * service-public.gouv.fr (F38491) et boss.gouv.fr : à relire chaque année.
 * Les fourchettes de prix sont celles publiées par IRV'OHM sur irvohm.fr.
 */
const UPDATED_AT = "2026-12-29";
export const PRICE_TABLE = {
  head: ["Équipement", "Puissance", "Prix indicatif, pose comprise"],
  rows: [
    ["Prise renforcée", "3,7 kW", "400 à 700 €"],
    ["Borne monophasée", "7,4 kW", "1 200 à 2 000 €"],
    ["Borne triphasée", "11 à 22 kW", "1 800 à 3 000 €"],
  ],
};

export const BUSINESS_GUIDES: Record<string, GuideContent> = {
  "prix-installation-borne-de-recharge": {
    title: "Prix d'une borne de recharge avec installation",
    metaTitle: "Prix installation borne de recharge : tarifs pose comprise",
    metaDescription: "Combien coûte une borne de recharge posée à domicile ? Fourchettes par puissance, travaux qui font monter la facture, TVA réduite et points à vérifier dans un devis.",
    excerpt: "Comptez en général 1 200 à 2 000 € pour une borne 7,4 kW, pose comprise. La distance au tableau électrique est ce qui change le plus le prix.",
    updatedAt: UPDATED_AT,
    sections: [
      { heading: "Les prix par type de borne", table: PRICE_TABLE, paragraphs: ["Ces montants sont indicatifs, pour une installation résidentielle courante. Seul un devis établi après étude de votre logement donne le prix réel."] },
      {
        heading: "Ce qui fait monter ou baisser la facture",
        table: {
          head: ["Votre situation", "Effet sur le prix", "À vérifier"],
          rows: [
            ["Garage contre le tableau électrique", "Bas de la fourchette", "Place libre dans le tableau"],
            ["Place extérieure ou au fond du jardin", "Haut de la fourchette, ou plus", "Tranchée, protection du câble, support"],
            ["Parking en sous-sol d'immeuble", "Très variable", "Point de raccordement, accord du syndic"],
            ["Passage au triphasé", "Surcoût", "Chargeur de la voiture, abonnement, tableau"],
          ],
        },
      },
      {
        heading: "Ce qu'un devis complet doit indiquer",
        list: [
          "Le modèle exact de la borne, sa puissance et sa garantie.",
          "La longueur de câble comprise et le trajet prévu.",
          "Les protections électriques : disjoncteur et interrupteur différentiel adaptés.",
          "La pose, la configuration et les essais.",
          "La qualification IRVE de l'entreprise.",
          "Le taux de TVA appliqué et les travaux non compris.",
        ],
      },
      {
        heading: "La TVA à 5,5 % change vraiment le total",
        paragraphs: [
          "La fourniture et la pose d'une borne dans un logement par un professionnel peuvent bénéficier d'une TVA à 5,5 %, sous conditions. Exemple : une prestation de 1 500 € hors taxes revient à 1 582,50 € au lieu de 1 800 € avec une TVA à 20 %.",
          "Une borne achetée seule, sans la pose par le même professionnel, reste à 20 %. Avant d'acheter votre borne en ligne, comparez donc avec un devis fourniture et pose.",
        ],
      },
    ],
    faq: [
      { question: "Combien coûte une borne 7,4 kW posée ?", answer: "En général entre 1 200 et 2 000 €, selon le modèle, la distance au tableau et les travaux nécessaires." },
      { question: "Puis-je installer ma borne moi-même ?", answer: "Au-delà de 3,7 kW, l'installation doit être faite par un professionnel qualifié IRVE. C'est une question de sécurité, d'assurance et d'accès aux aides." },
      { question: "Combien de temps dure la pose ?", answer: "Une installation simple tient souvent dans une demi-journée à une journée. Une tranchée ou un parking collectif demande plus de temps." },
    ],
  },
  "aides-et-primes-borne-de-recharge": {
    title: "Aides pour installer une borne de recharge",
    metaTitle: "Aides borne de recharge : TVA 5,5 %, Advenir, prime 2027",
    metaDescription: "Fin du crédit d'impôt, TVA à 5,5 %, prime Advenir en copropriété et aide annoncée pour 2027 : ce à quoi vous pouvez prétendre pour votre borne de recharge.",
    excerpt: "Le crédit d'impôt s'est arrêté fin 2025. Pour une maison, il reste surtout la TVA à 5,5 % ; en copropriété, la prime Advenir peut s'y ajouter.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Les aides selon votre situation",
        table: {
          head: ["Votre situation", "Ce qui existe", "À savoir"],
          rows: [
            ["Maison individuelle", "TVA à 5,5 %", "Fourniture et pose par un professionnel, sous conditions"],
            ["Appartement en copropriété", "TVA à 5,5 % et prime Advenir", "Dossier Advenir à vérifier avant de signer le devis"],
            ["Entreprise", "Advenir pour certains projets", "Les règles et les budgets changent régulièrement"],
            ["Toutes situations", "Aides locales éventuelles", "Renseignez-vous auprès de votre mairie ou de votre région"],
          ],
        },
      },
      { heading: "Le crédit d'impôt est terminé", paragraphs: ["Le crédit d'impôt pour les bornes de recharge a pris fin le 31 décembre 2025. Un site ou un vendeur qui vous le promet encore pour une nouvelle installation n'est pas à jour."] },
      { heading: "Une aide de 500 € annoncée pour 2027", paragraphs: ["Le gouvernement a annoncé en octobre 2026 une aide de 500 € pour l'installation d'une borne pilotable à domicile, à partir du 1er janvier 2027. Au 29 décembre 2026, nous n'avons pas trouvé de conditions définitives. Avant de signer, demandez si la date du devis compte et si la borne proposée est pilotable."] },
      { heading: "Comment ne pas perdre une aide", ordered: true, list: ["Vérifiez les conditions sur les sites officiels : service-public.gouv.fr et advenir.mobi.", "Choisissez une entreprise qualifiée IRVE.", "Attendez l'accord avant de signer, quand le dispositif le demande.", "Gardez le devis, la facture et la référence exacte de la borne."] },
    ],
    faq: [
      { question: "Existe-t-il une aide pour une maison individuelle ?", answer: "Fin 2026, c'est surtout la TVA à 5,5 % sur la fourniture et la pose. Une aide de 500 € est annoncée pour 2027, avec des conditions à confirmer." },
      { question: "Ai-je droit à la TVA réduite si j'achète la borne en ligne ?", answer: "Non, une borne achetée seule est soumise à la TVA à 20 %. Le taux réduit concerne la prestation facturée par le professionnel." },
    ],
  },
  "borne-de-recharge-entreprise": {
    title: "Borne de recharge en entreprise : obligations, coût et installation",
    metaTitle: "Borne de recharge entreprise : installation et obligations",
    metaDescription: "Installer des bornes de recharge sur un parking d'entreprise : qui est obligé, combien de points de charge, quelle puissance, partage d'énergie et étapes du projet.",
    excerpt: "La bonne installation dépend du temps de stationnement plus que de la puissance maximale. Voici les obligations, les choix techniques et les étapes d'un projet.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Votre entreprise est-elle obligée d'installer des bornes ?",
        paragraphs: [
          "Depuis le 1er janvier 2025, certains bâtiments non résidentiels existants de plus de 20 places de stationnement doivent disposer d'au moins un point de recharge. Selon Service Public, cette obligation vise les parkings de bâtiments possédés et occupés par des entreprises de plus de 250 salariés qui dépassent aussi un seuil de bilan ou de chiffre d'affaires.",
          "Les bâtiments neufs ou fortement rénovés de plus de 10 places ont d'autres règles : au moins 20 % des places doivent être pré-équipées, et au moins une place accessible aux personnes à mobilité réduite doit être équipée d'une borne.",
          "Votre situation dépend du bâtiment et de son occupation. Vérifiez-la sur la fiche officielle « Infrastructures obligatoires de recharge » d'entreprendre.service-public.gouv.fr.",
        ],
      },
      {
        heading: "Quelle puissance choisir ?",
        table: {
          head: ["Usage", "Puissance conseillée", "Pourquoi"],
          rows: [
            ["Salariés garés toute la journée", "7,4 kW", "Une journée de travail suffit pour récupérer les trajets"],
            ["Véhicules de service qui repartent en journée", "11 à 22 kW", "Utile seulement si les véhicules acceptent cette puissance"],
            ["Clients de passage", "22 kW ou charge rapide", "Le stationnement est court"],
          ],
        },
      },
      {
        heading: "Éviter de payer un compteur trop gros",
        paragraphs: [
          "Dix bornes de 7,4 kW ne demandent pas forcément 74 kW en permanence. Le partage de puissance répartit l'énergie disponible entre les véhicules branchés et tient compte de la consommation du bâtiment. C'est souvent ce qui évite une augmentation coûteuse de l'abonnement.",
        ],
      },
      {
        heading: "Suivre et refacturer les recharges",
        paragraphs: ["Avec des badges RFID et une supervision, vous savez qui recharge et combien. Vérifiez que la borne est compatible OCPP : ce protocole ouvert permet de changer de logiciel sans remplacer le matériel."],
      },
      {
        heading: "Les étapes du projet",
        ordered: true,
        list: [
          "Compter les véhicules actuels et ceux prévus dans les trois ans.",
          "Relever la puissance souscrite et la consommation du bâtiment.",
          "Choisir les places, en pensant à l'accessibilité et à la distance au tableau.",
          "Demander une étude et un devis qui séparent matériel, génie civil, électricité et supervision.",
          "Vérifier les aides avant de signer.",
          "Poser, tester, puis prévoir l'entretien.",
        ],
      },
    ],
    faq: [
      { question: "Combien coûte une borne en entreprise ?", answer: "Le matériel ne représente qu'une partie du budget. La distance au tableau, les tranchées et l'adaptation de la puissance pèsent souvent davantage : une étude du site est nécessaire pour un prix fiable." },
      { question: "Les salariés peuvent-ils recharger gratuitement ?", answer: "Oui, si l'employeur le décide. Jusqu'à fin 2027, la recharge d'un salarié sur une borne mise à disposition sur le lieu de travail n'est pas comptée comme un avantage en nature." },
      { question: "Faut-il un installateur qualifié IRVE ?", answer: "Oui, dès que la puissance dépasse 3,7 kW. Le niveau de qualification dépend du type de borne et de la supervision." },
    ],
  },
  "borne-recharge-domicile-collaborateur": {
    title: "Installer une borne au domicile d'un salarié : règles et coût",
    metaTitle: "Borne de recharge au domicile d'un salarié : règles 2026",
    metaDescription: "L'employeur peut-il payer la borne de recharge au domicile d'un salarié ? Avantage en nature, limites 2026, remboursement de l'électricité et départ du salarié.",
    excerpt: "L'employeur peut financer la borne installée chez un salarié. Le traitement social dépend surtout d'une question : la borne est-elle rendue à la fin du contrat ?",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Avantage en nature : les limites en 2026",
        table: {
          head: ["Cas", "Part exclue des cotisations", "Limite 2026"],
          rows: [
            ["Borne rendue ou retirée à la fin du contrat", "Pas d'avantage en nature sur l'achat et la pose", "—"],
            ["Borne gardée par le salarié", "50 % des dépenses réelles", "1 057,10 €"],
            ["Borne gardée, de plus de 5 ans", "75 % des dépenses réelles", "1 585,50 €"],
          ],
        },
        paragraphs: ["Source : Bulletin officiel de la Sécurité sociale, valeurs au 1er janvier 2026. Ces montants sont revus chaque année : faites confirmer votre cas par votre expert-comptable ou l'Urssaf."],
      },
      {
        heading: "Rembourser l'électricité sans contestation",
        paragraphs: ["Séparez les recharges professionnelles et personnelles. Une borne connectée, avec un compteur et un export mensuel, fournit un justificatif clair. L'électricité payée pour l'usage privé d'une voiture appartenant au salarié doit être réintégrée dans les cotisations."],
      },
      {
        heading: "Ce qu'il faut écrire avant les travaux",
        list: [
          "Qui est propriétaire de la borne.",
          "Ce qui se passe en cas de départ ou de déménagement : retrait, rachat ou maintien.",
          "Qui paie l'entretien et les réparations.",
          "Comment l'électricité est mesurée et remboursée.",
          "L'accord du propriétaire ou la démarche auprès du syndic, si le salarié n'est pas propriétaire d'une maison.",
        ],
      },
      { heading: "Combien prévoir par salarié ?", table: PRICE_TABLE, paragraphs: ["Pour une voiture de fonction rechargée la nuit, une borne 7,4 kW connectée convient dans la plupart des cas. Une visite ou des photos du tableau permettent de chiffrer chaque domicile."] },
    ],
    faq: [
      { question: "L'employeur est-il obligé d'installer une borne chez le salarié ?", answer: "Non, il n'existe pas d'obligation générale. C'est un choix de l'entreprise, à encadrer par écrit." },
      { question: "Que devient la borne si le salarié quitte l'entreprise ?", answer: "Elle peut être retirée, rachetée ou laissée au salarié, selon l'accord signé. Si elle est laissée, une partie de sa valeur peut devenir un avantage en nature." },
    ],
  },
  "borne-de-recharge-22-kw": {
    title: "Borne de recharge 22 kW : pour qui est-ce utile ?",
    metaTitle: "Borne de recharge 22 kW : prix, voitures compatibles",
    metaDescription: "Une borne 22 kW ne charge plus vite que si la voiture et le compteur l'acceptent. Temps de charge, conditions, prix de pose et comparaison avec 7,4 et 11 kW.",
    excerpt: "Une borne 22 kW demande une installation triphasée et une voiture qui accepte 22 kW en courant alternatif. Ces voitures sont rares : beaucoup plafonnent à 7,4 ou 11 kW.",
    updatedAt: UPDATED_AT,
    sections: [
      {
        heading: "Temps de charge : 7,4, 11 ou 22 kW",
        table: {
          head: ["Batterie", "7,4 kW", "11 kW", "22 kW"],
          rows: [["40 kWh", "6 h", "4 h", "2 h"], ["60 kWh", "9 h", "6 h", "3 h"], ["80 kWh", "12 h", "8 h", "4 h"]],
        },
        paragraphs: ["Estimations de 0 à 100 %, avec environ 10 % de pertes, si la voiture accepte la puissance indiquée. Avec une voiture limitée à 11 kW, une borne 22 kW donne les temps de la colonne 11 kW."],
      },
      { heading: "Quelles voitures acceptent 22 kW ?", paragraphs: ["La Renault Zoe est l'exemple le plus connu. Sur d'autres modèles, comme la Renault Scenic E-Tech ou la Renault Mégane E-Tech, le 22 kW dépend de la version ou d'une option. Cherchez la mention « chargeur AC 22 kW » sur votre bon de commande."] },
      {
        heading: "Les trois conditions à réunir",
        ordered: true,
        list: ["Un compteur triphasé.", "Un abonnement suffisant : 22 kW utilisent 32 ampères sur chacune des trois phases.", "Une voiture avec un chargeur embarqué de 22 kW."],
      },
      { heading: "Quand la choisir quand même", paragraphs: ["Une borne 22 kW peut être réglée sur une puissance plus basse. Elle garde donc un intérêt si vous avez déjà le triphasé et prévoyez de changer de voiture, ou pour un parking professionnel partagé. En monophasé, choisissez plutôt une borne 7,4 kW."] },
      { heading: "Quel prix ?", table: PRICE_TABLE, paragraphs: ["Le passage du monophasé au triphasé, s'il est nécessaire, s'ajoute à ces montants."] },
    ],
    faq: [
      { question: "Une borne 22 kW fonctionne-t-elle avec une voiture 7,4 kW ?", answer: "Oui. La voiture limite elle-même la puissance, il n'y a pas de danger. Vous ne chargerez simplement pas plus vite." },
      { question: "Peut-on installer une borne 22 kW à la maison ?", answer: "Oui, avec une alimentation triphasée, un abonnement adapté et un installateur qualifié IRVE." },
    ],
  },
  "borne-recharge-disjoncte": {
    title: "Borne de recharge qui disjoncte : causes et solutions",
    metaTitle: "Borne de recharge qui disjoncte : causes et solutions",
    metaDescription: "Votre voiture électrique fait sauter le disjoncteur ? Repérez quel appareil a coupé, comprenez la cause et sachez quand arrêter et appeler un électricien.",
    excerpt: "Regardez d'abord ce qui a coupé : le compteur, le disjoncteur de la borne ou l'interrupteur différentiel. La cause n'est pas la même.",
    updatedAt: UPDATED_AT,
    troubleshooting: true,
    sections: [
      {
        heading: "Qu'est-ce qui a sauté exactement ?",
        table: {
          head: ["Ce qui coupe", "Cause probable", "Que faire"],
          rows: [
            ["Le compteur, toute la maison est coupée", "Puissance de l'abonnement dépassée", "Charger la nuit, baisser la puissance ou ajouter une gestion dynamique"],
            ["Le disjoncteur de la borne", "Surcharge, court-circuit ou réglage trop élevé", "Ne pas insister, faire contrôler le circuit"],
            ["L'interrupteur différentiel", "Fuite de courant : humidité, câble abîmé, défaut de la borne", "Arrêter la charge et appeler un professionnel"],
          ],
        },
      },
      {
        heading: "Les vérifications sans danger",
        ordered: true,
        list: [
          "Arrêtez la charge et débranchez la voiture.",
          "En cas d'odeur de brûlé ou de trace noire, laissez tout coupé et appelez un électricien.",
          "Regardez si le câble ou la prise sont humides ou abîmés.",
          "Réenclenchez une seule fois, sans la voiture branchée.",
          "Si cela tient, baissez la puissance dans l'application et relancez la charge, avec les gros appareils éteints.",
        ],
      },
      {
        heading: "La coupure arrive toujours au même moment",
        paragraphs: ["Si tout s'arrête quand le chauffe-eau, le four ou le chauffage démarre, l'abonnement est probablement trop juste. Une borne 7,4 kW utilise à elle seule 32 ampères. La gestion dynamique de charge réduit la puissance de la borne quand la maison consomme, ce qui évite souvent d'augmenter l'abonnement."],
      },
      { heading: "Quand arrêter les essais", paragraphs: ["Si la coupure revient, ne réenclenchez pas en boucle et ne remplacez jamais un disjoncteur par un plus gros : le câble pourrait surchauffer. Notez ce qui a coupé, l'heure et la météo, puis faites contrôler l'installation par un électricien qualifié IRVE."] },
    ],
    faq: [
      { question: "Pourquoi ma borne disjoncte-t-elle quand il pleut ?", answer: "De l'eau dans le connecteur, le câble ou un raccordement peut créer une fuite de courant. Arrêtez la charge et faites contrôler l'étanchéité." },
      { question: "Faut-il augmenter mon abonnement ?", answer: "Seulement si c'est bien le compteur qui coupe. Essayez d'abord la charge de nuit ou une gestion dynamique de la puissance." },
    ],
  },
};
