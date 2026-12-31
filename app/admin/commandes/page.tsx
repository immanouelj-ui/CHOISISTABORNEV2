import Link from "next/link";
import ShippingControl from "@/components/admin/ShippingControl";
import { requireAdminPage } from "@/lib/admin-auth";
import { formatSiret } from "@/lib/business-id";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { formatParisDate } from "@/lib/returns";
import { formatPrice } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const FILTERS = [
  { status: undefined, label: "Toutes" },
  { status: "PAID", label: "À expédier" },
  { status: "SHIPPED", label: "Expédiées" },
  { status: "PENDING", label: "Non payées" },
];

export default async function AdminCommandesPage({ searchParams }: { searchParams: { status?: string } }) {
  await requireAdminPage();
  const active = FILTERS.find((f) => f.status === searchParams.status) ?? FILTERS[0];
  const orders = await prisma.order.findMany({
    where: active.status ? { status: active.status } : undefined,
    include: { items: true, returns: { select: { id: true, reference: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="min-h-screen bg-ink px-6 pb-24 pt-32 text-paper">
      <div className="mx-auto max-w-content">
        <Link href="/admin" className="text-sm text-paper/50 hover:text-paper">← Tableau de bord</Link>
        <div className="mt-6 mb-8"><p className="mb-2 text-sm uppercase tracking-[0.2em] text-charge">Administration</p><h1 className="font-display text-display-3 font-light">Commandes</h1><p className="mt-3 max-w-2xl text-paper/60">Colle le numéro de suivi de ton étiquette Chronopost : le client le reçoit par e-mail et le retrouve dans son compte. Les 100 dernières commandes sont affichées.</p></div>
        <nav aria-label="Filtrer les commandes" className="mb-8 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link key={f.label} href={f.status ? `/admin/commandes?status=${f.status}` : "/admin/commandes"} aria-current={f === active ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm ${f === active ? "border-charge bg-charge/10 text-charge" : "border-line text-paper/60 hover:text-paper"}`}>{f.label}</Link>
          ))}
        </nav>
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-line bg-ink-soft p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="min-w-0 break-words"><p className="font-semibold">{order.orderNumber}</p><p className="mt-1 text-sm text-paper/50">{order.customerName} · {order.customerEmail}</p>{order.companyName && <p className="mt-1 text-sm text-paper/50">{order.companyName}{order.siret && ` · SIRET ${formatSiret(order.siret)}`}</p>}<p className="mt-1 text-xs text-paper/40">{order.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")} · {new Date(order.createdAt).toLocaleDateString("fr-FR")}</p><p className="mt-1 text-xs text-paper/50">{order.carrier || "Livraison"} : {order.shippingCost === 0 ? "Offerte" : formatPrice(order.shippingCost)} · {order.shippingAddress}</p></div>
                <div className="flex items-center gap-4">{!active.status && <span className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs ${order.status === "PAID" ? "border-charge bg-charge/10 text-charge" : "border-line"}`}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>}{order.paymentStatus === "FAILED" && <span className="whitespace-nowrap rounded-full border border-line px-3 py-1 text-xs">Paiement refusé</span>}<strong className="whitespace-nowrap">{formatPrice(order.totalTTC)}</strong></div>
              </div>
              {order.returns.length > 0 && <p className="mt-3 text-sm text-amber-700">Demande de retour en cours ou passée ({order.returns.map((r) => r.reference).join(", ")}) : <Link href="/admin/retours" className="underline underline-offset-4">vérifie-la avant d&apos;expédier</Link>.</p>}
              {order.paymentStatus === "PAID" && <a href={`/api/factures/${order.id}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm text-charge underline underline-offset-4">Ouvrir la facture</a>}
              {order.reviewRequestedAt && <p className="mt-3 text-sm text-paper/60">Avis Google demandé par e-mail le {formatParisDate(order.reviewRequestedAt)}.</p>}
              {order.paymentStatus === "PAID" && (order.status === "PAID" || order.status === "SHIPPED") && <ShippingControl id={order.id} trackingNumber={order.trackingNumber} customerEmail={order.customerEmail} refreshOnSave={!active.status} />}
            </div>
          ))}
          {orders.length === 0 && <div className="rounded-2xl border border-line p-8 text-center text-paper/50">Aucune commande ici pour le moment.</div>}
        </div>
      </div>
    </main>
  );
}
