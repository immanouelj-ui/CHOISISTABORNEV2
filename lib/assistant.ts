import { shippingDelay } from "@/lib/highlight";
import Anthropic from "@anthropic-ai/sdk";
import { BUSINESS_GUIDES } from "@/lib/business-guides";
import type { ChatMessage } from "@/lib/assistant-config";
import { COMPANY, QUALIFICATION, companyAddress, phoneHref } from "@/lib/company";
import { prisma } from "@/lib/prisma";
import { FREE_SHIPPING_FROM, SHIPPING_FEES, WITHDRAWAL_DAYS } from "@/lib/shipping";
import { availableStock, stockLabel } from "@/lib/stock";
import { formatPrice, isCharger } from "@/lib/types";

/**
 * Assistant de la boutique.
 *
 * Sans ANTHROPIC_API_KEY, il répond avec les réponses rédigées ci-dessous et le
 * catalogue. Avec la clé, Claude rédige la réponse à partir des mêmes
 * informations ; en cas de panne, on revient aux réponses rédigées.
 *
 * Règle : aucune information qui ne soit pas déjà vraie ailleurs sur le site.
 * Les prix, stocks et frais viennent toujours de leur source unique.
 */
const MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-6";

export const isAiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

const CONTACT = [
  COMPANY.phone && `au [${COMPANY.phone}](${phoneHref()})${COMPANY.hours ? ` (${COMPANY.hours})` : ""}`,
  "par la [page contact](/contact)",
]
  .filter(Boolean)
  .join(" ou ");

