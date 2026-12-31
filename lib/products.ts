import { prisma } from "@/lib/prisma";
import { OPTION_GROUP, facadeColors } from "@/lib/options";
import { highlightedFirst } from "@/lib/highlight";
import { availableStock } from "@/lib/stock";
import { variantGroup, type VariantChoice } from "@/lib/variants";
import { CABLE_CATEGORY, cableOptions, isCable, needsCable, powerWithCable, type CableOption } from "@/lib/cables";
import type { ProductDTO } from "@/lib/types";

const include = {
  brand: true,
  category: true,
  images: {
    orderBy: { order: "asc" as const },
  },
  specifications: { where: { group: OPTION_GROUP } },
} as const;

type PrismaProduct = Awaited<ReturnType<typeof prisma.product.findMany>>[number] & {
  brand: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
  images: Array<{
    id: string;
    url: string;
    alt: string | null;
    isPrimary: boolean;
    kind: string;
    order: number;
  }>;
  specifications: Array<{ group: string; name: string; value: string }>;
};

function toProductDTO(product: PrismaProduct): ProductDTO {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    tagline: product.shortDescription ?? null,
    description: product.description.replace(/\*\*/g, ""),
    price: product.priceTTC,
    compareAtPrice: product.compareAtPrice ?? null,
    powerKw: product.powerKw ?? null,
    productType: product.productType,
    sku: product.sku,
    reference: product.reference,
    updatedAt: product.updatedAt.toISOString(),
    inStock: availableStock(product) > 0,
    phase: product.phaseType === "MONO" ? "monophase" : product.phaseType === "MONO_TRI" ? "mono_tri" : "triphase",
    connectivity: product.has4G
      ? "wifi_4g"
      : product.hasWifi
        ? "wifi"
        : "none",
    installation: "les_deux",
    // « Meilleure vente » serait trompeur sans ventes réelles pour le prouver.
    badge: product.isBestSeller
      ? "Notre sélection"
      : product.isFeatured
        ? "Nouveau"
        : null,
    featured: product.isFeatured,
    stock: availableStock(product),
    leadTimeDays: product.leadTimeDays,
    connectorType: product.connectorType,
    cableLengthMeters: product.cableLengthMeters ?? null,
    colors: facadeColors(product.specifications),
    brand: {
      id: product.brand.id,
      name: product.brand.name,
      slug: product.brand.slug,
    },
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
    },
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt ?? product.name,
      kind: image.kind,
      position: image.order,
    })),
  };
}

export async function getAllProducts(): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include,
    orderBy: { createdAt: "asc" },
  });
  return products.map((product) => toProductDTO(product as PrismaProduct));
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDTO | null> {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: { ...include, specifications: { orderBy: { order: "asc" } } },
  });

  if (!product) return null;
  return {
    ...toProductDTO(product as PrismaProduct),
    specifications: product.specifications.map(({ group, name, value }) => ({ group, name, value })),
  };
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 4,
): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: {
      categoryId: product.category.id,
      // Les autres versions de la même borne sont déjà proposées en haut de la fiche.
      slug: { notIn: [product.slug, ...variantGroup(product.slug).map((v) => v.slug)] },
      isActive: true,
    },
    include,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return products.map((item) => toProductDTO(item as PrismaProduct));
}

/** Versions en vente de la même borne, celle affichée comprise. */
export async function getProductVariants(slug: string): Promise<VariantChoice[]> {
  const group = variantGroup(slug);
  if (!group.length) return [];
  const active = await prisma.product.findMany({
    where: { isActive: true, slug: { in: group.map((v) => v.slug) } },
    select: { slug: true },
  });
  return group.filter((v) => active.some((p) => p.slug === v.slug));
}

/** Toutes les bornes et accessoires en vente, avec leurs caractéristiques : sert aux pages par marque, puissance et fonction. */
export async function getProductsWithSpecs(): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { ...include, specifications: { orderBy: { order: "asc" as const } } },
    orderBy: [{ priceTTC: "asc" }, { createdAt: "asc" }],
  });
  return highlightedFirst(
    products.map((product) => ({
      ...toProductDTO(product as PrismaProduct),
      specifications: product.specifications.map(({ group, name, value }) => ({ group, name, value })),
    })),
  );
}

export type ProductFilters = {
  q?: string;
  type?: "CHARGER" | "ACCESSORY";
  category?: string;
  brand?: string;
  minPower?: number;
  maxPrice?: number;
  connectivity?: string;
  sort?: "price-asc" | "price-desc" | "power-desc" | "featured";
};

