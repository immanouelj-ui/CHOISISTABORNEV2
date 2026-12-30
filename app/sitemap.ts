import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { getCategoriesWithCounts, getProductsWithSpecs } from "@/lib/products";
import { MIN_PRODUCTS, SELECTIONS, productsOf, selectionHref } from "@/lib/selections";
import { getAllDepartments, getPublishedBlogPosts } from "@/lib/content";

import { GUIDE_CONTENT } from "@/lib/guide-content";
import { SITE_URL } from "@/lib/site";

// Le sitemap lit Prisma/Supabase : il doit être généré à la demande,
// pas pendant le build Vercel.
export const dynamic = "force-dynamic";

// Un crawler (Googlebot) peut passer à tout moment ; les requêtes sont mises
// en cache 1h via unstable_cache pour ne pas dépendre de la base de données
// à chaque passage, et chacune est isolée (Promise.allSettled) pour qu'un
// aléa transitoire sur l'une n'empêche pas de servir les autres URLs
// (Google avait signalé "Impossible de récupérer le sitemap").
const getCachedProducts = unstable_cache(getProductsWithSpecs, ["sitemap-products-specs"], { revalidate: 3600 });
const getCachedCategories = unstable_cache(getCategoriesWithCounts, ["sitemap-categories"], { revalidate: 3600 });
const getCachedDepartments = unstable_cache(getAllDepartments, ["sitemap-departments"], { revalidate: 3600 });
const getCachedPosts = unstable_cache(getPublishedBlogPosts, ["sitemap-posts"], { revalidate: 3600 });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productsResult, categoriesResult, departmentsResult, postsResult] = await Promise.allSettled([
    // Lecture directe : le cache donnait à Google des produits supprimés et oubliait les nouveaux.
    // Il ne sert plus que de secours si la base ne répond pas.
    getProductsWithSpecs().catch(() => getCachedProducts()),
    getCategoriesWithCounts().catch(() => getCachedCategories()),
    getCachedDepartments(),
    getCachedPosts(),
  ]);

  const products = productsResult.status === "fulfilled" ? productsResult.value : [];
  const categories = categoriesResult.status === "fulfilled" ? categoriesResult.value : [];
  const departments = departmentsResult.status === "fulfilled" ? departmentsResult.value : [];
  const posts = postsResult.status === "fulfilled" ? postsResult.value : [];

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/produits`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/simulateur`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/installation`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/installation-borne-recharge`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/guides`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/a-propos`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/retours`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/produits/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Une catégorie vide est en noindex : elle ne doit pas figurer dans le sitemap.
  const categoryRoutes: MetadataRoute.Sitemap = categories
    .filter((c) => c.count > 0)
    .map((c) => ({
      url: `${SITE_URL}/boutique/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  const selectionRoutes: MetadataRoute.Sitemap = SELECTIONS.map((s) => ({ s, items: productsOf(s, products) }))
    .filter(({ items }) => items.length >= MIN_PRODUCTS)
    .map(({ s, items }) => ({
      url: `${SITE_URL}${selectionHref(s)}`,
      lastModified: new Date(Math.max(...items.map((p) => Date.parse(p.updatedAt)))),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  const departmentRoutes: MetadataRoute.Sitemap = departments.map((d) => ({
    url: `${SITE_URL}/installation-borne-recharge/${d.slug}`,
    lastModified: d.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const cityRoutes: MetadataRoute.Sitemap = departments.flatMap((d) =>
    d.cities
      .filter((c) => c.localPage?.isPublished)
      .map((c) => ({
        url: `${SITE_URL}/installation-borne-recharge/${d.slug}/${c.slug}`,
        lastModified: c.localPage?.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
  );

  const guideRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/guides/${post.slug}`,
    lastModified: GUIDE_CONTENT[post.slug]?.updatedAt ?? post.updatedAt,
    changeFrequency: "monthly",
    priority: GUIDE_CONTENT[post.slug] ? 0.8 : 0.5,
  }));

  return [...staticRoutes, ...categoryRoutes, ...selectionRoutes, ...productRoutes, ...departmentRoutes, ...cityRoutes, ...guideRoutes];
}
