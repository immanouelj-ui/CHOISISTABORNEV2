import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "immanouelj@gmail.com";
const text = (value: FormDataEntryValue | null) => String(value ?? "").trim();
const num = (value: FormDataEntryValue | null, fallback = 0) => {
  const parsed = Number(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : fallback;
};

async function isAdmin() {
  const store = cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => store.getAll(), setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)) },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  if ((user.email ?? "").trim().toLowerCase() === ADMIN_EMAIL) return true;
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
  return dbUser?.role === "ADMIN";
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/compte", request.url));
  const form = await request.formData();
  const name = text(form.get("name"));
  const reference = text(form.get("reference"));
  const sku = text(form.get("sku"));
  const slug = text(form.get("slug")).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  const brandId = text(form.get("brandId"));
  const categoryId = text(form.get("categoryId"));
  const priceHT = num(form.get("priceHT"), -1);
  const priceTTC = num(form.get("priceTTC"), -1);
  if (!name || !reference || !sku || !slug || !brandId || !categoryId || !text(form.get("description")) || priceHT < 0 || priceTTC < 0) {
    return NextResponse.redirect(new URL("/admin/catalogue/nouveau?error=required", request.url));
  }

  try {
    const now = new Date();
    const stock = Math.max(0, Math.floor(num(form.get("stock"))));
    const product = await prisma.product.create({
      data: {
        id: crypto.randomUUID(), name, reference, sku, slug, brandId, categoryId,
        shortDescription: text(form.get("shortDescription")) || null,
        description: text(form.get("description")),
        priceHT, priceTTC, vatRate: Math.max(0, num(form.get("vatRate"), 20)),
        stock, inStock: stock > 0,
        leadTimeDays: Math.max(0, Math.floor(num(form.get("leadTimeDays"), 5))),
        productType: text(form.get("productType")) === "ACCESSORY" ? "ACCESSORY" : "CHARGER",
        createdAt: now, updatedAt: now,
      },
    });
    const imageUrl = text(form.get("imageUrl"));
    if (imageUrl) {
      await prisma.productImage.create({ data: {
        id: crypto.randomUUID(), productId: product.id, url: imageUrl,
        alt: name, isPrimary: true, kind: "main", order: 0, createdAt: now,
      }});
    }
    return NextResponse.redirect(new URL(`/admin/catalogue/${product.id}?created=1`, request.url));
  } catch (error) {
    console.error("ADMIN_PRODUCT_CREATE", error);
    return NextResponse.redirect(new URL("/admin/catalogue/nouveau?error=duplicate", request.url));
  }
}
