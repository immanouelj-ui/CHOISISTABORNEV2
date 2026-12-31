import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createStripePaymentIntent } from "@/lib/stripe";
import { getRelay } from "@/lib/chronopost";
import { relayAddress } from "@/lib/relay";
import { COLOR_OPTION, OPTION_GROUP, facadeColors, nameWithColor } from "@/lib/options";
import { parseSiret, parseVatNumber } from "@/lib/business-id";
import { availableStock } from "@/lib/stock";
import { DELIVERY_MODES, PICKUP_MAX_ITEMS, shippingCostFor } from "@/lib/shipping";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = clean(body.email).toLowerCase();
    const name = clean(body.name);
    const phone = clean(body.phone) || null;
    const shippingLine1 = clean(body.shippingLine1);
    const shippingPostalCode = clean(body.shippingPostalCode);
    const shippingCity = clean(body.shippingCity);
    const deliveryMode = body.deliveryMode === "pickup" ? "pickup" : "home";
    const carrier = DELIVERY_MODES.find((mode) => mode.id === deliveryMode)!.carrier;
    const relayId = clean(body.relayId);
    const customerAddress = `${shippingLine1}, ${shippingPostalCode} ${shippingCity}, France`;
    const sameBilling = body.sameBilling !== false;
    const billingLine1 = sameBilling ? shippingLine1 : clean(body.billingLine1);
    const billingPostalCode = sameBilling ? shippingPostalCode : clean(body.billingPostalCode);
    const billingCity = sameBilling ? shippingCity : clean(body.billingCity);
    const billingAddress = `${billingLine1}, ${billingPostalCode} ${billingCity}, France`;
    const isB2B = body.isB2B === true;
    const companyName = isB2B ? clean(body.companyName).slice(0, 200) : null;
    const siret = isB2B ? parseSiret(clean(body.siret)) : null;
    const vatInput = isB2B ? clean(body.vatNumber) : "";
    const vatNumber = siret && vatInput ? parseVatNumber(vatInput, siret) : null;
    const purchaseOrder = isB2B ? clean(body.purchaseOrder).slice(0, 60) || null : null;
    const requestedUserId = clean(body.userId) || null;
    const items = Array.isArray(body.items) ? body.items : [];

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
    }
    if (!name || !shippingLine1 || !shippingPostalCode || !shippingCity || items.length === 0) {
      return NextResponse.json({ error: "Informations client ou panier incomplets." }, { status: 400 });
    }

    if (isB2B && (!companyName || !siret)) {
      return NextResponse.json({ error: "Indiquez le nom de votre société et un SIRET valide (14 chiffres)." }, { status: 400 });
    }
    if (vatInput && !vatNumber) {
      return NextResponse.json({ error: "Le numéro de TVA ne correspond pas à votre SIRET. Corrigez-le ou laissez le champ vide." }, { status: 400 });
    }

    if (deliveryMode === "pickup" && (!/^[A-Za-z0-9]{1,20}$/.test(relayId) || !phone)) {
      return NextResponse.json({ error: "Choisissez un point relais et indiquez votre téléphone." }, { status: 400 });
    }

    let authenticatedUserId: string | null = null;
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: () => undefined,
        },
      }
    );
    const { data: { user: authUser } } = await supabase.auth.getUser();
    authenticatedUserId = authUser?.id ?? null;

    if (requestedUserId && requestedUserId !== authenticatedUserId) {
      return NextResponse.json({ error: "Utilisateur non autorisé." }, { status: 403 });
    }
    const userId = authenticatedUserId;

    const requested = new Map<string, number>();
    const requestedLines = new Map<string, { productId: string; color: string; quantity: number }>();
    for (const item of items) {
      const productId = clean(item?.productId);
      const quantity = Number(item?.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return NextResponse.json({ error: "Panier invalide." }, { status: 400 });
      }
      const totalQuantity = (requested.get(productId) || 0) + quantity;
      if (totalQuantity > 99) {
        return NextResponse.json({ error: "Quantité maximale dépassée." }, { status: 400 });
      }
      requested.set(productId, totalQuantity);
      const color = clean(item?.color);
      const key = `${productId}:${color}`;
      requestedLines.set(key, { productId, color, quantity: (requestedLines.get(key)?.quantity || 0) + quantity });
    }

    const articleCount = [...requested.values()].reduce((sum, quantity) => sum + quantity, 0);
    if (deliveryMode === "pickup" && articleCount > PICKUP_MAX_ITEMS) {
      return NextResponse.json({ error: `Le point relais est limité à ${PICKUP_MAX_ITEMS} articles. Choisissez la livraison à domicile.` }, { status: 400 });
    }

    const products = await prisma.product.findMany({
      where: { id: { in: [...requested.keys()] }, isActive: true },
      include: { images: { where: { isPrimary: true }, take: 1, orderBy: { order: "asc" } }, specifications: { where: { group: OPTION_GROUP, name: COLOR_OPTION } } },
    });

    if (products.length !== requested.size) {
      const found = new Set(products.map((p) => p.id));
      const stock = Object.fromEntries([...requested.keys()].filter((id) => !found.has(id)).map((id) => [id, 0]));
      return NextResponse.json({ error: "Un ou plusieurs produits ne sont plus disponibles.", stock }, { status: 409 });
    }

    // Le contrôle du navigateur peut être contourné ou dépassé : seul celui-ci fait foi.
    const short = products.filter((p) => requested.get(p.id)! > availableStock(p));
    if (short.length > 0) {
      return NextResponse.json(
        {
          error: "Le stock a changé : votre panier a été ajusté. Vérifiez-le avant de continuer.",
          stock: Object.fromEntries(short.map((p) => [p.id, availableStock(p)])),
        },
        { status: 409 },
      );
    }

    const byId = new Map(products.map((product) => [product.id, product]));
    for (const { productId, color } of requestedLines.values()) {
      const product = byId.get(productId)!;
      const colors = facadeColors(product.specifications);
      if (colors.length > 0 && !colors.includes(color)) {
        return NextResponse.json({ error: `Choisissez la couleur de façade de « ${product.name} » : retirez-la du panier, puis ajoutez-la depuis sa fiche.` }, { status: 400 });
      }
    }

    // Une ligne par couleur : le bon de commande dit exactement quoi expédier.
    const orderItems = [...requestedLines.values()].map(({ productId, color, quantity }) => {
      const product = byId.get(productId)!;
      const hasColors = facadeColors(product.specifications).length > 0;
      return {
        id: crypto.randomUUID(),
        productId: product.id,
        productName: nameWithColor(product.name, hasColors ? color : undefined),
        productSku: product.sku,
        unitPriceHT: product.priceHT,
        unitPriceTTC: product.priceTTC,
        vatRate: product.vatRate,
        quantity,
        totalHT: product.priceHT * quantity,
        totalTTC: product.priceTTC * quantity,
        image: product.images[0]?.url,
      };
    });

    const subtotalTTC = Number(orderItems.reduce((sum, item) => sum + item.totalTTC, 0).toFixed(2));
    const subtotalHT = Number(orderItems.reduce((sum, item) => sum + item.totalHT, 0).toFixed(2));
    const shippingCost = shippingCostFor(subtotalTTC, deliveryMode);
    const totalTTC = Number((subtotalTTC + shippingCost).toFixed(2));
    const taxAmount = Number((subtotalTTC - subtotalHT).toFixed(2));
    let shippingAddress = customerAddress;
    if (deliveryMode === "pickup") {
      const relay = relayId ? await getRelay(relayId).catch((error) => (console.error("Relay lookup error:", error), null)) : null;
      if (!relay) {
        return NextResponse.json({ error: "Ce point relais n'est pas disponible pour le moment. Choisissez-en un autre ou la livraison à domicile." }, { status: 409 });
      }
      shippingAddress = `Relais Pickup ${relay.id} : ${relay.name}, ${relayAddress(relay)}. Adresse du client : ${customerAddress}`;
    }
    const orderNumber = `CT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const orderId = crypto.randomUUID();
    const now = new Date();

    const order = await prisma.order.create({
      data: {
        id: orderId,
        orderNumber,
        userId,
        status: "PENDING",
        paymentStatus: "UNPAID",
        subtotalHT,
        taxAmount,
        shippingCost,
        discountAmount: 0,
        totalTTC,
        customerEmail: email,
        customerName: name,
        customerPhone: phone,
        isB2B,
        companyName,
        siret,
        vatNumber,
        purchaseOrder,
        shippingAddress,
        billingAddress,
        carrier,
        createdAt: now,
        updatedAt: now,
        items: { create: orderItems.map(({ image: _image, ...item }) => item) },
      },
    });

    try {
      const paymentIntent = await createStripePaymentIntent({
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerEmail: email,
        amountCents: Math.round(totalTTC * 100),
        shipping: {
          name,
          phone: phone || undefined,
          address: { line1: shippingLine1, postalCode: shippingPostalCode, city: shippingCity, country: "FR" },
        },
      });

      await prisma.payment.create({
        data: {
          id: crypto.randomUUID(),
          orderId: order.id,
          provider: "STRIPE",
          transactionId: paymentIntent.id,
          amount: totalTTC,
          currency: "EUR",
          status: "PENDING",
          paymentMethod: "CARD",
          createdAt: now,
          updatedAt: new Date(),
        },
      });

      return NextResponse.json({
        clientSecret: paymentIntent.client_secret,
        orderId: order.id,
        orderNumber: order.orderNumber,
        subtotalTTC,
        shippingCost,
        totalTTC,
      });
    } catch (stripeError) {
      await prisma.order.delete({ where: { id: order.id } }).catch(() => undefined);
      throw stripeError;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur lors de la création de la commande.";
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Impossible de démarrer le paiement." }, { status: 500 });
  }
}
