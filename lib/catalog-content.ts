/**
 * Contenu éditorial des pages catégories (/boutique/[categorie]).
 *
 * Il est volontairement versionné dans le code : chaque catégorie a un titre,
 * une description, un guide d'achat et une FAQ qui lui sont propres, ce qui
 * évite des pages catégories « vides » (une grille de produits sans texte) que
 * Google indexe mal. Les slugs correspondent à la table `categories`.
 *
 * Règle : on n'affirme que ce qui est vrai pour n'importe quel produit de la
 * catégorie. Les caractéristiques d'un modèle précis vont dans sa fiche produit.
 */

export type CategoryContent = {
  slug: string;
  kind: "CHARGER" | "ACCESSORY";
  h1: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  guide: { title: string; points: { heading: string; text: string }[] };
  faq: { question: string; answer: string }[];
  /** Slugs de guides (table blog_posts) à relier depuis la catégorie. */
  guideSlugs?: string[];
  /** Recherches que les internautes tapent : sert aux liens internes. */
  keywords: string[];
};

export const CATEGORY_CONTENT: CategoryContent[] = [
  {
    slug: "enrouleurs-cable-recharge",
    kind: "ACCESSORY",
    h1: "Enrouleurs de câble de recharge",
    metaTitle: "Enrouleur de câble de recharge voiture électrique",
    metaDescription:
      "Enrouleurs et supports pour ranger votre câble de recharge Type 2 : fixation murale, longueurs compatibles, conseils de choix. Livraison en France.",
    intro: [
      "Un câble de recharge Type 2 est lourd, rigide et finit trop souvent par traîner par terre, dans le coffre ou sur le sol du garage. Un enrouleur ou un support mural le range à portée de main, le protège de l'humidité et des passages de roues, et évite de l'abîmer en le pliant à angle vif.",
      "Cette catégorie réunit les solutions de rangement pensées pour les câbles de recharge : enrouleurs muraux, supports à crochets et organiseurs. Vérifiez toujours la longueur et le diamètre de votre câble avant de choisir.",
    ],
    guide: {
      title: "Bien choisir son enrouleur de câble",
      points: [
        {
          heading: "Longueur et diamètre du câble",
          text: "Les câbles Type 2 courants font de 5 à 10 mètres et leur diamètre augmente avec l'intensité (monophasé 16 A ou 32 A, triphasé). Un support trop petit contraint le câble et l'abîme : comparez ces deux valeurs avec la fiche produit.",
        },
        {
          heading: "Fixation murale ou sur pied",
          text: "La fixation murale prend peu de place à côté de la borne. Contrôlez la nature du mur (béton, brique, parpaing creux) et utilisez des chevilles adaptées, car un câble de recharge pèse plusieurs kilos.",
        },
        {
          heading: "Sécurité pendant la charge",
          text: "Un câble enroulé en boucles serrées chauffe davantage sous forte intensité. Déroulez-le complètement avant une recharge longue et suivez toujours la notice du fabricant du câble.",
        },
      ],
    },
    faq: [
      {
        question: "Peut-on recharger avec le câble entièrement enroulé ?",
        answer:
          "Il vaut mieux l'éviter. Sous forte intensité, un câble en boucles serrées dissipe moins bien la chaleur. Déroulez-le sur toute sa longueur, ou suivez les indications du fabricant si le support est conçu pour la charge.",
      },
      {
        question: "Un enrouleur convient-il à tous les câbles Type 2 ?",
        answer:
          "Pas forcément. Ce sont la longueur et le diamètre du câble qui comptent. Reportez-vous aux dimensions indiquées sur la fiche produit avant de commander.",
      },
      {
        question: "Faut-il un électricien pour poser un support de câble ?",
        answer:
          "Un support ou un enrouleur de rangement se fixe comme une étagère, sans raccordement électrique. Seule la borne elle-même doit être installée par un professionnel.",
      },
    ],
    keywords: ["enrouleur câble recharge", "support câble type 2", "rangement câble voiture électrique"],
  },
  {
    slug: "preaux-abris-borne",
    kind: "ACCESSORY",
    h1: "Préaux et abris pour borne de recharge",
    metaTitle: "Préau et abri pour borne de recharge extérieure",
    metaDescription:
      "Préaux, auvents et abris pour protéger une borne de recharge installée à l'extérieur : pluie, neige, soleil. Conseils de choix et démarches.",
    intro: [
      "Une borne de recharge installée en extérieur est conçue pour résister aux intempéries, mais un préau ou un auvent prolonge sa durée de vie, protège le connecteur et rend la recharge plus agréable par temps de pluie, de neige ou de plein soleil.",
      "Cette catégorie regroupe les abris et auvents adaptés aux bornes murales ou sur pied. Avant de commander, vérifiez les dimensions, le mode de fixation et les règles d'urbanisme qui s'appliquent chez vous.",
    ],
    guide: {
      title: "Bien choisir son abri de borne",
      points: [
        {
          heading: "Dimensions et dégagement",
          text: "Prévoyez la largeur de la borne, la zone de manipulation du câble et l'espace pour ouvrir la trappe de charge de la voiture. Un abri trop juste devient gênant au quotidien.",
        },
        {
          heading: "Matériau et tenue au vent",
          text: "Acier traité, aluminium ou polycarbonate : le choix dépend de votre exposition au vent, à la neige et au soleil. Contrôlez la charge supportée et la fixation prévue.",
        },
        {
          heading: "Urbanisme",
          text: "Selon la surface au sol et le règlement local d'urbanisme, un abri peut nécessiter une déclaration préalable de travaux. En général, le seuil se situe autour de 5 m² d'emprise, mais renseignez-vous auprès de votre mairie.",
        },
      ],
    },
    faq: [
      {
        question: "Une borne extérieure a-t-elle vraiment besoin d'un préau ?",
        answer:
          "Non, une borne conçue pour l'extérieur résiste à la pluie. Un abri protège surtout le connecteur, le câble et l'utilisateur, et limite l'exposition au soleil et au gel.",
      },
      {
        question: "Faut-il une autorisation d'urbanisme pour installer un abri ?",
        answer:
          "Cela dépend de la surface, de la hauteur et du règlement de votre commune. Une déclaration préalable peut être exigée. Le plus sûr est de poser la question à votre mairie avant l'achat.",
      },
      {
        question: "L'abri remplace-t-il la protection électrique de la borne ?",
        answer:
          "Non. L'abri protège des intempéries, mais ne remplace ni le disjoncteur différentiel ni le parafoudre prévus par l'installation électrique.",
      },
    ],
    keywords: ["préau borne de recharge", "abri borne de recharge", "auvent borne voiture électrique"],
  },
  {
    slug: "gadgets-recharge",
    kind: "ACCESSORY",
    h1: "Gadgets et confort de recharge",
    metaTitle: "Gadgets et accessoires pour recharger sa voiture électrique",
    metaDescription:
      "Housses de protection, éclairage, sacs de transport, supports de pistolet : les petits accessoires utiles pour une recharge électrique plus pratique.",
    intro: [
      "Ce sont les petits équipements qui changent le quotidien : une housse qui protège le connecteur de la poussière et de l'humidité, un support qui évite de poser le pistolet par terre, un éclairage pour brancher le soir, un sac pour transporter câbles et adaptateurs.",
      "Chaque produit de cette catégorie précise avec quels connecteurs et quels câbles il est compatible, pour éviter les mauvaises surprises.",
    ],
    guide: {
      title: "Quels gadgets valent vraiment le coup ?",
      points: [
        {
          heading: "Protéger le connecteur",
          text: "Un capuchon ou une housse empêche la saleté et l'eau d'atteindre les contacts, première cause de recharges qui s'interrompent. C'est l'accessoire le plus utile par rapport à son prix.",
        },
        {
          heading: "Ranger le pistolet",
          text: "Un support mural pour le connecteur évite de le poser au sol, où il est piétiné ou mouillé. Il s'installe en quelques minutes à côté de la borne.",
        },
        {
          heading: "Voir clair et transporter",
          text: "Un éclairage LED près de la borne facilite le branchement de nuit. Un sac ou une pochette de coffre garde le câble propre et les adaptateurs à portée de main.",
        },
      ],
    },
    faq: [
      {
        question: "Une housse de connecteur est-elle compatible avec toutes les voitures ?",
        answer:
          "Elle dépend du connecteur, pas de la voiture. En Europe, la plupart des véhicules utilisent la prise Type 2 en courant alternatif, mais vérifiez la compatibilité indiquée sur chaque produit.",
      },
      {
        question: "Ces accessoires influencent-ils la recharge ?",
        answer:
          "Non, ils n'agissent ni sur la puissance ni sur la vitesse de charge. Ils protègent, rangent et facilitent l'usage de votre équipement.",
      },
    ],
    keywords: ["accessoires voiture électrique", "gadgets recharge voiture électrique", "housse prise type 2"],
  },
  {
    slug: "bornes-residentielles",
    kind: "CHARGER",
    h1: "Bornes de recharge pour la maison",
    metaTitle: "Bornes de recharge AC pour la maison (7,4 kW et 22 kW)",
    metaDescription:
      "Comparez des bornes de recharge murales pour la maison : 7,4 kW monophasé, 22 kW triphasé, connectées ou non. Prix TTC, livraison en France.",
    intro: [
      "Recharger à la maison reste la solution la plus simple et la moins chère au quotidien. Une borne murale en courant alternatif (AC) charge nettement plus vite qu'une prise domestique et sécurise l'installation grâce à des protections dédiées.",
      "La puissance utile dépend de votre abonnement électrique et de votre voiture : en monophasé, 7,4 kW suffisent à la plupart des usages ; le 11 ou 22 kW demande une alimentation triphasée et un chargeur embarqué compatible.",
    ],
    guide: {
      title: "Comment choisir sa borne AC",
      points: [
        {
          heading: "Monophasé ou triphasé",
          text: "Regardez votre compteur et votre tableau électrique. Sans alimentation triphasée, une borne 11 ou 22 kW ne chargera pas plus vite qu'une borne 7,4 kW.",
        },
        {
          heading: "Chargeur embarqué de la voiture",
          text: "La voiture limite elle-même la puissance acceptée en courant alternatif. Consultez sa fiche technique avant de payer pour de la puissance inutilisée.",
        },
        {
          heading: "Connectivité et pilotage",
          text: "Une borne connectée permet de programmer la charge en heures creuses, de suivre la consommation et, selon les modèles, de s'adapter à la production solaire ou à la consommation de la maison.",
        },
      ],
    },
    faq: [
      {
        question: "Quelle puissance de borne choisir pour la maison ?",
        answer:
          "La majorité des foyers en monophasé choisissent 7,4 kW. Passez à 11 ou 22 kW seulement si votre installation est triphasée et que votre voiture accepte cette puissance en courant alternatif.",
      },
      {
        question: "Faut-il un professionnel pour installer la borne ?",
        answer:
          "Oui, l'installation doit être réalisée par un électricien qualifié. C'est aussi une condition pour bénéficier de certaines aides. Nous proposons une demande de devis d'installation.",
      },
      {
        question: "Quelle est la différence entre une borne et une prise renforcée ?",
        answer:
          "Une borne dialogue avec la voiture et sécurise la charge, alors qu'une prise renforcée alimente simplement le câble. Pour un usage quotidien, la borne est la solution recommandée.",
      },
    ],
    guideSlugs: ["quelle-borne-de-recharge-choisir", "type-2s-borne-recharge"],
    keywords: ["borne de recharge maison", "wallbox 7,4 kW", "borne 22 kW triphasé"],
  },
  {
    slug: "bornes-professionnelles",
    kind: "CHARGER",
    h1: "Bornes de recharge pour entreprises et copropriétés",
    metaTitle: "Bornes de recharge pour entreprise et copropriété",
    metaDescription:
      "Bornes de recharge AC pour parkings d'entreprise, commerces et copropriétés : 22 kW triphasé, 4G, badge RFID, supervision. Livraison en France.",
    intro: [
      "Pour un parking d'entreprise, un commerce ou une copropriété, une borne doit gérer plusieurs utilisateurs : identification par badge, supervision à distance, suivi des consommations et gestion de la puissance disponible.",
      "Cette catégorie présente des bornes AC triphasées avec RFID, connectivité 4G ou Ethernet et protocole OCPP, adaptées aux usages partagés.",
    ],
    guide: {
      title: "Ce qu'il faut vérifier pour un usage partagé",
      points: [
        {
          heading: "Identification des utilisateurs",
          text: "Le badge RFID ou une application permet de réserver la charge aux ayants droit et d'attribuer les consommations à chacun.",
        },
        {
          heading: "Supervision et OCPP",
          text: "Un protocole de communication standard comme OCPP permet de raccorder la borne à un système de supervision et de ne pas dépendre d'un seul fournisseur.",
        },
        {
          heading: "Puissance disponible",
          text: "Plusieurs bornes sur un même branchement exigent une répartition de la puissance. Faites étudier l'installation avant de dimensionner le nombre de points de charge.",
        },
      ],
    },
    faq: [
      {
        question: "Une borne d'entreprise peut-elle facturer les salariés ?",
        answer:
          "Oui, avec une borne gérant l'identification et le suivi des consommations. Les modalités dépendent de votre organisation et de la réglementation applicable.",
      },
      {
        question: "Que signifie OCPP ?",
        answer:
          "C'est un protocole ouvert qui permet à une borne de communiquer avec un système de supervision. Il facilite la gestion de plusieurs bornes et le changement de prestataire.",
      },
    ],
    guideSlugs: ["borne-de-recharge-entreprise", "borne-recharge-domicile-collaborateur"],
    keywords: ["borne de recharge entreprise", "borne de recharge copropriété", "borne RFID 22 kW"],
  },
  {
    slug: "cables-de-recharge",
    kind: "ACCESSORY",
    h1: "Câbles de recharge Type 2",
    metaTitle: "Câbles de recharge Type 2 pour voiture électrique",
    metaDescription:
      "Câbles de recharge Type 2 vers Type 2 ou Type 1 : monophasé, triphasé, longueurs de 5 à 10 mètres. Conseils de compatibilité.",
    intro: [
      "Le câble est la pièce qui relie votre voiture à la borne. Choisir le bon modèle dépend du connecteur de votre véhicule, de l'intensité acceptée et de la longueur dont vous avez besoin entre la borne et la prise de la voiture.",
      "Chaque câble indique son connecteur, son intensité maximale, son nombre de phases et sa longueur.",
    ],
    guide: {
      title: "Bien choisir son câble",
      points: [
        {
          heading: "Connecteur côté voiture",
          text: "La plupart des voitures récentes vendues en Europe se branchent en Type 2. Certains modèles anciens utilisent le Type 1 : vérifiez la prise de votre véhicule.",
        },
        {
          heading: "Monophasé ou triphasé, 16 A ou 32 A",
          text: "Le câble doit supporter au moins la puissance que votre borne et votre voiture peuvent échanger. Un câble sous-dimensionné limitera la charge.",
        },
        {
          heading: "Longueur",
          text: "Mesurez la distance entre la borne et la trappe de charge, en prévoyant du mou. Un câble plus long est plus lourd et plus encombrant à ranger.",
        },
      ],
    },
    faq: [
      {
        question: "Mon câble doit-il avoir la même intensité que ma borne ?",
        answer:
          "Il doit au moins supporter l'intensité de la borne, sinon c'est lui qui limite la charge. Il peut être de capacité supérieure sans inconvénient.",
      },
    ],
    keywords: ["câble de recharge type 2", "câble recharge triphasé 32A", "câble type 1 type 2"],
  },
  {
    slug: "protections-electriques",
    kind: "ACCESSORY",
    h1: "Protections électriques pour borne de recharge",
    metaTitle: "Protections électriques IRVE : parafoudre, différentiel, détecteur DC",
    metaDescription:
      "Disjoncteurs différentiels, détecteurs de courant continu 6 mA, parafoudres : les protections à prévoir pour une borne de recharge.",
    intro: [
      "Une borne de recharge est une installation électrique à part entière : elle demande une protection dédiée contre les courants de fuite et les surtensions.",
      "Ces produits sont destinés à l'électricien qui réalise l'installation. Ils ne remplacent pas l'étude de votre tableau électrique.",
    ],
    guide: {
      title: "Les protections à connaître",
      points: [
        {
          heading: "Protection différentielle",
          text: "Elle coupe le circuit en cas de fuite de courant. Son type et sa sensibilité dépendent de la borne et de la norme applicable : demandez conseil à votre électricien.",
        },
        {
          heading: "Détection de courant continu",
          text: "Certaines bornes intègrent un détecteur de courant de fuite continu, d'autres demandent un module séparé. Vérifiez la notice de votre borne.",
        },
        {
          heading: "Parafoudre",
          text: "Il limite les effets des surtensions. Il peut être exigé selon la situation de l'installation, notamment en zone exposée à la foudre.",
        },
      ],
    },
    faq: [
      {
        question: "Puis-je installer ces protections moi-même ?",
        answer:
          "Non, le raccordement au tableau électrique doit être réalisé par un électricien qualifié, qui engage sa responsabilité sur la conformité de l'installation.",
      },
    ],
    guideSlugs: ["detecteur-dc-6ma-borne-recharge", "parafoudre-borne-recharge"],
    keywords: ["détecteur dc 6ma borne", "parafoudre borne de recharge", "différentiel borne de recharge"],
  },
  {
    slug: "supports-accessoires",
    kind: "ACCESSORY",
    h1: "Supports et accessoires de fixation",
    metaTitle: "Supports et accessoires de fixation pour borne de recharge",
    metaDescription:
      "Pieds, supports muraux et accessoires de fixation pour borne de recharge : installation extérieure, garage, parking.",
    intro: [
      "Pied de borne, support mural, platine de fixation : ces pièces permettent d'installer une borne là où il n'y a pas de mur adapté, ou de rendre l'installation plus propre.",
      "Contrôlez toujours la compatibilité avec le modèle de borne et la nature du support avant de commander.",
    ],
    guide: {
      title: "À vérifier avant de commander",
      points: [
        {
          heading: "Compatibilité avec la borne",
          text: "Chaque borne a son propre gabarit de fixation. Un pied ou une platine universels ne conviennent pas à tous les modèles.",
        },
        {
          heading: "Nature du sol ou du mur",
          text: "Béton, dalle, brique creuse : la fixation et les chevilles diffèrent. Un pied mal ancré est un risque pour la borne et pour les personnes.",
        },
      ],
    },
    faq: [
      {
        question: "Un pied est-il nécessaire pour une borne en extérieur ?",
        answer:
          "Seulement s'il n'y a pas de mur ou de poteau à proximité. Sinon, la fixation murale reste plus simple et moins coûteuse.",
      },
    ],
    keywords: ["pied borne de recharge", "support mural borne", "platine borne de recharge"],
  },
];

export function getCategoryContent(slug: string): CategoryContent | undefined {
  return CATEGORY_CONTENT.find((c) => c.slug === slug);
}
