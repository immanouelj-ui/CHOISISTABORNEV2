"use client";

import { useEffect, useState } from "react";
import { trackingUrl } from "@/lib/orders";
import { formatPrice } from "@/lib/types";

type AccountOrder = {
  id: string;
  orderNumber: string;
  createdAt: string;
  totalTTC: number;
  shipped: boolean;
  carrier: string | null;
  deliveryPlace: string;
  trackingNumbers: string[];
  items: { id: string; productName: string; quantity: number }[];
};

export default function MyOrders() {
  const [orders, setOrders] = useState<AccountOrder[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/compte/commandes", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data) => setOrders(data.orders))
      .catch(() => setFailed(true));
  }, []);

  return (
    <section aria-labelledby="mes-commandes" className="mt-10 border-t border-line pt-8">
      <h3 id="mes-commandes" className="font-display text-2xl text-paper">Mes commandes</h3>
      {failed && <p role="alert" className="mt-4 text-sm text-paper/70">Vos commandes ne s&apos;affichent pas pour le moment. Rechargez la page.</p>}
      {!failed && !orders && <p className="mt-4 text-sm text-paper/70">Chargement…</p>}
      {orders?.length === 0 && (
        <p className="mt-4 text-sm text-paper/70">
          Aucune commande payée avec ce compte. Si vous avez commandé sans vous connecter, la facture et le numéro de suivi vous sont envoyés par e-mail.
        </p>
      )}
      <ul className="mt-5 space-y-4">
        {orders?.map((order) => (
          <li key={order.id} className="break-words rounded-xl border border-line p-5 text-sm text-paper/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-paper">{order.orderNumber}</p>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${order.shipped ? "border-charge/40 bg-charge/10 text-charge" : "border-line text-paper/70"}`}>
                {order.shipped ? "Expédiée" : "En préparation"}
              </span>
            </div>
            <p className="mt-1">
              {new Date(order.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })} · {formatPrice(order.totalTTC)}
            </p>
            <ul className="mt-3">{order.items.map((item) => <li key={item.id}>{item.productName} × {item.quantity}</li>)}</ul>
            <p className="mt-3">{order.carrier || "Livraison"} : {order.deliveryPlace}</p>
            {order.trackingNumbers.map((number) => (
              <a key={number} href={trackingUrl(number)} target="_blank" rel="noreferrer" className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-charge px-4 py-2 text-center font-semibold text-white transition hover:opacity-90">
                Suivre mon colis {number}
              </a>
            ))}
            <a href={`/api/factures/${order.id}`} target="_blank" rel="noreferrer" className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-line px-4 py-2 text-center font-semibold text-paper transition hover:bg-paper/5">
              Télécharger ma facture<span className="sr-only"> pour la commande {order.orderNumber}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
