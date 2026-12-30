import Link from "next/link";
import { redirect } from "next/navigation";
import ReturnStatusControl from "@/components/admin/ReturnStatusControl";
import { checkAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/types";
import {
  CLOSED_RETURN_STATUSES,
  RETURN_STATUSES,
  RETURN_STATUS_LABELS,
  RETURN_TYPE_LABELS,
  formatParisDate,
  formatParisDateTime,
  refundDeadline,
  type ReturnType,
} from "@/lib/returns";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminRetoursPage({ searchParams }: { searchParams: { status?: string } }) {
  const access = await checkAdmin();
  if (access !== "admin") redirect(access === "anonymous" ? "/compte" : "/");

  const active = RETURN_STATUSES.find((s) => s === searchParams.status);
  const returns = await prisma.returnRequest.findMany({
    where: active ? { status: active } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { order: { include: { items: true, payments: true } } },
  });
  const now = new Date();
  const filterClass = (on: boolean) =>
    `rounded-full border px-4 py-2 text-xs ${on ? "border-charge bg-charge/10 text-charge" : "border-line text-paper/60 hover:text-paper"}`;

  return (
    <main className="min-h-screen bg-ink px-6 pb-24 pt-32 text-paper">
      <div className="mx-auto max-w-content">
        <Link href="/admin" className="text-sm text-paper/50 hover:text-paper">← Tableau de bord</Link>
        <h1 className="mt-6 font-display text-display-3 font-light">Retours</h1>
        <p className="mb-8 mt-3 max-w-2xl text-paper/60">
          Changer un statut ne rembourse pas le client et ne remet pas le produit en stock : fais le remboursement dans Stripe et corrige le stock dans le catalogue.
        </p>

        <nav aria-label="Filtrer par statut" className="mb-8 flex flex-wrap gap-2">
          <Link href="/admin/retours" className={filterClass(!active)}>Tous</Link>
          {RETURN_STATUSES.map((s) => <Link key={s} href={`/admin/retours?status=${s}`} className={filterClass(active === s)}>{RETURN_STATUS_LABELS[s]}</Link>)}
        </nav>

        <ul className="space-y-4">
          {returns.map((r) => {
            const order = r.order;
            const deadline = refundDeadline(r.createdAt);
            const open = !CLOSED_RETURN_STATUSES.includes(r.status);
            const payment = order?.payments.find((p) => p.status === "PAID" && p.transactionId);
            const warnings = [
              !order && "Numéro de commande introuvable : vérifie avec le client.",
              order && order.customerEmail.toLowerCase() !== r.email && `E-mail différent de celui de la commande (${order.customerEmail}) : vérifie l'identité avant de rembourser.`,
              order && order.paymentStatus !== "PAID" && "Cette commande n'est pas payée : rien à rembourser.",
              !r.ackSentAt && "L'accusé de réception n'est pas parti : écris au client.",
            ].filter((w): w is string => !!w);
            return (
              <li key={r.id} className="grid gap-6 rounded-2xl border border-line bg-ink-soft p-6 lg:grid-cols-[1.2fr_1.2fr_1fr]">
                <div className="min-w-0 break-words">
                  <p className="text-sm text-charge">{RETURN_TYPE_LABELS[r.type as ReturnType] ?? r.type}</p>
                  <p className="mt-1 font-semibold">{r.firstName} {r.lastName}</p>
                  <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Votre retour ${r.reference}`)}`} className="text-sm underline underline-offset-4">{r.email}</a>
                  <p className="mt-2 text-sm text-paper/60">{r.reference} · reçu le {formatParisDateTime(r.createdAt)}</p>
                  {r.type === "RETRACTATION" && open && (
                    <p className={`mt-2 text-sm font-semibold ${deadline < now ? "text-red-700" : "text-paper"}`}>
                      À rembourser au plus tard le {formatParisDate(deadline)}
                      <span className="block font-normal text-paper/60">Tu peux attendre le colis ou sa preuve d&apos;envoi.</span>
                    </p>
                  )}
                </div>

                <div className="min-w-0 space-y-2 break-words text-sm text-paper/75">
                  <p>Commande <strong className="text-paper">{r.orderNumber}</strong>{order && ` du ${formatParisDate(order.createdAt)}, ${formatPrice(order.totalTTC)}`}</p>
                  {order?.items.map((i) => <p key={i.id}>{i.productName} × {i.quantity} : {formatPrice(i.totalTTC)}</p>)}
                  {r.products && <p>Produits indiqués : {r.products}</p>}
                  {r.message && <p className="whitespace-pre-wrap">Problème : {r.message}</p>}
                  {warnings.map((w) => <p key={w} className="text-amber-700">{w}</p>)}
                  {payment && (
                    <a href={`https://dashboard.stripe.com/payments/${payment.transactionId}`} target="_blank" rel="noreferrer" className="inline-block underline underline-offset-4">Ouvrir le paiement dans Stripe</a>
                  )}
                </div>

                <ReturnStatusControl id={r.id} status={r.status} note={r.adminNote ?? ""} />
              </li>
            );
          })}
        </ul>
        {returns.length === 0 && <p className="rounded-2xl border border-line p-8 text-center text-paper/60">Aucun retour{active ? " avec ce statut" : ""} pour le moment.</p>}
      </div>
    </main>
  );
}
