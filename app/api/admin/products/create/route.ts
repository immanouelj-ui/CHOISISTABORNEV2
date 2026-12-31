import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getAdminStatus } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { CABLE_CATEGORY, CABLE_TYPES } from "@/lib/cables";
import { CONNECTORS, IMAGE_SLOTS, PHASES, formBool, formNumber, formText, isAllowedImage } from "@/lib/product-form";
import { firstFree, internalReference, priceWithoutVat, productSlug, slugify } from "@/lib/product-ids";

export const runtime = "nodejs";

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Retrouve la marque choisie, ou crée celle saisie si elle n'existe pas encore. */
async function resolveBrand(form: FormData) {
  if (formText(form, "brandId") !== "new") return prisma.brand.findUnique({ where: { id: formText(form, "brandId") } });
  const name = formText(form, "newBrand");
  const slug = slugify(name);
  if (!slug) return null;
  return prisma.brand.upsert({
    where: { slug },
    update: {},
    create: { id: crypto.randomUUID(), name, slug, originCountry: null, updatedAt: new Date() },
  });
}

export async function POST(request: Request) {
  const { isAdmin } = await getAdminStatus();
  if (!isAdmin) return refuse("Ta session a expiré. Reconnecte-toi dans un autre onglet, puis réessaie.", 403);

  const form = await request.formData();
  const publish = formBool(form, "publish");
  const isCharger = formText(form, "productType") !== "ACCESSORY";
  const name = formText(form, "name");
  const description = formText(form, "description");
  const priceTTC = formNumber(form, "priceTTC");
  const stock = formNumber(form, "stock");
  const vatRate = formNumber(form, "vatRate") ?? 20;
  const powerKw = isCharger ? formNumber(form, "powerKw") : null;
  const phaseType = formText(form, "phaseType");
  const connectorType = formText(form, "connectorType");
  const images = IMAGE_SLOTS.map(({ kind }, i) => ({ kind, url: formText(form, `image${i}`) })).filter((image) => image.url);

  if (!slugify(name)) return refuse("Donne un nom à l'article.");
  if (!priceTTC) return refuse("Indique un prix TTC supérieur à 0.");
  if (stock === null || !Number.isInteger(stock)) return refuse("La quantité en stock doit être un nombre entier.");
  if (publish && !description) return refuse("Écris une description pour mettre en ligne, ou garde l'article en brouillon.");
  if (isCharger && (!powerKw || !PHASES.some(([id]) => id === phaseType) || !CONNECTORS.some(([id]) => id === connectorType))) {
    return refuse("Indique la puissance, l'alimentation et le raccordement de la borne.");
  }
  if (images.some((image) => !isAllowedImage(image.url))) return refuse("Une photo ne vient pas du site. Ajoute-la avec le bouton « Ajouter une photo ».");

  try {
    const manufacturerReference = formText(form, "manufacturerReference");
    if (manufacturerReference) {
      const same = await prisma.product.findUnique({ where: { reference: manufacturerReference }, select: { name: true } });
      if (same) return refuse(`Cette référence du fabricant est déjà utilisée par « ${same.name} ».`, 409);
    }
    const category = await prisma.category.findUnique({ where: { id: formText(form, "categoryId") }, select: { id: true, slug: true } });
    if (!category) return refuse("Choisis une catégorie.");
    const isCable = !isCharger && category.slug === CABLE_CATEGORY;
    const cableType = isCable ? CABLE_TYPES.find((t) => t.id === formText(form, "cableType")) : undefined;
    const cableLength = formNumber(form, "cableLengthMeters");
    if (isCable && (!cableType || !cableLength)) return refuse("Indique le type et la longueur du câble.");
    const brand = await resolveBrand(form);
    if (!brand) return refuse("Choisis une marque.");

    const slugBase = productSlug(brand.name, name);
    const referenceBase = internalReference(brand.name, name);

    for (let attempt = 0; ; attempt += 1) {
      const existing = await prisma.product.findMany({ select: { slug: true, sku: true, reference: true } });
      const internal = firstFree(referenceBase, existing.flatMap((p) => [p.sku, p.reference]));
      const now = new Date();
      try {
        const product = await prisma.product.create({
          data: {
            id: crypto.randomUUID(),
            name,
            slug: firstFree(slugBase, existing.map((p) => p.slug)),
            sku: internal,
            reference: manufacturerReference || internal,
            brandId: brand.id,
            categoryId: category.id,
            productType: isCharger ? "CHARGER" : "ACCESSORY",
            shortDescription: formText(form, "shortDescription") || null,
            description,
            priceTTC,
            priceHT: priceWithoutVat(priceTTC, vatRate),
            vatRate,
            stock,
            inStock: true,
            isActive: publish,
            leadTimeDays: Math.round(formNumber(form, "leadTimeDays") ?? 5),
            powerKw: cableType?.powerKw ?? powerKw,
            ...(isCharger ? { phaseType, connectorType } : cableType ? { phaseType: cableType.phaseType } : {}),
            cableLengthMeters: isCable || (isCharger && connectorType === "ATTACHED_CABLE") ? cableLength : null,
            hasWifi: isCharger && formBool(form, "hasWifi"),
            has4G: isCharger && formBool(form, "has4G"),
            hasRfid: isCharger && formBool(form, "hasRfid"),
            hasDynamicLoad: isCharger && formBool(form, "hasDynamicLoad"),
            hasSolarMode: isCharger && formBool(form, "hasSolarMode"),
            // La base remplit ces champs par défaut (IP55, IK10, OCPP 1.6J, Advenir) : on n'affirme rien qui n'a pas été saisi.
            ipRating: null,
            ikRating: null,
            ocppVersion: null,
            isAdvenirEligible: false,
            createdAt: now,
            updatedAt: now,
            images: {
              create: images.map(({ url, kind }, order) => ({
                id: crypto.randomUUID(), url, alt: name, order, isPrimary: order === 0, kind: order === 0 ? "main" : kind, createdAt: now,
              })),
            },
          },
          select: { id: true, slug: true },
        });
        return NextResponse.json(product, { status: 201 });
      } catch (error) {
        // Deux créations au même instant : la valeur vient d'être prise, on en recalcule une.
        const taken = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
        if (!taken || attempt >= 2) throw error;
      }
    }
  } catch (error) {
    console.error("ADMIN_PRODUCT_CREATE", error);
    return refuse("L'article n'a pas été créé. Réessaie dans un instant.", 500);
  }
}
