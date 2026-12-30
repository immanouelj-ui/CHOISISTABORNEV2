"use client";

import { useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { fetchStock } from "@/lib/stock";
import { formatPrice } from "@/lib/types";

type Item = { productId: string; name: string; quantity: number };

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

function PayButton({ total, orderNumber, items }: { total: number; orderNumber: string; items: Item[] }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;
    setError("");
    setLoading(true);

    // Dernier contrôle avant de débiter : le formulaire a pu rester ouvert longtemps.
    const stock = await fetchStock(items.map((i) => i.productId));
    const missing = stock && items.find((i) => (stock[i.productId] ?? 0) < items.reduce((sum, o) => (o.productId === i.productId ? sum + o.quantity : sum), 0));
    if (missing) {
      setError(`« ${missing.name} » n'est plus disponible en quantité suffisante. Vous n'avez pas été débité. Rechargez la page pour ajuster votre commande.`);
      setLoading(false);
      return;
    }

    const { error: submitError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: {
        return_url: `${window.location.origin}/paiement/succes?order=${encodeURIComponent(orderNumber)}`,
      },
    });

    if (submitError) {
      setError(submitError.message || "Le paiement a échoué. Vérifiez vos informations.");
      setLoading(false);
      return;
    }

    if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") {
      window.location.href = `/paiement/succes?payment_intent=${paymentIntent.id}&order=${encodeURIComponent(orderNumber)}`;
      return;
    }

    setError("Le paiement n'a pas pu être confirmé. Veuillez réessayer.");
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <PaymentElement />
      {error && <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-700">{error}</div>}
      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full rounded-full btn-wave btn-wave-primary bg-paper px-6 py-4 font-medium text-white disabled:opacity-50"
      >
        {loading ? "Paiement en cours…" : `Payer ${formatPrice(total)}`}
      </button>
    </form>
  );
}

export default function PaymentForm({
  clientSecret,
  total,
  orderNumber,
  items,
}: {
  clientSecret: string;
  total: number;
  orderNumber: string;
  items: Item[];
}) {
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "stripe",
          variables: {
            colorPrimary: "#2358E6",
            colorBackground: "#FFFFFF",
            colorText: "#14171C",
            colorDanger: "#B91C1C",
            borderRadius: "12px",
          },
        },
      }}
    >
      <PayButton total={total} orderNumber={orderNumber} items={items} />
    </Elements>
  );
}
