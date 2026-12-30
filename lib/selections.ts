import type { ProductDTO } from "@/lib/types";
import type { CategoryContent } from "@/lib/catalog-content";

/**
 * Pages de vente par marque, puissance et fonction, servies par /boutique/[categorie].
 *
 * Chaque page répond à une recherche différente et a son propre titre, sa
 * description, son guide et ses questions. Les bornes affichées viennent des
 * fiches produits : une borne ajoutée dans l'administration rejoint seule les
 * bonnes pages. Une page qui a moins de MIN_PRODUCTS bornes n'est pas proposée
 * à Google, car la fiche du produit répond mieux à la recherche.
 *
 * Règle : aucune affirmation qui ne soit pas écrite dans les fiches concernées.
 */
export const MIN_PRODUCTS = 2;

export type SelectionGroup = "Marque" | "Puissance" | "Fonction";
/** `from` = prix TTC le plus bas de la page, lu en base au moment de l'affichage. */
type Meta = { from: string };

export type Selection = Pick<CategoryContent, "slug" | "h1" | "intro" | "guide" | "faq"> & {
  group: SelectionGroup;
  /** Nom court des boutons et du fil d'Ariane. */
  label: string;
  metaTitle: string;
  metaDescription: (meta: Meta) => string;
  /** Guides reliés à la page ; ces guides renvoient aussi vers elle. */
  guideSlugs: string[];
  match: (p: ProductDTO) => boolean;
};

const spec = (p: ProductDTO, name: RegExp) => p.specifications?.find((s) => name.test(s.name))?.value ?? "";
const brand = (slug: string) => (p: ProductDTO) => p.brand.slug === slug;