/** Marques diacritiques retirées et ponctuation remplacée par des espaces. */
const normalize = (text: string) =>
  ` ${text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;

async function getCatalog() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { brand: true, specifications: { orderBy: { order: "asc" } } },
    orderBy: [{ priceTTC: "asc" }, { id: "asc" }],
  });
  return products.map((p) => ({
    ...p,
    stock: availableStock(p),
    // La conformité 2027 se lit sur la fiche : l'assistant ne l'affirme pas lui-même.
    specifications: p.specifications.filter((s) => s.group !== "Norme"),
  }));
}
type CatalogProduct = Awaited<ReturnType<typeof getCatalog>>[number];

/** Réponses rédigées. `match` porte sur la question normalisée ; la première règle qui convient gagne. */
const TOPICS: { title: string; match: RegExp; answer: string }[] = [
  {
    title: "Danger électrique",
    match: / (brul\w*|chauffe\w*|surchauffe\w*|etincelle\w*|fumee|fume|feu|odeur|electrocut\w*|jus) /,
    answer: `Par sécurité, arrêtez la recharge, coupez l'alimentation de la borne au tableau si vous pouvez le faire sans danger, et appelez un électricien. En cas de feu, appelez le 18 ou le 112. Vous pouvez ensuite nous joindre ${CONTACT}.`,
  },
  {
    title: "Borne qui disjoncte",
    match: / disjoncte(r|nt)? /,
    answer: `Arrêtez la recharge et ne réarmez pas plusieurs fois de suite. [Notre guide](/guides/borne-recharge-disjoncte) explique les causes possibles. Si cela se reproduit, faites vérifier l'installation par un électricien qualifié IRVE.`,
  },
  {
    title: "Recharge solaire",
    match: / (solaires?|photovoltaique\w*|onduleurs?|autoconsommation) /,
    answer: "Nos bornes V2C et Wallbox peuvent suivre votre production solaire. La [V2C Trydan](/produits/v2c-trydan-7-4kw-gestion-dynamique-solaire) charge avec le surplus de vos panneaux. Les Wallbox [Pulsar Max](/produits/wallbox-pulsar-max-22kw-coul-noir) et [Pulsar Pro](/produits/wallbox-pulsar-pro-22kw-prise-t2s) le font avec un compteur d'énergie Wallbox, non inclus. Vérifiez avec nous la compatibilité de votre onduleur avant d'acheter.",
  },
  {
    title: "Norme 2027 (ISO 15118-20)",
    match: / (15118|norme|2027) /,
    answer: "Chaque fiche de borne a une ligne « Conforme à la norme 2027 (ISO 15118-20) ». Ouvrez la fiche du modèle qui vous intéresse depuis [la boutique](/produits).",
  },
  {
    title: "Retour et rétractation",
    match: / (retour\w*|retourner|renvoy\w*|renvoi|retract\w*|rembours\w*|echang\w*|annul\w*) /,
    answer: `Vous avez ${WITHDRAWAL_DAYS} jours après la réception pour changer d'avis, sans donner de motif. Faites-le en ligne avec le bouton [Renoncer au contrat ici](/retractation), puis renvoyez le produit sous 14 jours. Les frais de retour sont à votre charge. Une borne installée ou abîmée peut réduire le remboursement. Produit abîmé, en panne ou erroné : [signalez-le ici](/retours). Le détail est dans [nos conditions de vente](/cgv).`,
  },
  {
    title: "Garantie et panne",
    match: / (garanti\w*|sav|pannes?|defaut\w*|defectueu\w*|casse\w*|marche pas|fonctionne pas) /,
    answer: `Tous nos produits ont la garantie légale de conformité de deux ans à partir de la livraison. Une garantie du fabricant peut s'y ajouter : elle figure alors sur la fiche du produit. En cas de problème, [signalez-le ici](/retours) ou contactez-nous ${CONTACT}, avec votre numéro de commande. En cas de danger, coupez l'alimentation de la borne et appelez un électricien.`,
  },
  {
    title: "Suivi d'une commande",
    match: / (ma commande|mon colis|ma livraison|suivi|suivre|numero de commande|pas recu|facture) /,
    answer: `Je n'ai pas accès aux commandes. À l'expédition, vous recevez un e-mail avec le numéro de suivi Chronopost. Si vous étiez connecté en commandant, il est aussi dans [votre compte](/compte), avec votre facture. La facture est également jointe à l'e-mail de confirmation. Une question ? Contactez-nous ${CONTACT}, avec votre numéro de commande : il figure dans votre e-mail de confirmation.`,
  },
  {
    title: "Livraison",
    match: / (livr\w*|expedi\w*|frais de port|envoi\w*|transporteur\w*|delai\w*) /,
    answer: `La livraison Chronopost en France coûte ${formatPrice(SHIPPING_FEES.home)} par commande à domicile et ${formatPrice(SHIPPING_FEES.pickup)} en point relais. Elle est offerte à partir de ${formatPrice(FREE_SHIPPING_FROM)} d'achats. Le délai d'expédition estimé est indiqué sur chaque fiche produit.`,
  },
  {
    title: "Aides et TVA",
    match: / (aide|aides|prime|primes|advenir|subvention\w*|credit d impot|impot\w*|tva) /,
    answer: "Le crédit d'impôt pour les bornes s'est arrêté le 31 décembre 2025. La TVA à 5,5 % peut s'appliquer quand un professionnel fournit et pose la borne, sous conditions. Une borne achetée seule reste à 20 %. Tout est expliqué dans [notre guide des aides](/guides/aides-et-primes-borne-de-recharge).",
  },
  {
    title: "Câble de recharge",
    match: /^(?!.* (bloqu\w*|coince\w*|linky|tic) ).* cables? /,
    answer: "Nos bornes à prise T2S sont livrées sans câble : il vous faut un câble Type 2, celui de la voiture ou un câble acheté à part. Un câble triphasé 32 A convient aussi à une borne monophasée. La V2C Trydan existe en version avec câble de 5 m fixé à la borne. [Notre guide](/guides/cable-de-recharge-type-2) vous aide à choisir.",
  },
  {
    title: "Linky, charge dynamique et heures creuses",
    match: / (linky|tic|delestage|heures creuses|charge dynamique) /,
    answer: "Un module Linky permet à la borne d'adapter sa puissance à la consommation du logement. Il est intégré aux bornes Legrand et Schneider. La Hager Witty One se choisit avec ou sans sa carte Linky (TIC). Les bornes Wallbox et V2C n'en ont pas, et nous ne vendons pas de module Linky séparé. Les bornes Teltonika EVC3 n'utilisent pas Linky : elles mesurent la consommation avec un [tore de délestage](/produits/tore-delestage-teltonika-evc3), en option.",
  },
  {
    title: "Protections électriques",
    match: / (protection\w*|disjoncteur\w*|differentiel\w*|parafoudre|tableau) /,
    answer: "Nos bornes sont vendues sans les protections du tableau électrique. Elles sont à prévoir séparément, avec l'électricien qui pose la borne.",
  },
  {
    title: "Prix d'une installation",
    match: /^(?=.* (prix|cout\w*|coute\w*|tarif\w*|combien) ).* (install\w*|pose|posee|poser) /,
    answer: `${BUSINESS_GUIDES["prix-installation-borne-de-recharge"].excerpt} C'est un prix indicatif : [demandez votre devis gratuit](/installation#devis) ou lisez [notre guide des prix](/guides/prix-installation-borne-de-recharge).`,
  },
  {
    title: "Installation",
    match: / (install\w*|pose|poser|posee|electricien\w*|irve|devis|branche\w*|raccord\w*) /,
    answer: `L'installation n'est pas comprise dans le prix de la borne. Notre équipe étudie votre projet partout en France : le devis est gratuit et sans engagement. Une borne de plus de 3,7 kW doit être posée par un professionnel qualifié IRVE. [Demandez votre devis](/installation#devis).`,
  },
  {
    title: "Paiement",
    match: / (paiement\w*|payer|paye|carte|cb|stripe|plusieurs fois|virement|cheque) /,
    answer: "Le paiement se fait en ligne, par Stripe. Vos données bancaires ne sont pas enregistrées par CHOISISTABORNE. Les moyens de paiement disponibles s'affichent au moment de payer.",
  },
  {
    title: "Contact",
    match: / (parler|contact\w*|telephon\w*|appel\w*|conseiller\w*|humain|joindre|horaire\w*|adresse|mail|email) /,
    answer: `Vous pouvez nous joindre ${CONTACT}${COMPANY.email ? `, ou écrire à [${COMPANY.email}](mailto:${COMPANY.email})` : ""}.`,
  },
  {
    title: "Choisir sa borne et sa puissance",
    match: / (choisir|quelle borne|conseil\w*|puissance|monophase\w*|triphase\w*|22 kw|11 kw|7 kw|7 4|compar\w*|meilleure?|voiture|vehicule) /,
    answer: "En monophasé, l'installation de la plupart des maisons, 7,4 kW suffisent à la majorité des usages. Une puissance de 11 ou 22 kW demande un compteur triphasé et une voiture qui l'accepte. [Notre simulateur](/simulateur) vous propose un modèle en 5 questions.",
  },
];

