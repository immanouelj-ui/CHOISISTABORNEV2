import type { Invoice, Prisma } from "@prisma/client";
import { COMPANY } from "@/lib/company";
import { deliveryPlace } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

/** Série propre à la boutique : elle ne se mélange pas avec les factures d'installation d'IRV'OHM. */
const PREFIX = "CSB";
/** Le transport suit le taux de TVA des produits livrés, tous à 20 %. */
const SHIPPING_VAT_RATE = 20;
/** Verrou PostgreSQL réservé à la numérotation des factures. */
const NUMBERING_LOCK = 20261231;

export type InvoiceLine = { name: string; sku: string | null; quantity: number; unitHT: number; vatRate: number; totalHT: number; totalTTC: number };

/** Copie figée au moment de l'émission : une facture ne change plus, même si la fiche produit ou l'adresse de la société change. */
export type InvoiceData = {
  orderNumber: string;
  purchaseOrder: string | null;
  /** Date ISO du paiement, qui est aussi celle de la vente (voir les CGV). */
  paidAt: string;
  seller: { brand: string; legalName: string; legalForm: string; address: string; siret: string; registration: string; vatNumber: string; phone: string; email: string };
  buyer: { isB2B: boolean; name: string; companyName: string | null; siret: string | null; vatNumber: string | null; email: string; billingAddress: string };
  carrier: string | null;
  deliveryAddress: string;
  lines: InvoiceLine[];
  vat: { rate: number; baseHT: number; amount: number }[];
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
};

type PaidOrder = Prisma.OrderGetPayload<{ include: { items: true } }>;

const cents = (value: number) => Math.round(value * 100);

function line(name: string, sku: string | null, quantity: number, unitTTC: number, vatRate: number): InvoiceLine {
  const totalTTC = cents(unitTTC) * quantity;
  const divisor = 1 + vatRate / 100;
  return {
    name,
    sku,
    quantity,
    unitHT: Number((unitTTC / divisor).toFixed(4)),
    vatRate,
    totalHT: Math.round(totalTTC / divisor) / 100,
    totalTTC: totalTTC / 100,
  };
}

/** Le client a payé un montant TTC : le HT et la TVA en sont déduits, pour que le total soit toujours égal au paiement. */
export function buildInvoiceData(order: PaidOrder, paidAt: Date): InvoiceData {
  const lines = order.items.map((item) => line(item.productName, item.productSku, item.quantity, item.unitPriceTTC, item.vatRate));
  lines.push(line(`Livraison${order.carrier ? ` (${order.carrier})` : ""}`, null, 1, order.shippingCost, SHIPPING_VAT_RATE));

  const vat = [...new Set(lines.map((l) => l.vatRate))].sort((a, b) => b - a).map((rate) => {
    const ofRate = lines.filter((l) => l.vatRate === rate);
    const baseHT = ofRate.reduce((sum, l) => sum + cents(l.totalHT), 0);
    const ttc = ofRate.reduce((sum, l) => sum + cents(l.totalTTC), 0);
    return { rate, baseHT: baseHT / 100, amount: (ttc - baseHT) / 100 };
  });
  const totalHT = lines.reduce((sum, l) => sum + cents(l.totalHT), 0);
  const totalTTC = lines.reduce((sum, l) => sum + cents(l.totalTTC), 0);
  if (totalTTC !== cents(order.totalTTC)) throw new Error(`Invoice total ${totalTTC} does not match order ${order.orderNumber}`);

  return {
    orderNumber: order.orderNumber,
    purchaseOrder: order.purchaseOrder,
    paidAt: paidAt.toISOString(),
    seller: {
      brand: COMPANY.brand,
      legalName: COMPANY.legalName,
      legalForm: COMPANY.legalForm,
      address: `${COMPANY.street}, ${COMPANY.postalCode} ${COMPANY.city}`,
      siret: COMPANY.siret,
      registration: COMPANY.registration,
      vatNumber: COMPANY.vatNumber,
      phone: COMPANY.phone,
      email: COMPANY.email,
    },
    buyer: {
      isB2B: order.isB2B,
      name: order.customerName,
      companyName: order.companyName,
      siret: order.siret,
      vatNumber: order.vatNumber,
      email: order.customerEmail,
      billingAddress: order.billingAddress,
    },
    carrier: order.carrier,
    deliveryAddress: deliveryPlace(order.shippingAddress),
    lines,
    vat,
    totalHT: totalHT / 100,
    totalVAT: (totalTTC - totalHT) / 100,
    totalTTC: totalTTC / 100,
  };
}

export const invoiceDataOf = (invoice: Invoice) => invoice.data as unknown as InvoiceData;

/**
 * Facture d'une commande payée, créée une seule fois. Renvoie null si la commande n'est pas payée.
 * Le verrou garantit une suite sans trou ni doublon, même si deux paiements arrivent ensemble.
 */
export async function ensureInvoice(orderId: string): Promise<Invoice | null> {
  const existing = await prisma.invoice.findUnique({ where: { orderId } });
  if (existing) return existing;

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`select pg_advisory_xact_lock(${NUMBERING_LOCK})`;
    const created = await tx.invoice.findUnique({ where: { orderId } });
    if (created) return created;

    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true, payments: { where: { status: "PAID" }, take: 1 } } });
    if (!order || order.paymentStatus !== "PAID" || !order.payments[0]) return null;

    const issuedAt = new Date();
    const year = Number(issuedAt.toLocaleDateString("en-CA", { year: "numeric", timeZone: "Europe/Paris" }));
    const last = await tx.invoice.findFirst({ where: { year }, orderBy: { sequence: "desc" }, select: { sequence: true } });
    const sequence = (last?.sequence ?? 0) + 1;
    return tx.invoice.create({
      data: {
        id: crypto.randomUUID(),
        number: `${PREFIX}-${year}-${String(sequence).padStart(5, "0")}`,
        year,
        sequence,
        orderId,
        data: buildInvoiceData(order, order.payments[0].updatedAt) as unknown as Prisma.InputJsonValue,
        issuedAt,
      },
    });
  });
}
