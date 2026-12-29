import type { GuideContent } from "@/lib/guide-content";

/**
 * Guides « borne de recharge + modèle de voiture ».
 *
 * Les tableaux sont calculés à partir de ces données : pour corriger une page,
 * il suffit de corriger la ligne du modèle. `kwh` est une capacité arrondie et
 * `ac` la puissance maximale acceptée en courant alternatif, en kW.
 */
type Version = { label: string; kwh: number; ac: number };
type Vehicle = { name: string; versions: Version[]; note: string };

const UPDATED_AT = "2026-12-29";
const v = (label: string, kwh: number, ac: number): Version => ({ label, kwh, ac });

const STELLANTIS_NOTE =
  "Beaucoup d'exemplaires chargent à 7,4 kW en monophasé. Le chargeur 11 kW triphasé dépend de l'année et des options : regardez la facture ou la fiche technique avant d'acheter une borne triphasée.";
const ELEVEN_NOTE =
  "Le chargeur embarqué plafonne à 11 kW en triphasé. Une borne 22 kW fonctionne, mais la voiture n'ira pas plus vite que 11 kW.";

const VEHICLES: Record<string, Vehicle> = {
  "borne-recharge-renault-zoe": {
    name: "Renault Zoe",
    versions: [v("Zoe 41 kWh", 41, 22), v("Zoe 52 kWh", 52, 22)],
    note: "La Zoe est l'une des rares voitures à accepter 22 kW en courant alternatif. C'est utile si vous avez déjà le triphasé, mais une borne 7,4 kW suffit pour une recharge de nuit.",
  },
  "borne-recharge-renault-megane-etech": {
    name: "Renault Mégane E-Tech",
    versions: [v("60 kWh avec chargeur 22 kW", 60, 22), v("67 kWh, chargeur de série", 67, 11)],
    note: "La puissance dépend de la version : les Mégane récentes ont un chargeur 11 kW de série et le 22 kW en option. Certaines premières versions sont limitées à environ 7 kW.",
  },
  "borne-recharge-renault-scenic-electrique": {
    name: "Renault Scenic E-Tech",
    versions: [v("Confort autonomie, 60 kWh", 60, 11), v("Grande autonomie, 87 kWh", 87, 11), v("Grande autonomie, option 22 kW", 87, 22)],
    note: "Le chargeur 11 kW triphasé est de série. L'option 22 kW n'a d'intérêt que si votre logement ou votre entreprise dispose du triphasé. Les capacités annoncées ont légèrement évolué selon l'année.",
  },
  "borne-recharge-renault-5-electrique": {
    name: "Renault 5 E-Tech",
    versions: [v("Autonomie urbaine, 40 kWh", 40, 11), v("Autonomie confort, 52 kWh", 52, 11)],
    note: ELEVEN_NOTE,
  },
  "borne-recharge-renault-kangoo-ze": {
    name: "Renault Kangoo électrique",
    versions: [v("Kangoo Z.E. 33 kWh", 33, 7.4), v("Kangoo E-Tech 45 kWh", 45, 11), v("Kangoo E-Tech, option 22 kW", 45, 22)],
    note: "L'ancien Kangoo Z.E. charge en monophasé, à environ 7 kW. Le Kangoo E-Tech, y compris le Grand Kangoo, accepte 11 kW en triphasé, et 22 kW avec l'option. Tous utilisent une prise Type 2.",
  },
  "borne-recharge-mercedes-eqc": {
    name: "Mercedes EQC",
    versions: [v("Produite jusqu'à fin 2020", 80, 7.4), v("Produite à partir de fin 2020", 80, 11)],
    note: "Tout dépend de l'année. Les premiers EQC chargent à 7,4 kW en monophasé ; Mercedes a ensuite monté un chargeur 11 kW triphasé de série, à la fin de 2020.",
  },
  "borne-recharge-mercedes-eqe": {
    name: "Mercedes EQE",
    versions: [v("Chargeur de série", 90, 11), v("Option 22 kW", 90, 22)],
    note: "Avec une batterie d'environ 90 kWh, une borne triphasée apporte un vrai gain de temps. Le chargeur 11 kW est de série et le 22 kW était proposé en option.",
  },
  "borne-recharge-mercedes-eqb": { name: "Mercedes EQB", versions: [v("Batterie 66,5 kWh", 66.5, 11)], note: ELEVEN_NOTE },
  "borne-recharge-mercedes-eqa": { name: "Mercedes EQA", versions: [v("Batterie 66,5 kWh", 66.5, 11)], note: ELEVEN_NOTE },
  "borne-recharge-citroen-e-c3": {
    name: "Citroën ë-C3",
    versions: [v("44 kWh, chargeur de série", 44, 7.4), v("44 kWh, option 11 kW", 44, 11)],
    note: "Le chargeur de série est un 7,4 kW monophasé : une borne 7,4 kW lui correspond exactement. L'option 11 kW demande une installation triphasée.",
  },
  "borne-recharge-citroen-e-c4": { name: "Citroën ë-C4", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-ds-3-crossback-e-tense": { name: "DS 3 Crossback E-Tense", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-opel-corsa-e": { name: "Opel Corsa-e", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-opel-mokka-e": { name: "Opel Mokka-e", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-peugeot-e-208": { name: "Peugeot e-208", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-peugeot-e-2008": { name: "Peugeot e-2008", versions: [v("50 kWh, monophasé", 50, 7.4), v("50 kWh, chargeur triphasé", 50, 11)], note: STELLANTIS_NOTE },
  "borne-recharge-peugeot-e-3008": { name: "Peugeot e-3008", versions: [v("Batterie 73 kWh", 73, 11), v("Grande autonomie, 97 kWh", 97, 11)], note: ELEVEN_NOTE },
  "borne-recharge-cupra-born": { name: "Cupra Born", versions: [v("Batterie 58 kWh", 58, 11), v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-volkswagen-id-3": { name: "Volkswagen ID.3", versions: [v("Batterie 58 kWh", 58, 11), v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-volkswagen-id-4": { name: "Volkswagen ID.4", versions: [v("Batterie 77 kWh", 77, 11)], note: `${ELEVEN_NOTE} Les versions à petite batterie (52 kWh) peuvent être limitées à 7,2 kW.` },
  "borne-recharge-volkswagen-id-7": { name: "Volkswagen ID.7", versions: [v("Pro, 77 kWh", 77, 11), v("Pro S, 86 kWh", 86, 11)], note: ELEVEN_NOTE },
  "borne-recharge-skoda-enyaq": { name: "Skoda Enyaq", versions: [v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-volkswagen-e-golf": {
    name: "Volkswagen e-Golf",
    versions: [v("Batterie 35,8 kWh", 35.8, 7.2)],
    note: "La e-Golf charge à 7,2 kW au maximum et n'utilise pas la puissance d'une borne triphasée : inutile de payer pour 11 ou 22 kW si c'est votre seule voiture.",
  },
  "borne-recharge-volkswagen-e-up": {
    name: "Volkswagen e-up!",
    versions: [v("Batterie 32,3 kWh", 32.3, 7.2)],
    note: "La e-up! à batterie 32,3 kWh charge à 7,2 kW au maximum. Les premières e-up!, à plus petite batterie, sont limitées à 3,6 kW.",
  },
  "borne-recharge-mini-cooper-se": { name: "Mini Cooper SE", versions: [v("Première génération, 29 kWh", 29, 11), v("Nouvelle génération, 49 kWh", 49, 11)], note: `${ELEVEN_NOTE} Avec une petite batterie, une borne 7,4 kW suffit largement pour la nuit.` },
  "borne-recharge-bmw-ix3": {
    name: "BMW iX3",
    versions: [v("Première génération, 74 kWh utiles", 74, 11), v("Nouvelle iX3, 108 kWh", 108, 11), v("Nouvelle iX3, option 22 kW", 108, 22)],
    note: "La première iX3 charge à 11 kW. La nouvelle génération garde 11 kW de série et propose 22 kW en option, utile avec une batterie de cette taille si vous avez le triphasé.",
  },
  "borne-recharge-bmw-i4": { name: "BMW i4", versions: [v("eDrive40 et M50, 81 kWh", 81, 11)], note: ELEVEN_NOTE },
  "borne-recharge-fiat-500e": { name: "Fiat 500e", versions: [v("Batterie 24 kWh", 24, 11), v("Batterie 42 kWh", 42, 11)], note: `${ELEVEN_NOTE} Avec une petite batterie, une borne 7,4 kW suffit largement pour la nuit.` },
  "borne-recharge-audi-e-tron": { name: "Audi e-tron", versions: [v("e-tron 50, 71 kWh", 71, 11), v("e-tron 55, 95 kWh", 95, 11), v("e-tron 55, option 22 kW", 95, 22)], note: "Le chargeur 11 kW est de série et un second chargeur, pour 22 kW, était proposé en option. Vérifiez la présence de l'option avant de choisir une borne pour cette raison." },
  "borne-recharge-audi-q4-e-tron": { name: "Audi Q4 e-tron", versions: [v("Batterie 77 kWh", 77, 11)], note: `${ELEVEN_NOTE} Les versions à petite batterie peuvent être limitées à 7,2 kW.` },
  "borne-recharge-nissan-e-nv200": {
    name: "Nissan e-NV200",
    versions: [v("Batterie 40 kWh", 40, 6.6)],
    note: "Le chargeur embarqué est limité à 6,6 kW en monophasé. Pour une flotte, mieux vaut plusieurs points de charge 7,4 kW qu'une seule borne puissante.",
  },
  "borne-recharge-nissan-leaf": { name: "Nissan Leaf", versions: [v("Batterie 40 kWh", 40, 6.6), v("Leaf e+, 62 kWh", 62, 6.6)], note: "Les Leaf de deuxième génération chargent à 6,6 kW en monophasé : une borne 7,4 kW est le bon choix. Certaines Leaf plus anciennes ont une prise Type 1, à vérifier avant d'acheter le câble." },
  "borne-recharge-hyundai-ioniq-5": { name: "Hyundai Ioniq 5", versions: [v("Batterie 58 kWh", 58, 11), v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-hyundai-ioniq-6": { name: "Hyundai Ioniq 6", versions: [v("Batterie 53 kWh", 53, 11), v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-hyundai-inster": { name: "Hyundai Inster", versions: [v("Batterie 42 kWh", 42, 11), v("Grande autonomie, 49 kWh", 49, 11)], note: `${ELEVEN_NOTE} Pour cette citadine, une borne 7,4 kW suffit déjà pour une charge complète en une nuit.` },
  "borne-recharge-kia-ev3": { name: "Kia EV3", versions: [v("Batterie 58 kWh", 58, 11), v("Grande autonomie, 81 kWh", 81, 11)], note: ELEVEN_NOTE },
  "borne-recharge-kia-ev4": { name: "Kia EV4", versions: [v("Batterie 58 kWh", 58, 11), v("Grande autonomie, 81 kWh", 81, 11)], note: ELEVEN_NOTE },
  "borne-recharge-kia-ev6": { name: "Kia EV6", versions: [v("Batterie 58 kWh", 58, 11), v("Batterie 77 kWh", 77, 11)], note: ELEVEN_NOTE },
  "borne-recharge-kia-e-niro": { name: "Kia e-Niro", versions: [v("Batterie 64 kWh, monophasé", 64, 7.2), v("Batterie 64 kWh, chargeur triphasé", 64, 11)], note: "Selon l'année et l'équipement, le e-Niro charge à 7,2 kW en monophasé ou à 11 kW en triphasé. Vérifiez la fiche technique de votre exemplaire." },
  "borne-recharge-tesla-model-y": { name: "Tesla Model Y", versions: [v("Propulsion, environ 60 kWh", 60, 11), v("Grande autonomie, environ 75 kWh", 75, 11)], note: `${ELEVEN_NOTE} Aucune borne de marque Tesla n'est nécessaire : la prise est une Type 2. Tesla ne publie pas la capacité exacte de ses batteries.` },
  "borne-recharge-tesla-model-3": { name: "Tesla Model 3", versions: [v("Propulsion, environ 60 kWh", 60, 11), v("Grande autonomie, environ 75 kWh", 75, 11)], note: `${ELEVEN_NOTE} Aucune borne de marque Tesla n'est nécessaire : la prise est une Type 2. Tesla ne publie pas la capacité exacte de ses batteries.` },
};

const LOSSES = 0.9; // environ 10 % de pertes entre la borne et la batterie
const kw = (n: number) => `${String(n).replace(".", ",")} kW`;
const kwh = (n: number) => `${String(n).replace(".", ",")} kWh`;

/** Durée arrondie à la demi-heure, pour ne pas laisser croire à une précision irréaliste. */
export function chargeTime(energy: number, power: number): string {
  const halfHours = Math.max(1, Math.round((energy / (power * LOSSES)) * 2));
  const hours = Math.floor(halfHours / 2);
  return `${hours > 0 ? `${hours} h` : ""}${halfHours % 2 ? (hours > 0 ? " 30" : "30 min") : ""}`;
}

const MASCULINE = /Scenic|Kangoo|Enyaq|e-NV200/;

/** « une Renault Zoe », « la Renault Zoe », « de la Renault Zoe »… */
function withArticle(name: string) {
  const masculine = MASCULINE.test(name);
  const elided = /^[AO]/.test(name);
  const the = elided ? `l'${name}` : `${masculine ? "le" : "la"} ${name}`;
  return { a: `${masculine ? "un" : "une"} ${name}`, the, of: masculine && !elided ? `du ${name}` : `de ${the}` };
}

function build({ name, versions, note }: Vehicle): GuideContent {
  const { a, the, of } = withArticle(name);
  const maxAc = Math.max(...versions.map((x) => x.ac));
  const threePhase = maxAc >= 11;
  const smallest = versions[0];
  const biggest = versions.reduce((a, b) => (b.kwh > a.kwh ? b : a));
  const night = chargeTime(biggest.kwh, Math.min(7.4, biggest.ac));
  const costs = [...new Set(versions.map((x) => x.kwh))].map(
    (c) => `Batterie de ${kwh(c)} : environ ${Math.round((c / LOSSES) * 0.2)} € pour une charge complète.`,
  );

  return {
    title: `Quelle borne de recharge pour ${a} ?`,
    metaTitle: `Borne de recharge ${name} : puissance, temps, prix`,
    metaDescription: `Quelle borne choisir pour ${a} ? Puissance acceptée (${kw(maxAc)} maximum), temps de charge à 7,4${threePhase ? `, 11${maxAc >= 22 ? " et 22" : ""}` : ""} kW et prix avec pose.`,
    excerpt: threePhase
      ? `Pour ${a}, une borne 7,4 kW suffit le plus souvent : comptez ${night} pour une charge complète. Une borne triphasée n'est utile que si votre voiture et votre logement l'acceptent.`
      : `Pour ${a}, choisissez une borne 7,4 kW : la voiture n'accepte pas plus de ${kw(maxAc)}. Comptez ${night} pour une charge complète.`,
    updatedAt: UPDATED_AT,
    sections: [
      { heading: `Quelle puissance accepte ${the} ?`, paragraphs: [note] },
      {
        heading: `Temps de charge ${of} à la maison`,
        table: {
          head: ["Version", "Puissance maximale", "Prise renforcée 3,7 kW", "Borne 7,4 kW", ...(threePhase ? [maxAc >= 22 ? "Borne 22 kW triphasée" : "Borne triphasée 11 ou 22 kW"] : [])],
          rows: versions.map((x) => [
            x.label,
            kw(x.ac),
            chargeTime(x.kwh, 3.7),
            chargeTime(x.kwh, Math.min(7.4, x.ac)),
            ...(threePhase ? [chargeTime(x.kwh, x.ac)] : []),
          ]),
        },
        paragraphs: [
          `Durées estimées pour une charge de 0 à 100 %, avec environ 10 % de pertes. Au quotidien, vous rechargez rarement une batterie vide : passer de 20 à 80 % prend environ ${chargeTime(smallest.kwh * 0.6, Math.min(7.4, smallest.ac))} sur une borne 7,4 kW avec la version ${smallest.label}.`,
        ],
      },
      {
        heading: "Quelle borne choisir ?",
        list: threePhase
          ? [
              "Votre compteur est en monophasé, comme dans la plupart des maisons : prenez une borne 7,4 kW.",
              "Votre compteur est déjà en triphasé et votre version accepte 11 kW ou plus : une borne triphasée réduit le temps de charge.",
              "Vous hésitez à passer au triphasé : ne le faites que si vous roulez beaucoup ou si vous rechargez en journée. Pour une recharge de nuit, le gain est rarement utile.",
            ]
          : [
              "Une borne 7,4 kW monophasée correspond au maximum accepté par la voiture.",
              "Une borne 22 kW ne chargera pas ce modèle plus vite. Elle ne se justifie que pour une future voiture ou un usage partagé, si vous avez le triphasé.",
              "Une prise renforcée peut dépanner pour de petits trajets, mais la charge est environ deux fois plus longue.",
            ],
        paragraphs: ["Dans tous les cas, la borne doit avoir une prise ou un câble Type 2. Une borne connectée permet aussi de programmer la charge pendant les heures creuses."],
      },
      {
        heading: "Quel compteur et quel abonnement faut-il ?",
        paragraphs: [
          "Une borne 7,4 kW utilise 32 ampères. Un abonnement de 9 kVA est souvent nécessaire, sauf si la borne réduit seule sa puissance quand le reste de la maison consomme. Cette fonction s'appelle la gestion dynamique de charge et évite de faire disjoncter le compteur.",
        ],
      },
      {
        heading: "Combien coûtent la pose et la recharge ?",
        paragraphs: [
          "À titre indicatif, comptez 1 200 à 2 000 € pour une borne 7,4 kW posée, et 1 800 à 3 000 € en triphasé. La distance au tableau électrique et les travaux font varier le prix.",
          "Pour l'électricité, voici un exemple avec un tarif de 0,20 € par kWh :",
        ],
        list: costs,
      },
    ],
    faq: [
      {
        question: `Peut-on recharger ${a} sur une prise classique ?`,
        answer: "Oui, en dépannage, avec le câble prévu par le constructeur. La charge est très lente et la prise n'est pas conçue pour un usage intensif chaque nuit. Une prise renforcée ou une borne est préférable.",
      },
      {
        question: `Une borne 22 kW recharge-t-elle ${the} plus vite ?`,
        answer: maxAc >= 22 ? "Seulement si votre version dispose du chargeur 22 kW et si votre installation est en triphasé. Sinon, la voiture limite elle-même la puissance." : `Non, pas au-delà de ${kw(maxAc)} : c'est le chargeur de la voiture qui fixe la limite, pas la borne.`,
      },
      {
        question: "Faut-il un électricien qualifié IRVE ?",
        answer: "Oui, dès que la puissance dépasse 3,7 kW. C'est aussi une condition pour bénéficier de certaines aides.",
      },
    ],
  };
}

export const VEHICLE_GUIDES: Record<string, GuideContent> = Object.fromEntries(
  Object.entries(VEHICLES).map(([slug, vehicle]) => [slug, build(vehicle)]),
);
