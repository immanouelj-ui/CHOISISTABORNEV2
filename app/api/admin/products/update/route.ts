import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getAdminStatus } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { IMAGE_SLOTS, formBool, formNumber, formText, isAllowedImage } from "@/lib/product-form";
import { priceWithoutVat, slugify } from "@/lib/product-ids";
import { notifyBackInStock } from "@/lib/stock-alerts";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // 303 : après l'envoi du formulaire, le navigateur ouvre la page sans renvoyer les données.
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url), 303);
  const { isAdmin } = await getAdminStatus();
  if (!isAdmin) return go("/compte");

  const form = await request.formData();
  const id = formText(form, "id");
  const product = id ? await prisma.product.findUnique({ where: { id }, include: { images: true } }) : null;
  if (!product) return go("/admin/catalogue");
  const back = (query: string) => go(`/admin/catalogue/${id}?${query}`);

  const name = formText(form, "name");
  const description = formText(form, "description");
  const priceTTC = formNumber(form, "priceTTC");
  const vatRate = formNumber(form, "vatRate") ?? product.vatRate;
  const stock = formNumber(form, "stock");
  const previousStock = formNumber(form, "previousStock");
  const isActive = formBool(form, "isActive");
  const slots = IMAGE_SLOTS.map(({ kind }, i) => ({ kind, url: formText(form, `image${i}`) })).filter((image) => image.url);

  if (!name || !priceTTC || stock === null || !Number.isInteger(stock)) return back("error=champs");
  if (isActive && !description) return back("error=description");
  if (slots.some(({ url }) => !isAllowedImage(url) && !product.images.some((image) => image.url === url))) return back("error=photo");

  const stockChanged = stock !== previousStock;
  try {
    const saved = await prisma.$transaction(async (tx) => {
      // Une vente a pu passer pendant que la fiche était ouverte : le stock n'est écrit que s'il a été modifié ici.
      if (stockChanged) {
        const { count } = await tx.product.updateMany({ where: { id, stock: previousStock ?? -1 }, data: { stock } });
        if (count === 0) return false;
      }
      await tx.product.update({
        where: { id },
        data: {
          name,
          // Vidés par erreur, ces trois champs gardent leur valeur.
          reference: formText(form, "reference") || undefined,
          sku: formText(form, "sku") || undefined,
          slug: slugify(formText(form, "slug"), 200) || undefined,
          brandId: formText(form, "brandId") || undefined,
          categoryId: formText(form, "categoryId") || undefined,
          shortDescription: formText(form, "shortDescription") || null,
          description,
          priceTTC,
          priceHT: priceWithoutVat(priceTTC, vatRate),
          vatRate,
          compareAtPrice: formNumber(form, "compareAtPrice") || null,
          inStock: formBool(form, "inStock"),
          leadTimeDays: Math.round(formNumber(form, "leadTimeDays") ?? product.leadTimeDays),
          powerKw: formNumber(form, "powerKw") || null,
          productType: formText(form, "productType") === "ACCESSORY" ? "ACCESSORY" : "CHARGER",
          phaseType: formText(form, "phaseType") || undefined,
          connectorType: formText(form, "connectorType") || undefined,
          cableLengthMeters: formNumber(form, "cableLengthMeters") || null,
          ipRating: formText(form, "ipRating") || null,
          ikRating: formText(form, "ikRating") || null,
          ocppVersion: formText(form, "ocppVersion") || null,
          hasDynamicLoad: formBool(form, "hasDynamicLoad"),
          hasSolarMode: formBool(form, "hasSolarMode"),
          hasWifi: formBool(form, "hasWifi"),
          hasRfid: formBool(form, "hasRfid"),
          has4G: formBool(form, "has4G"),
          isFeatured: formBool(form, "isFeatured"),
          isBestSeller: formBool(form, "isBestSeller"),
          isActive,
          isAdvenirEligible: formBool(form, "isAdvenirEligible"),
          updatedAt: new Date(),
        },
      });

      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: slots.map(({ url, kind }, order) => {
          // Une photo déjà en place garde son texte alternatif et son rôle dans la page.
          const existing = product.images.find((image) => image.url === url);
          return {
            id: crypto.randomUUID(),
            productId: id,
            url,
            alt: existing?.alt ?? name,
            isPrimary: order === 0,
            kind: order === 0 ? "main" : existing && existing.kind !== "main" ? existing.kind : kind,
            order,
          };
        }),
      });
      return true;
    });
    if (!saved) return back("error=stock");
    const { notified } = await notifyBackInStock(id);
    return back(`saved=1${notified > 0 ? `&prevenus=${notified}` : ""}`);
  } catch (error) {
    const duplicate = error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
    if (!duplicate) console.error("ADMIN_PRODUCT_UPDATE", error);
    return back(duplicate ? "error=doublon" : "error=1");
  }
}
