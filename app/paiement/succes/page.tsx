import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { retrieveStripePaymentIntent } from "@/lib/stripe";
import { formatPrice } from "@/lib/types";
import OrderPlaced from "@/components/checkout/OrderPlaced";

export const dynamic = "force-dynamic";

export default async function PaiementSuccesPage({
  searchParams,
}: {
  searchParams: { payment_intent?: string; redirect_status?: string };
}) {
  const paymentIntentId = searchParams.payment_intent;
  let order: any = null;
  let intentStatus: string | null = null;
  let intentOrderId: string | undefined;

  if (paymentIntentId) {
    try {
      const paymentIntent = await retrieveStripePaymentIntent(paymentIntentId);
      intentStatus = paymentIntent.status;
      intentOrderId = paymentIntent.metadata?.orderId;
    } catch {
      // Stripe injoignable : le webhook reste la source de vérité.
    }
  }
  const accepted = intentStatus === "succeeded" || intentStatus === "processing";

  if ((intentStatus && !accepted) || (searchParams.redirect_status === "failed" && !accepted)) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-32 pt-40 text-paper md:px-12">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-3xl border border-line p-8 md:p-12">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-fog">Paiement non abouti</p>
            <h1 className="font-display text-4xl font-light">Votre paiement n&apos;a pas pu être validé.</h1>
            <p className="mt-5 text-paper/70">
              L&apos;authentification de votre banque a échoué ou a été annulée. Aucun montant n&apos;a été prélevé.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/panier" className="rounded-full btn-wave btn-wave-primary bg-paper px-6 py-3 text-white">Retour au panier</Link>
              <Link href="/produits" className="rounded-full border border-line px-6 py-3">Voir les produits</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentIntentId) {
    const payment = await prisma.payment.findFirst({
      where: { transactionId: paymentIntentId },
      include: { order: { include: { items: true } } },
    });
    order = payment?.order || null;

    if (!order && intentOrderId) {
      order = await prisma.order.findUnique({ where: { id: intentOrderId }, include: { items: true } });
    }
  }

  return (
    <div className="min-h-screen bg-ink px-6 pb-32 pt-40 text-paper md:px-12">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-line p-8 md:p-12">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-fog">CHOISISTABORNE</p>
          <h1 className="font-display text-4xl font-light">Merci pour votre commande.</h1>
          {order && (accepted || order.paymentStatus === "PAID") && (
            <OrderPlaced
              orderNumber={order.orderNumber}
              total={order.totalTTC}
              items={order.items.map((i: any) => ({ id: i.productId, name: i.productName, price: i.unitPriceTTC, quantity: i.quantity }))}
            />
          )}
          {order ? (
            <>
              <p className="mt-5 text-paper/70">Commande <strong className="text-paper">{order.orderNumber}</strong></p>
              <div className="mt-8 space-y-3 border-y border-line py-6">
                {order.items.map((item: any) => <div key={item.id} className="flex justify-between gap-4 text-sm"><span className="text-paper/70">{item.productName} × {item.quantity}</span><span>{formatPrice(item.totalTTC)}</span></div>)}
                <div className="flex justify-between pt-3 font-display text-lg"><span>Total</span><span>{formatPrice(order.totalTTC)}</span></div>
              </div>
              <p className="mt-6 text-sm text-paper/70">Un e-mail de confirmation est envoyé à {order.customerEmail}. Pensez à vérifier vos courriers indésirables.</p>
            </>
          ) : (
            <p className="mt-6 text-paper/70">Votre paiement a été transmis. La confirmation de commande est en cours de traitement.</p>
          )}
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/produits" className="rounded-full btn-wave btn-wave-primary bg-paper px-6 py-3 text-white">Continuer mes achats</Link>
            <Link href="/compte" className="rounded-full border border-line px-6 py-3">Mon compte</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