export const SELECTIONS: Selection[] = [
  {
    slug: "borne-teltonika",
    group: "Marque",
    label: "Teltonika",
    h1: "Bornes de recharge Teltonika",
    metaTitle: "Borne de recharge Teltonika EVC3 : 7,4, 11 et 22 kW",
    metaDescription: ({ from }) =>
      `Teltonika EVC3 en 7,4, 11 ou 22 kW : prise T2S, 4G, badge NFC et 5 couleurs de façade. Garantie 3 ans, dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "La Teltonika EVC3 existe en trois puissances : 7,4 kW pour une maison en monophasé, 11 kW pour une maison en triphasé, 22 kW pour un parking partagé. Le boîtier est le même : prise Type 2S, Wi-Fi, Ethernet, Bluetooth, 4G et badge NFC.",
      "Vous choisissez la façade parmi cinq couleurs, au même prix : gris, noir, bordeaux, blanc ou marron.",
    ],
    guide: {
      title: "Quelle Teltonika choisir ?",
      points: [
        { heading: "Maison en monophasé : 7,4 kW", text: "C'est le cas de la plupart des logements. La version 11 kW serait limitée à 3,7 kW en monophasé : elle chargerait donc moins vite." },
        { heading: "Maison en triphasé : 11 kW", text: "Elle convient si votre voiture accepte 11 kW en courant alternatif, ce qui est courant sur les modèles récents." },
        { heading: "Entreprise, commerce, copropriété : 22 kW", text: "La 4G évite de dépendre du Wi-Fi du parking, et la borne se relie à une supervision en OCPP 1.6 JSON." },
      ],
    },
    faq: [
      { question: "La borne Teltonika lit-elle le compteur Linky ?", answer: "Non. Elle mesure la consommation du logement avec un tore de délestage, vendu en option : un en monophasé, trois en triphasé. La borne baisse alors sa puissance quand la maison consomme beaucoup." },
      { question: "Le câble de recharge est-il fourni ?", answer: "Non. La borne a une prise Type 2S : vous utilisez votre propre câble Type 2, que la borne verrouille pendant la charge." },
      { question: "Quelle est la garantie ?", answer: "Le fabricant garantit la borne 3 ans. La garantie légale de conformité de 2 ans s'applique aussi." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "delesteur-borne-recharge", "supervision-borne-recharge"],
    match: brand("teltonika"),
  },
  {
    slug: "borne-schneider",
    group: "Marque",
    label: "Schneider",
    h1: "Bornes de recharge Schneider Electric",
    metaTitle: "Borne de recharge Schneider Charge et Charge Pro : prix",
    metaDescription: ({ from }) =>
      `Schneider Charge pour la maison, Charge Pro pour l'entreprise : 7,4 à 22 kW, prise T2S, module Linky intégré. Dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "Schneider Electric propose deux bornes selon l'usage. La Schneider Charge équipe la maison. La Charge Pro ajoute le badge RFID, le compteur MID et la 4G pour les parkings partagés et les voitures de fonction.",
      "Les deux se règlent à la pose, en monophasé jusqu'à 7,4 kW ou en triphasé à 11 ou 22 kW, et lisent le compteur Linky sans module à ajouter.",
    ],
    guide: {
      title: "Charge ou Charge Pro ?",
      points: [
        { heading: "Pour la maison : Schneider Charge", text: "Vous lancez et suivez la recharge depuis l'application Wiser Home, en Wi-Fi ou en Ethernet. C'est le modèle le moins cher des deux." },
        { heading: "Pour un usage partagé : Charge Pro", text: "L'accès peut être réservé à des badges. Le compteur MID mesure l'énergie de chaque recharge, ce qui aide à la facturer ou à se la faire rembourser." },
        { heading: "Les points communs", text: "Prise Type 2S, module Linky (TIC) intégré, détection des fuites de courant continu 6 mA et boîtier IP55 et IK10 pour l'intérieur ou l'extérieur." },
      ],
    },
    faq: [
      { question: "La Schneider Charge fonctionne-t-elle en monophasé ?", answer: "Oui, jusqu'à 7,4 kW. L'électricien choisit le réglage à la pose. La même borne fonctionne aussi en triphasé, à 11 ou 22 kW." },
      { question: "Faut-il acheter un module Linky en plus ?", answer: "Non, il est intégré. L'électricien relie la borne à la sortie d'information (TIC) du compteur Linky par un câble." },
      { question: "Les protections du tableau sont-elles incluses ?", answer: "Non. Elles sont à prévoir séparément, avec l'électricien qui pose la borne." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "tic-linky-borne-recharge", "borne-de-recharge-entreprise"],
    match: brand("schneider"),
  },
  {
    slug: "borne-wallbox",
    group: "Marque",
    label: "Wallbox",
    h1: "Bornes de recharge Wallbox Pulsar",
    metaTitle: "Borne Wallbox Pulsar Max et Pulsar Pro : prix et modèles",
    metaDescription: ({ from }) =>
      `Wallbox Pulsar Max pour la maison, Pulsar Pro avec compteur MID et 4G : 7,4 à 22 kW, prise T2S, badge RFID. Dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "La gamme Pulsar de Wallbox tient dans un boîtier de 31 cm de haut. La Pulsar Max s'adresse à la maison, la Pulsar Pro à la voiture de fonction, à l'entreprise et à la copropriété.",
      "Les deux modèles vendus ici ont une prise Type 2S. Ils fonctionnent en monophasé jusqu'à 7,4 kW ou en triphasé jusqu'à 22 kW.",
    ],
    guide: {
      title: "Pulsar Max ou Pulsar Pro ?",
      points: [
        { heading: "Pulsar Max", text: "Wi-Fi, Ethernet, Bluetooth et badge RFID, avec une garantie du fabricant de 5 ans. Elle suffit pour une voiture personnelle." },
        { heading: "Pulsar Pro", text: "Elle ajoute la 4G et un compteur MID. L'application crée des relevés PDF ou CSV à envoyer à l'employeur pour le remboursement." },
        { heading: "Charge dynamique et solaire", text: "Les deux modèles ajustent leur puissance à la consommation du bâtiment et suivent le surplus solaire avec un compteur d'énergie Wallbox, non inclus." },
      ],
    },
    faq: [
      { question: "Wallbox est-il une marque ou un type de borne ?", answer: "Les deux. « Wallbox » désigne souvent n'importe quelle borne murale, mais c'est aussi le nom du fabricant des bornes Pulsar présentées sur cette page." },
      { question: "La Wallbox Pulsar lit-elle le compteur Linky ?", answer: "Non, elle n'a pas de module Linky. Pour adapter la charge à la consommation du logement, il faut un compteur d'énergie Wallbox, à prévoir séparément." },
      { question: "Le câble est-il inclus ?", answer: "Non. Ces versions ont une prise Type 2S à obturateurs, qui reçoit votre propre câble Type 2." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "difference-wallbox-borne-rapide", "borne-recharge-panneaux-solaires"],
    match: brand("wallbox"),
  },
  {
    slug: "borne-hager",
    group: "Marque",
    label: "Hager",
    h1: "Bornes de recharge Hager Witty One",
    metaTitle: "Borne de recharge Hager Witty One 7,4 kW : prix",
    metaDescription: ({ from }) =>
      `Hager Witty One 7,4 kW monophasé, prise T2S et badge RFID, avec ou sans carte Linky (TIC). Boîtier IP55 et IK10, dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "La Hager Witty One est une borne de 7,4 kW pour les logements en monophasé. Son boîtier noir, classé IP55 et IK10, se pose dedans comme dehors.",
      "Elle se choisit avec ou sans la carte TIC, qui la relie au compteur Linky. C'est la seule différence entre les deux versions.",
    ],
    guide: {
      title: "Avec ou sans carte Linky ?",
      points: [
        { heading: "Avec la carte TIC", text: "La borne adapte la charge à la consommation du logement et suit les heures creuses. C'est utile si votre abonnement est juste quand le chauffage ou le four fonctionnent." },
        { heading: "Sans la carte TIC", text: "La borne coûte moins cher. Elle ne lit pas le compteur et n'adapte pas la charge. Les heures creuses passent par un contact à câbler par l'électricien." },
        { heading: "Dans les deux cas", text: "Accès libre ou par badge RFID, avec un badge fourni, et réglages en Bluetooth avec l'application Hager Charge." },
      ],
    },
    faq: [
      { question: "La Hager Witty One fonctionne-t-elle en triphasé ?", answer: "Les deux versions vendues ici sont en monophasé, jusqu'à 7,4 kW. Pour du triphasé, regardez nos bornes 11 et 22 kW." },
      { question: "La Witty One a-t-elle le Wi-Fi ?", answer: "Elle est livrée avec le Bluetooth. Le Wi-Fi et l'Ethernet demandent une carte en option." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "tic-linky-borne-recharge", "borne-recharge-exterieure"],
    match: brand("hager"),
  },
  {
    slug: "borne-legrand",
    group: "Marque",
    label: "Legrand",
    h1: "Bornes de recharge Legrand Green'up",
    metaTitle: "Borne de recharge Legrand Green'up Home : prix",
    metaDescription: ({ from }) =>
      `Legrand Green'up Home : borne connectée fabriquée en France, prise T2S, lecture du compteur Linky. Dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "La Legrand Green'up Home est une borne monophasée pour la maison, fabriquée en France. Sa puissance se règle à la pose, de 3,7 à 7,4 kW.",
      "Reliée au compteur Linky, elle module la charge selon la consommation du logement et suit les heures creuses.",
    ],
    guide: {
      title: "Ce qu'il faut savoir avant d'acheter",
      points: [
        { heading: "Module Linky intégré", text: "La borne lit la sortie d'information (TIC) du compteur, sans module à ajouter." },
        { heading: "Pilotage à distance", text: "L'application Home + Control permet de lancer, d'arrêter ou de programmer la recharge, en Wi-Fi ou en Ethernet." },
      ],
    },
    faq: [
      { question: "La Green'up Home fonctionne-t-elle en triphasé ?", answer: "La version vendue ici est en monophasé, jusqu'à 7,4 kW. Pour du triphasé, regardez nos bornes 11 et 22 kW." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "tic-linky-borne-recharge"],
    match: brand("legrand"),
  },
  {
    slug: "borne-v2c",
    group: "Marque",
    label: "V2C",
    h1: "Bornes de recharge V2C Trydan",
    metaTitle: "Borne V2C Trydan : prise ou câble, 7,4 ou 22 kW",
    metaDescription: ({ from }) =>
      `V2C Trydan 7,4 kW monophasé ou 22 kW triphasé, avec prise T2S ou câble de 5 m. Recharge solaire sans fil, garantie 3 ans, dès ${from} TTC.`,
    intro: [
      "La V2C Trydan est pensée pour les maisons équipées de panneaux solaires : elle communique sans fil avec les onduleurs de plusieurs marques et charge la voiture avec le surplus.",
      "Quatre versions sont en vente : monophasé 7,4 kW ou triphasé 22 kW, avec une prise Type 2S ou un câble de 5 mètres fixé à la borne. Le prix est le même avec prise ou avec câble.",
    ],
    guide: {
      title: "Quelle Trydan choisir ?",
      points: [
        { heading: "Prise ou câble de 5 m", text: "Le câble fixé évite de sortir le vôtre du coffre à chaque recharge. La prise laisse le mur dégagé, et vous utilisez votre propre câble." },
        { heading: "Monophasé ou triphasé", text: "Regardez votre compteur : la version 22 kW demande une arrivée triphasée. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite." },
        { heading: "Onduleur solaire", text: "La fiche liste les marques compatibles sans fil, dont SMA, Fronius, Huawei et SolarEdge. Vérifiez la compatibilité du vôtre avec nous avant d'acheter." },
      ],
    },
    faq: [
      { question: "Faut-il des panneaux solaires pour utiliser la Trydan ?", answer: "Non. Elle fonctionne aussi sans panneaux : vous programmez la recharge aux heures les moins chères dans l'application V2C Cloud." },
      { question: "La Trydan lit-elle le compteur Linky ?", answer: "Non, elle n'a pas de module Linky intégré. L'adaptation à la consommation du logement demande un compteur ou un module compatible, non inclus." },
    ],
    guideSlugs: ["quelle-marque-de-borne-choisir", "borne-recharge-panneaux-solaires", "cable-de-recharge-type-2"],
    match: brand("v2c"),
  },
  {
    slug: "borne-7-kw-monophasee",
    group: "Puissance",
    label: "7,4 kW monophasé",
    h1: "Bornes de recharge 7,4 kW en monophasé",
    metaTitle: "Borne de recharge 7 kW monophasée : prix et comparatif",
    metaDescription: ({ from }) =>
      `Bornes de recharge 7,4 kW monophasées pour la maison : comparez Teltonika, Schneider, Hager, Legrand, Wallbox et V2C. Dès ${from} TTC, stock affiché.`,
    intro: [
      "Avec 7,4 kW, une batterie de 50 kWh se recharge en 7 heures environ, soit une nuit. C'est la puissance maximale en monophasé, l'alimentation de la plupart des logements.",
      "Cette page réunit les bornes prévues pour 7,4 kW et celles qui se règlent en monophasé ou en triphasé : elles restent utilisables si vous changez d'alimentation plus tard.",
    ],
    guide: {
      title: "Bien choisir une borne 7,4 kW",
      points: [
        { heading: "Votre abonnement électrique", text: "À pleine puissance, la borne demande 32 A. Si votre abonnement est juste, choisissez une borne qui adapte sa puissance à la consommation du logement." },
        { heading: "7,4 kW seulement, ou réglable jusqu'à 22 kW", text: "Une borne monophasée suffit si vous gardez votre compteur. Un modèle réglable a du sens si un passage en triphasé est prévu." },
        { heading: "Prise ou câble attaché", text: "Avec une prise Type 2S, vous utilisez votre câble. Avec un câble attaché, vous branchez la voiture directement." },
      ],
    },
    faq: [
      { question: "Borne 7 kW ou 7,4 kW : est-ce la même chose ?", answer: "Oui. On dit souvent « 7 kW » pour simplifier, mais la puissance exacte d'une borne monophasée de 32 A est de 7,4 kW." },
      { question: "Une borne 7,4 kW convient-elle à une voiture qui accepte 11 kW ?", answer: "Oui. En monophasé, la voiture charge au maximum à 7,4 kW, ou un peu moins selon son chargeur embarqué." },
      { question: "Peut-on poser une borne 7,4 kW soi-même ?", answer: "Non. Au-delà de 3,7 kW, la borne doit être posée par un professionnel qualifié IRVE. Nous pouvons étudier votre devis de pose." },
    ],
    guideSlugs: ["quelle-puissance-pour-une-borne-a-domicile", "borne-7kw-ou-11kw", "difference-borne-monophasee-triphasee"],
    // Une borne réglable de 22 kW fonctionne aussi à 7,4 kW en monophasé.
    match: (p) => p.phase !== "triphase" && (p.powerKw === 7.4 || p.powerKw === 22),
  },
  {
    slug: "borne-11-kw-triphasee",
    group: "Puissance",
    label: "11 kW triphasé",
    h1: "Bornes de recharge 11 kW en triphasé",
    metaTitle: "Borne de recharge 11 kW triphasée : prix et modèles",
    metaDescription: ({ from }) =>
      `Bornes de recharge 11 kW pour maison en triphasé : la puissance acceptée par beaucoup de voitures récentes. Modèles comparés, dès ${from} TTC, stock affiché.`,
    intro: [
      "Beaucoup de voitures électriques récentes acceptent 11 kW au maximum en courant alternatif. Une borne de 11 kW utilise alors tout leur chargeur : une batterie de 50 kWh se recharge en 4 h 30 environ.",
      "Il faut une alimentation triphasée. Cette page réunit les bornes de 11 kW et celles dont la fiche prévoit un réglage à 11 kW.",
    ],
    guide: {
      title: "Quand choisir 11 kW ?",
      points: [
        { heading: "Votre logement est déjà en triphasé", text: "Le 11 kW demande 16 A par phase, contre 32 A pour le 22 kW : l'installation est donc moins sollicitée." },
        { heading: "Votre voiture accepte 11 kW", text: "Cherchez la « puissance de charge AC » dans sa fiche technique. Si elle s'arrête à 7,4 kW en monophasé, une borne 11 kW n'apportera rien." },
        { heading: "11 ou 22 kW", text: "Une borne 22 kW fait aussi l'affaire si vous pensez changer de voiture, mais une voiture limitée à 11 kW ne chargera pas plus vite dessus." },
      ],
    },
    faq: [
      { question: "Peut-on brancher une borne 11 kW en monophasé ?", answer: "Elle fonctionne, mais à puissance réduite : 3,7 kW pour la Teltonika EVC3 11 kW. En monophasé, une borne 7,4 kW est un meilleur choix." },
      { question: "Faut-il passer en triphasé pour recharger à la maison ?", answer: "Pas forcément. Une borne 7,4 kW en monophasé recharge la plupart des voitures en une nuit. Le changement a un coût : faites-le chiffrer avant de décider." },
    ],
    guideSlugs: ["borne-7kw-ou-11kw", "difference-borne-monophasee-triphasee", "chargeur-embarque-obc"],
    match: (p) => p.powerKw === 11 || /\b11 kW/.test(spec(p, /^Puissance de charge/)),
  },
  {
    slug: "borne-22-kw-triphasee",
    group: "Puissance",
    label: "22 kW triphasé",
    h1: "Bornes de recharge 22 kW en triphasé",
    metaTitle: "Borne de recharge 22 kW triphasée : prix et comparatif",
    metaDescription: ({ from }) =>
      `Bornes de recharge 22 kW triphasées pour la maison, l'entreprise ou la copropriété : Schneider, Teltonika, Wallbox, V2C. Dès ${from} TTC, stock affiché.`,
    intro: [
      "22 kW est la puissance la plus élevée des bornes en courant alternatif que nous vendons. Elle est surtout utile sur un parking partagé, où des voitures différentes se succèdent.",
      "À la maison, elle a un intérêt si vous avez déjà le triphasé et une voiture qui accepte 22 kW. Sinon, la voiture charge à sa propre limite, souvent 11 kW.",
    ],
    guide: {
      title: "À vérifier avant d'acheter une borne 22 kW",
      points: [
        { heading: "L'alimentation", text: "Il faut du triphasé et 32 A disponibles par phase. Faites vérifier votre abonnement et votre tableau par un électricien." },
        { heading: "La voiture", text: "Peu de modèles acceptent 22 kW en courant alternatif : la Renault Zoe en fait partie, d'autres le proposent en option." },
        { heading: "L'usage", text: "Pour un parking, regardez le badge, la 4G et le compteur MID. Pour la maison, regardez plutôt la lecture du Linky ou la recharge solaire." },
      ],
    },
    faq: [
      { question: "En combien de temps une borne 22 kW recharge-t-elle une voiture ?", answer: "Une batterie de 50 kWh demande un peu plus de 2 heures si la voiture accepte 22 kW, et environ 4 h 30 si elle est limitée à 11 kW." },
      { question: "Une borne 22 kW fonctionne-t-elle en monophasé ?", answer: "Les modèles « 7,4 à 22 kW » et la Teltonika EVC3 22 kW fonctionnent aussi en monophasé, jusqu'à 7,4 kW. La V2C Trydan 22 kW est réservée au triphasé." },
    ],
    guideSlugs: ["borne-de-recharge-22-kw", "difference-borne-monophasee-triphasee", "partage-de-puissance-bornes-recharge"],
    match: (p) => p.powerKw === 22,
  },
  {
    slug: "borne-solaire",
    group: "Fonction",
    label: "Recharge solaire",
    h1: "Bornes de recharge pour panneaux solaires",
    metaTitle: "Borne de recharge solaire : charger avec ses panneaux",
    metaDescription: ({ from }) =>
      `Rechargez votre voiture avec le surplus de vos panneaux solaires : bornes V2C Trydan et Wallbox Pulsar comparées. Dès ${from} TTC, livraison Chronopost.`,
    intro: [
      "Une borne solaire suit la production de vos panneaux et envoie le surplus dans la voiture, au lieu de le renvoyer sur le réseau.",
      "Deux méthodes existent ici. La V2C Trydan communique sans fil avec l'onduleur, s'il est compatible. Les Wallbox Pulsar mesurent le surplus avec un compteur d'énergie Wallbox, à ajouter au tableau.",
    ],
    guide: {
      title: "Ce qui compte pour la recharge solaire",
      points: [
        { heading: "La marque de votre onduleur", text: "La V2C Trydan annonce une compatibilité sans fil avec SMA, Fronius, Huawei, Kostal, SolarEdge, Sungrow, SolaX, Victron, GoodWe, Solis et Ingeteam. Demandez-nous de vérifier votre modèle." },
        { heading: "Monophasé ou triphasé", text: "En monophasé, la charge commence avec un surplus d'environ 1,4 kW. En triphasé, il en faut environ 4,1 kW, car trois phases travaillent en même temps." },
        { heading: "Vos horaires", text: "Le solaire est intéressant si la voiture est branchée en journée. Sinon, la programmation en heures creuses reste le moyen le plus simple de payer moins cher." },
      ],
    },
    faq: [
      { question: "Peut-on recharger sa voiture uniquement avec le soleil ?", answer: "C'est possible quand la production dépasse la consommation de la maison et le minimum demandé par la voiture. En hiver ou par temps couvert, le réseau prend le relais selon le réglage choisi." },
      { question: "La borne remplace-t-elle l'onduleur ?", answer: "Non. L'onduleur reste nécessaire : il transforme le courant des panneaux. La borne utilise seulement le surplus disponible." },
    ],
    guideSlugs: ["borne-recharge-panneaux-solaires", "onduleur-voiture-electrique", "pilotage-energetique-recharge"],
    match: (p) => Boolean(p.specifications?.some((s) => /solaire/i.test(`${s.group} ${s.name}`))),
  },
  {
    slug: "borne-linky",
    group: "Fonction",
    label: "Compatible Linky",
    h1: "Bornes de recharge compatibles Linky",
    metaTitle: "Borne de recharge compatible Linky (TIC) : modèles, prix",
    metaDescription: ({ from }) =>
      `Bornes reliées au compteur Linky par la TIC : elles évitent de faire disjoncter et suivent les heures creuses. Schneider, Legrand, Hager, dès ${from} TTC.`,
    intro: [
      "Ces bornes lisent la sortie d'information du compteur Linky, appelée TIC. Elles connaissent ainsi la consommation du logement et baissent la charge quand le four, le chauffage et la voiture tirent en même temps.",
      "Tous les modèles de cette page sont livrés avec leur module ou leur carte Linky : il n'y a rien à acheter en plus pour cette fonction.",
    ],
    guide: {
      title: "Comment la liaison Linky fonctionne",
      points: [
        { heading: "Un câble entre le compteur et la borne", text: "L'électricien relie la sortie TIC du Linky à la borne. Pensez à lui indiquer la distance entre les deux avant le devis." },
        { heading: "Éviter la coupure", text: "La borne ajuste sa puissance en continu. Vous évitez de faire disjoncter, souvent sans augmenter votre abonnement." },
        { heading: "Suivre les heures creuses", text: "Le compteur transmet l'information tarifaire : la recharge peut démarrer au bon moment, sans programmer d'horaire." },
      ],
    },
    faq: [
      { question: "Que faire si mon compteur Linky est loin de la borne ?", answer: "La liaison se fait par câble : une grande distance peut compliquer la pose. La borne Teltonika EVC3 utilise une autre méthode, avec un tore placé dans le tableau électrique." },
      { question: "La Hager Witty One est-elle toujours compatible Linky ?", answer: "Non. Seule la version avec carte TIC lit le compteur. La version sans carte coûte moins cher, mais n'a pas cette fonction." },
    ],
    guideSlugs: ["tic-linky-borne-recharge", "delesteur-borne-recharge", "augmenter-puissance-compteur-borne"],
    match: (p) => /^(intégr|inclus)/i.test(spec(p, /linky/i)),
  },
  {
    slug: "borne-rfid",
    group: "Fonction",
    label: "Badge RFID",
    h1: "Bornes de recharge avec badge RFID",
    metaTitle: "Borne de recharge RFID : accès par badge, prix",
    metaDescription: ({ from }) =>
      `Réservez votre borne aux personnes autorisées grâce au badge RFID ou NFC : maison, copropriété, entreprise. Modèles comparés, dès ${from} TTC, stock affiché.`,
    intro: [
      "Avec un lecteur de badge, la recharge ne démarre qu'après identification. C'est utile quand la borne est accessible depuis la rue, dans un parking partagé ou devant un commerce.",
      "Selon le modèle, vous laissez l'accès libre ou vous le limitez aux badges que vous avez autorisés.",
    ],
    guide: {
      title: "Choisir selon le lieu",
      points: [
        { heading: "Devant la maison", text: "Une borne avec un badge fourni suffit : elle évite qu'un voisin ou un passant se branche chez vous." },
        { heading: "En copropriété ou en entreprise", text: "Associez le badge à une supervision en OCPP pour savoir qui a chargé et combien." },
        { heading: "Pour refacturer l'énergie", text: "Le badge identifie la personne, le compteur MID mesure l'énergie : choisissez une borne qui a les deux." },
      ],
    },
    faq: [
      { question: "Quelle est la différence entre RFID et NFC ?", answer: "Le NFC est une forme de RFID à très courte distance. Dans les deux cas, on approche un badge ou une carte du lecteur. Vérifiez avec nous la compatibilité de badges que vous possédez déjà." },
      { question: "Peut-on charger sans badge ?", answer: "Oui, si vous laissez la borne en accès libre. Certains modèles se lancent aussi depuis l'application." },
    ],
    guideSlugs: ["borne-de-recharge-connectee", "supervision-borne-recharge", "borne-recharge-parking-interieur"],
    match: (p) => p.specifications?.some((s) => /badge/i.test(s.value) && /accès|identification/i.test(`${s.group} ${s.name}`)) ?? false,
  },
  {
    slug: "borne-4g",
    group: "Fonction",
    label: "4G intégrée",
    h1: "Bornes de recharge avec 4G intégrée",
    metaTitle: "Borne de recharge 4G : connectée sans Wi-Fi, prix",
    metaDescription: ({ from }) =>
      `Parking en sous-sol, garage éloigné : ces bornes se connectent en 4G quand le Wi-Fi ne passe pas. Teltonika, Schneider, Wallbox, dès ${from} TTC.`,
    intro: [
      "Le Wi-Fi arrive mal dans un sous-sol, un garage éloigné ou un parking extérieur. Une borne 4G se connecte par le réseau mobile pour le suivi, la programmation et les mises à jour.",
      "Tous les modèles de cette page gardent aussi le Wi-Fi et l'Ethernet : vous choisissez la connexion la plus fiable sur place.",
    ],
    guide: {
      title: "Avant de choisir une borne 4G",
      points: [
        { heading: "Testez le réseau sur place", text: "Vérifiez avec un téléphone que la 4G passe à l'endroit exact de la borne, porte du garage fermée." },
        { heading: "Demandez ce qui est compris", text: "La carte SIM, l'abonnement et l'opérateur dépendent du fabricant. Posez-nous la question avant la commande." },
        { heading: "Supervision", text: "Ces bornes se relient à une plateforme en OCPP, ce qui permet de gérer plusieurs points de charge à distance." },
      ],
    },
    faq: [
      { question: "La borne charge-t-elle si la 4G est coupée ?", answer: "En accès libre, la recharge ne dépend pas d'internet : ce sont le suivi à distance et les réglages depuis l'application qui demandent une connexion. Avec une supervision, le fonctionnement hors connexion dépend de votre plateforme." },
      { question: "La 4G est-elle utile à la maison ?", answer: "Seulement si le Wi-Fi n'atteint pas la borne. Sinon, un modèle Wi-Fi suffit pour suivre et programmer la recharge." },
    ],
    guideSlugs: ["supervision-borne-recharge", "ocpp-protocole-borne-recharge", "borne-recharge-parking-exterieur"],
    match: (p) => p.connectivity === "wifi_4g",
  },
  {
    slug: "borne-cable-attache",
    group: "Fonction",
    label: "Avec câble attaché",
    h1: "Bornes de recharge avec câble attaché",
    metaTitle: "Borne de recharge avec câble attaché Type 2 : prix",
    metaDescription: ({ from }) =>
      `Borne avec câble Type 2 de 5 m fixé au mur : branchez la voiture sans sortir votre câble du coffre. 7,4 kW ou 22 kW, dès ${from} TTC, stock affiché.`,
    intro: [
      "Avec un câble attaché, vous décrochez le connecteur et vous branchez la voiture. Il n'y a pas de câble à sortir du coffre, ni à ranger après la pluie.",
      "Les modèles de cette page ont un câble Type 2 de 5 mètres, fixé à la borne.",
    ],
    guide: {
      title: "Câble attaché ou prise ?",
      points: [
        { heading: "Mesurez la distance", text: "Comptez du mur jusqu'à la trappe de charge, avec du mou. Avec 5 mètres, la voiture doit se garer près de la borne, trappe du bon côté." },
        { heading: "Plusieurs voitures", text: "Le câble a un connecteur Type 2, le standard en Europe. Une voiture ancienne en Type 1 demande une borne à prise et un câble adapté." },
        { heading: "Dehors, côté rue", text: "Une prise laisse le mur dégagé quand la voiture est partie. Le câble attaché convient mieux à un garage ou à une allée privée." },
      ],
    },
    faq: [
      { question: "Le câble attaché est-il plus cher ?", answer: "Sur la V2C Trydan, le prix est le même avec prise ou avec câble. Avec une prise, vous devez en plus avoir votre propre câble Type 2." },
      { question: "Garde-t-on un câble dans la voiture ?", answer: "Oui, c'est conseillé : beaucoup de bornes publiques en courant alternatif demandent d'apporter son câble Type 2." },
    ],
    guideSlugs: ["cable-de-recharge-type-2", "type-2s-borne-recharge", "borne-de-recharge-maison-individuelle"],
    match: (p) => p.connectorType === "ATTACHED_CABLE",
  },
  {
    slug: "borne-voiture-de-fonction",
    group: "Fonction",
    label: "Compteur MID",
    h1: "Bornes avec compteur MID pour voiture de fonction",
    metaTitle: "Borne compteur MID : voiture de fonction et refacturation",
    metaDescription: ({ from }) =>
      `Bornes avec compteur MID intégré : l'énergie de chaque recharge est mesurée pour la refacturer ou se la faire rembourser. Dès ${from} TTC, stock affiché.`,
    intro: [
      "Un compteur MID est un compteur certifié selon la directive européenne sur les instruments de mesure. Il sert de base fiable quand quelqu'un d'autre paie l'électricité : un employeur, une copropriété ou un client.",
      "Les bornes de cette page l'ont en série, avec un lecteur de badge et la 4G.",
    ],
    guide: {
      title: "Trois usages courants",
      points: [
        { heading: "Voiture de fonction rechargée chez soi", text: "Les relevés de la borne servent de justificatif pour l'employeur. Avec la Wallbox Pulsar Pro, l'application crée des fichiers PDF ou CSV." },
        { heading: "Parking d'entreprise", text: "Le badge identifie le salarié ou le visiteur, et le compteur mesure ce qu'il a consommé." },
        { heading: "Copropriété", text: "La consommation de chaque utilisateur peut être suivie avec une supervision en OCPP." },
      ],
    },
    faq: [
      { question: "Le compteur MID est-il obligatoire pour se faire rembourser ?", answer: "Cela dépend de l'accord avec votre employeur. Demandez-lui par écrit quel justificatif il accepte avant de choisir la borne." },
      { question: "L'employeur peut-il payer la borne ?", answer: "Oui, sous conditions. Notre guide sur la borne au domicile d'un salarié détaille les règles et les limites à connaître." },
    ],
    guideSlugs: ["borne-recharge-domicile-collaborateur", "borne-de-recharge-flotte-entreprise", "borne-de-recharge-entreprise"],
    match: (p) => /MID/.test(spec(p, /^Compteur d'énergie$/)),
  },
];

export const getSelection = (slug: string) => SELECTIONS.find((s) => s.slug === slug);
export const selectionHref = (s: Pick<Selection, "slug">) => `/boutique/${s.slug}`;
export const SELECTION_GROUPS: SelectionGroup[] = ["Marque", "Puissance", "Fonction"];

export const productsOf = (selection: Selection, products: ProductDTO[]) =>
  products.filter((p) => p.productType === "CHARGER" && selection.match(p));

/** Pages à proposer sous un guide : celles qui le citent, ou les puissances utiles pour un modèle de voiture. */
export function selectionsForGuide(slug: string, isVehicle: boolean) {
  if (isVehicle) return SELECTIONS.filter((s) => s.group === "Puissance");
  return SELECTIONS.filter((s) => s.guideSlugs.includes(slug));
}