const NO_ANSWER = `Je n'ai pas la réponse à cette question. Notre équipe peut vous aider ${CONTACT}.`;

/** Un article sans puissance n'est pas une borne, même mal rangé dans le catalogue. */
const isRealCharger = (p: CatalogProduct) => isCharger(p) && Boolean(p.powerKw);

const productLine = (p: CatalogProduct) =>
  `[${p.name}](/produits/${p.slug}) : ${formatPrice(p.priceTTC)} TTC, ${stockLabel(p.stock).toLowerCase()}`;

/** Réponse sans intelligence artificielle : produit cité, sujet reconnu, ou renvoi vers l'équipe. */
function guidedAnswer(question: string, catalog: CatalogProduct[]) {
  const q = normalize(question);
  const has = (word: string) => q.includes(normalize(word));
  const topic = TOPICS.find((t) => t.match.test(q));

  let products = catalog.filter((p) => has(p.brand.name.split(" ")[0]));
  const named = catalog.filter((p) => normalize(p.name).split(" ").some((w) => w.length > 5 && has(w) && !GENERIC.has(w)));
  if (products.length === 0) products = named;
  // Sans parler d'accessoire, une marque désigne ses bornes.
  if (!/ (linky|module\w*|passerelle|accessoire\w*) /.test(q) && products.some(isRealCharger)) products = products.filter(isRealCharger);

  if (products.length > 0 && products.length <= 4) {
    const list = products.map(productLine).join("\n\n");
    return topic ? `${topic.answer}\n\n${list}` : `${list}\n\nOuvrez la fiche pour voir toutes les caractéristiques.`;
  }
  if (topic) return topic.answer;
  if (/ (prix|tarif\w*|cout\w*|coute\w*|cher\w*|borne\w*|stock|disponible\w*|modele\w*|catalogue) /.test(q)) {
    const inStock = catalog.filter((p) => isRealCharger(p) && p.stock > 0);
    if (inStock.length > 0) return `Voici nos bornes en stock :\n\n${inStock.map(productLine).join("\n\n")}`;
  }
  if (/ merci /.test(q)) return "Avec plaisir ! Avez-vous une autre question ?";
  if (/^ (bonjour|bonsoir|salut|hello)\b/.test(q)) return "Bonjour ! Posez-moi votre question sur nos bornes, la livraison, l'installation ou les retours.";
  return NO_ANSWER;
}
/** Mots trop courants dans les noms de produits pour désigner un modèle. */
const GENERIC = new Set(["charge", "module", "monophase", "triphase", "dynamique", "gestion", "solaire", "delestage", "optimisation"]);

