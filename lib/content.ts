import { prisma } from "@/lib/prisma";
import { GUIDE_CONTENT } from "@/lib/guide-content";
import { VEHICLE_GUIDES } from "@/lib/vehicle-guides";

/** Titre et extrait à jour partout où un guide est cité (accueil, liste, pages villes). */
function withRichContent<T extends { slug: string; title: string; excerpt: string }>(post: T): T {
  const rich = GUIDE_CONTENT[post.slug];
  return rich ? { ...post, title: rich.title, excerpt: rich.excerpt } : post;
}

export async function getAllDepartments() {
  return prisma.department.findMany({
    include: { cities: { include: { localPage: true }, orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
}

export async function getDepartmentBySlug(slug: string) {
  return prisma.department.findUnique({
    where: { slug },
    include: { cities: { include: { localPage: true }, orderBy: { name: "asc" } } },
  });
}

export async function getLocalPage(departmentSlug: string, citySlug: string) {
  const city = await prisma.city.findFirst({
    where: { slug: citySlug, department: { slug: departmentSlug } },
    include: { department: true, localPage: true },
  });
  if (!city || !city.localPage || !city.localPage.isPublished) return null;

  const siblingCities = await prisma.city.findMany({
    where: { departmentId: city.departmentId, id: { not: city.id }, localPage: { isPublished: true } },
    orderBy: { name: "asc" },
    take: 6,
  });

  return { city, localPage: city.localPage, siblingCities };
}

export async function getPublishedBlogPosts() {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  });
  return posts.map(withRichContent);
}

/** Guides qui répondent aux questions d'une personne cherchant un installateur. */
const LOCAL_GUIDES = [
  "prix-installation-borne-de-recharge",
  "aides-et-primes-borne-de-recharge",
  "installation-borne-copropriete",
  "borne-de-recharge-maison-individuelle",
  "borne-de-recharge-entreprise",
];

export const getGuidesForLocalPages = () => getPostsBySlugs(LOCAL_GUIDES);

/** Guides proches du sujet : même marque de voiture, même panne ou même décision d'achat. */
const TOPICS: { match: RegExp; slugs: string[] }[] = [
  {
    match: /voyant|disjoncte|panne|bloque|interrompue|lente|ne-charge-pas/,
    slugs: ["voyant-rouge-borne-recharge", "borne-recharge-disjoncte", "borne-de-recharge-ne-charge-pas", "recharge-anormalement-lente", "cable-recharge-bloque", "charge-interrompue-nuit"],
  },
  {
    match: /entreprise|collaborateur|flotte|parking|supervision|ocpp|partage|bureaux|hotel|restaurant|promoteur/,
    slugs: ["borne-de-recharge-entreprise", "borne-recharge-domicile-collaborateur", "borne-de-recharge-flotte-entreprise", "partage-de-puissance-bornes-recharge", "supervision-borne-recharge", "borne-recharge-parking-exterieur"],
  },
  {
    match: /copropriete|immeuble|appartement|locataire|hlm|igh|loi-lom/,
    slugs: ["installation-borne-copropriete", "loi-lom-copropriete", "borne-recharge-locataire", "aides-et-primes-borne-de-recharge", "assemblee-generale-copropriete-borne-recharge"],
  },
];
const BUYING_GUIDES = [
  "quelle-puissance-pour-une-borne-a-domicile",
  "prix-installation-borne-de-recharge",
  "aides-et-primes-borne-de-recharge",
  "borne-de-recharge-22-kw",
  "quelle-borne-de-recharge-choisir",
];

export async function getRelatedGuides(slug: string, count = 6) {
  const brand = VEHICLE_GUIDES[slug] ? slug.match(/^borne-recharge-[a-z]+/)?.[0] : undefined;
  const sameBrand = brand ? Object.keys(VEHICLE_GUIDES).filter((s) => s.startsWith(`${brand}-`)).slice(0, 4) : [];
  const topic = TOPICS.find((t) => t.match.test(slug))?.slugs ?? [];
  const wanted = [...new Set([...sameBrand, ...topic, ...BUYING_GUIDES])].filter((s) => s !== slug);
  return (await getPostsBySlugs(wanted)).slice(0, count);
}

/** Villes où la demande existe déjà dans Google : les liens internes s'y concentrent. */
const PRIORITY_CITIES = ["asnieres-sur-seine", "nantes", "strasbourg", "bordeaux", "paris", "sarcelles"];

export async function getPriorityCities() {
  const cities = await prisma.city.findMany({
    where: { slug: { in: PRIORITY_CITIES }, localPage: { isPublished: true } },
    include: { department: true },
  });
  return cities.sort((a, b) => PRIORITY_CITIES.indexOf(a.slug) - PRIORITY_CITIES.indexOf(b.slug));
}

const NETWORK_CLAIM = /notre réseau|installateurs partenaires|nos installateurs/i;

/**
 * Les textes en base parlent d'un « réseau d'installateurs partenaires » qui
 * n'existe pas : la pose est assurée par la société de la boutique. On retire ces phrases à l'affichage.
 */
export function withoutNetworkClaims(text: string) {
  return text
    .replace(/couvertes? par notre réseau d'installateurs/gi, "où nous étudions vos projets")
    .split("\n\n")
    .map((p) => p.split(/(?<=[.!?])\s+/).filter((sentence) => !NETWORK_CLAIM.test(sentence)).join(" "))
    .filter(Boolean)
    .join("\n\n");
}

const isNetworkFaq = (item: { answer: string }) => NETWORK_CLAIM.test(item.answer);

export async function getBlogPostBySlug(slug: string) {
  return prisma.blogPost.findUnique({ where: { slug } });
}

export async function getFaqItems(category?: string) {
  const items = await prisma.faqItem.findMany({
    where: category ? { category } : undefined,
    orderBy: { order: "asc" },
  });
  return items.map((item) =>
    isNetworkFaq(item)
      ? { ...item, answer: "Une borne de plus de 3,7 kW doit être posée par un professionnel qualifié IRVE. Le nom de l'entreprise qui réalise la pose figure sur votre devis : vous pouvez vérifier sa qualification dans l'annuaire Qualit'EnR." }
      : item,
  );
}

export async function getPostsBySlugs(slugs: string[]) {
  if (slugs.length === 0) return [];
  const posts = await prisma.blogPost.findMany({
    where: { slug: { in: slugs }, isPublished: true },
  });
  // Conserve l'ordre demandé.
  return slugs
    .map((s) => posts.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map(withRichContent);
}