export async function getFilteredProducts(
  filters: ProductFilters,
): Promise<ProductDTO[]> {
  const where: Record<string, unknown> = { isActive: true };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { shortDescription: { contains: filters.q, mode: "insensitive" } },
      { description: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  if (filters.category) {
    where.category = { slug: filters.category };
  }

  if (filters.type) {
    where.productType = filters.type;
  }

  if (filters.brand) {
    where.brand = { slug: filters.brand };
  }

  if (filters.minPower) {
    where.powerKw = { gte: filters.minPower };
    // Un câble a aussi une puissance : ce filtre ne cherche que des bornes.
    where.productType = "CHARGER";
  }

  if (filters.maxPrice) {
    where.priceTTC = { lte: filters.maxPrice };
  }

  if (filters.connectivity === "none") {
    where.hasWifi = false;
    where.has4G = false;
  } else if (filters.connectivity === "wifi") {
    where.hasWifi = true;
    where.has4G = false;
  } else if (filters.connectivity === "wifi_4g") {
    where.has4G = true;
  }

  const orderBy =
    filters.sort === "price-asc"
      ? { priceTTC: "asc" as const }
      : filters.sort === "price-desc"
        ? { priceTTC: "desc" as const }
        : filters.sort === "power-desc"
          ? { powerKw: { sort: "desc" as const, nulls: "last" as const } }
          : { isFeatured: "desc" as const };

  const products = await prisma.product.findMany({
    where,
    include,
    orderBy,
  });

  const list = products.map((product) => toProductDTO(product as PrismaProduct));
  // Un tri choisi par le client est respecté ; sinon la marque mise en avant passe en premier.
  return !filters.sort || filters.sort === "featured" ? highlightedFirst(list) : list;
}

export async function getBrandsAndCategories() {
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return { brands, categories };
}

/**
 * Catégories avec leur nombre de produits actifs. Sert à la page boutique, aux
 * pages catégories et au sitemap (une catégorie vide ne doit jamais être indexée).
 */
export async function getCategoriesWithCounts() {
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    description: c.description,
    count: c._count.products,
  }));
}

export async function getProductsByCategorySlug(slug: string): Promise<ProductDTO[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true, category: { slug } },
    include,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
  });
  return highlightedFirst(products.map((product) => toProductDTO(product as PrismaProduct)));
}

/**
 * Vente additionnelle. Un accessoire signé par un fabricant de bornes (tore
 * Teltonika, par exemple) ne fonctionne qu'avec ses propres bornes : on ne
 * le propose que sur la même marque. Les autres accessoires sont universels.
 * Sur une fiche accessoire, on propose les bornes compatibles de la marque.
 * Les câbles suivent leur propre règle : ils vont avec toute borne à prise, quelle que soit la marque.
 */
export async function getCrossSellProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  if (isCable(product)) {
    const chargers = await getAllProducts();
    return highlightedFirst(chargers.filter((c) => needsCable(c) && c.stock > 0 && powerWithCable(c, product) > 0)).slice(0, limit);
  }
  const items = await prisma.product.findMany({
    where:
      product.productType === "ACCESSORY"
        ? { isActive: true, productType: "CHARGER", brandId: product.brand.id }
        : {
            isActive: true,
            productType: "ACCESSORY",
            // Proposés à part, à côté du bouton d'achat.
            category: { slug: { not: CABLE_CATEGORY } },
            NOT: { id: product.id },
            OR: [{ brandId: product.brand.id }, { brand: { products: { none: { productType: "CHARGER" } } } }],
          },
    include,
    take: limit,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return items.map((item) => toProductDTO(item as PrismaProduct));
}

async function getCables(): Promise<ProductDTO[]> {
  const cables = await prisma.product.findMany({
    where: { isActive: true, productType: "ACCESSORY", category: { slug: CABLE_CATEGORY } },
    include,
  });
  return cables.map((cable) => toProductDTO(cable as PrismaProduct));
}

/** Câbles en stock qui vont avec cette borne ; aucun si elle a déjà un câble attaché. */
export async function getCablesForCharger(product: ProductDTO): Promise<CableOption[]> {
  return needsCable(product) ? cableOptions([product], await getCables()) : [];
}

/** Câbles à proposer pour les articles d'un panier. */
export async function getCablesForCart(ids: string[]): Promise<CableOption[]> {
  const items = (await prisma.product.findMany({ where: { id: { in: ids }, isActive: true }, include })).map((p) => toProductDTO(p as PrismaProduct));
  const chargers = items.filter(needsCable);
  if (chargers.length === 0 || items.some((p) => p.category.slug === CABLE_CATEGORY)) return [];
  return cableOptions(chargers, await getCables());
}

/** Bornes en stock à proposer sous un guide : modèles partagés pour les sujets pro, résidentiels sinon. */
export async function getChargersForGuide(slug: string, limit = 3): Promise<ProductDTO[]> {
  const isPro = /entreprise|collaborateur|salarie|copropriete|parking|supervision|flotte|partage/.test(slug);
  const wanted = isPro ? "bornes-professionnelles" : "bornes-residentielles";
  const chargers = (await getAllProducts()).filter((p) => p.productType === "CHARGER" && p.powerKw && p.inStock);
  return chargers
    .sort((a, b) => Number(b.category.slug === wanted) - Number(a.category.slug === wanted) || a.price - b.price)
    .slice(0, limit);
}