function systemPrompt(catalog: CatalogProduct[]) {
  const products = catalog
    .map((p) =>
      [
        `### ${p.name}`,
        `Lien : /produits/${p.slug} | Prix : ${formatPrice(p.priceTTC)} TTC | ${stockLabel(p.stock)}${p.stock > 0 ? ` | ${shippingDelay(p.leadTimeDays)}` : ""}`,
        p.shortDescription,
        p.description.replace(/\s+/g, " "),
        ...p.specifications.map((s) => `- ${s.name} : ${s.value}`),
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");
  const guides = Object.entries(BUSINESS_GUIDES)
    .map(([slug, g]) => `### ${g.title} (/guides/${slug})\n${g.excerpt}\n${g.faq.map((f) => `- ${f.question} ${f.answer}`).join("\n")}`)
    .join("\n\n");

  return `Tu es l'assistant automatique de CHOISISTABORNE, une boutique française en ligne de bornes de recharge pour voiture électrique, située ${companyAddress()}. Parle au nom de CHOISISTABORNE. Si on te demande qui est le vendeur, c'est la société ${COMPANY.legalName} : renvoie vers [les mentions légales](/mentions-legales). Tu réponds aux visiteurs de la boutique dans une petite fenêtre de discussion.

# Façon de répondre
- Réponds en français simple, en vouvoyant, en 80 mots au maximum. Si le visiteur écrit dans une autre langue, réponds dans la sienne.
- Commence par la réponse. S'il te manque une information pour conseiller une borne (compteur monophasé ou triphasé, voiture), pose une seule question.
- Écris du texte simple, sans titre ni gras. Pour citer une page, écris un lien sous la forme [texte](/chemin), avec uniquement les chemins présents ci-dessous.

# Exactitude
- Appuie-toi uniquement sur les informations ci-dessous. Si la réponse n'y est pas, dis-le et propose de nous contacter ${CONTACT}.
- N'invente ni prix, ni délai, ni caractéristique, ni avis client, ni promotion, ni conformité à une norme. Ne promets ni remise, ni geste commercial, ni date.
- Tu n'as pas accès aux commandes ni aux comptes. Ne demande pas de données personnelles ou bancaires.
- Ne donne pas de consigne de câblage : le raccordement revient à un professionnel qualifié IRVE. En cas d'odeur de brûlé, d'étincelle ou d'échauffement, dis de couper l'alimentation et d'appeler un électricien.
- Si le sujet n'a pas de rapport avec la boutique ou la recharge électrique, dis-le poliment et reviens à la boutique.

# Informations de la boutique
${TOPICS.map((t) => `## ${t.title}\n${t.answer}`).join("\n\n")}

Qualification de la société ${COMPANY.legalName}, à ne citer que si on te la demande : ${QUALIFICATION.label}.

# Catalogue actuel
${products}

# Guides
${guides}`;
}

async function aiAnswer(messages: ChatMessage[], catalog: CatalogProduct[]) {
  const client = new Anthropic({ timeout: 25_000, maxRetries: 0 });
  // Haiku n'a pas de modèle de secours côté serveur.
  const fallback = MODEL.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 2000,
    output_config: { effort: "low" },
    system: [{ type: "text", text: systemPrompt(catalog), cache_control: { type: "ephemeral" } }],
    messages,
    ...fallback,
  });
  if (response.stop_reason !== "end_turn") return null;
  return response.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim() || null;
}

export async function answer(messages: ChatMessage[]) {
  const catalog = await getCatalog();
  if (isAiEnabled()) {
    try {
      const reply = await aiAnswer(messages, catalog);
      if (reply) return reply;
    } catch (error) {
      // Le type et le statut suffisent : ne pas journaliser la conversation.
      console.error("ASSISTANT_AI_ERROR", error instanceof Anthropic.APIError ? `${error.name} ${error.status ?? ""}` : (error as Error).name);
    }
  }
  return guidedAnswer(messages[messages.length - 1].content, catalog);
}
