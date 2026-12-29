import { prisma } from "@/lib/prisma";
import { GUIDE_CONTENT } from "@/lib/guide-content";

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

function hashString(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Sélectionne un sous-ensemble déterministe de guides pertinents pour une ville
 * donnée, afin de varier le maillage interne d'une page locale à l'autre
 * plutôt que d'afficher toujours les 3 mêmes guides partout.
 */
export async function getGuidesForCity(citySlug: string, count = 3) {
  const posts = await getPublishedBlogPosts();
  if (posts.length <= count) return posts;
  const offset = hashString(citySlug) % posts.length;
  const rotated = [...posts.slice(offset), ...posts.slice(0, offset)];
  return rotated.slice(0, count);
}

/**
 * Sélectionne un sous-ensemble déterministe de villes (avec leur département)
 * pour le maillage interne depuis un guide vers les pages locales.
 */
export async function getCitiesForGuide(guideSlug: string, count = 4) {
  const cities = await prisma.city.findMany({
    where: { localPage: { isPublished: true } },
    include: { department: true },
    orderBy: { name: "asc" },
  });
  if (cities.length <= count) return cities;
  const offset = hashString(guideSlug) % cities.length;
  const rotated = [...cities.slice(offset), ...cities.slice(0, offset)];
  return rotated.slice(0, count);
}

export async function getBlogPostBySlug(slug: string) {
  return prisma.blogPost.findUnique({ where: { slug } });
}

export async function getFaqItems(category?: string) {
  return prisma.faqItem.findMany({
    where: category ? { category } : undefined,
    orderBy: { order: "asc" },
  });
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
