"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { trackingNumbersOf, trackingUrl } from "@/lib/orders";

/**
 * Saisie du numéro de suivi d'une commande payée. `refreshOnSave` à false dans une liste
 * filtrée : la commande y disparaîtrait avec le message qui dit si l'e-mail est parti.
 */
export default function ShippingControl({ id, trackingNumber, customerEmail, refreshOnSave }: { id: string; trackingNumber: string | null; customerEmail: string; refreshOnSave: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(trackingNumber ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [numbers, setNumbers] = useState(trackingNumbersOf(trackingNumber));

  async function request(method: "PATCH" | "DELETE") {
    setSaving(true);
    setFeedback("");
    try {
      const response = await fetch(`/api/admin/commandes/${id}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "PATCH" ? JSON.stringify({ trackingNumber: value }) : undefined,
      });
      const data = await response.json();
      if (!response.ok) return setFeedback(data.error ?? "Échec, réessaie.");
      if (method === "DELETE") {
        setValue("");
        setNumbers([]);
        setFeedback("Expédition annulée. Le client n'a pas été prévenu.");
      } else {
        setValue(data.trackingNumbers.join(", "));
        setNumbers(data.trackingNumbers);
        setFeedback(data.emailSent ? `Enregistré. E-mail envoyé à ${customerEmail}.` : "Enregistré, mais l'e-mail n'est pas parti : envoie le numéro toi-même au client.");
      }
      if (refreshOnSave) router.refresh();
    } catch {
      setFeedback("Échec, réessaie.");
    } finally {
      setSaving(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void request("PATCH");
  }

  const buttonClass = "min-h-11 rounded-xl px-4 text-sm transition disabled:opacity-40";
  return (
    <form onSubmit={submit} className="mt-4 border-t border-line pt-4">
      <label htmlFor={`suivi-${id}`} className="block text-sm text-paper/70">Numéro de suivi Chronopost</label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`suivi-${id}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={500}
          placeholder="Ex. XY123456789FR"
          className="min-h-11 w-full rounded-xl border border-line bg-ink px-3 text-base text-paper outline-none focus:border-charge sm:max-w-xs sm:text-sm"
        />
        <button disabled={saving} className={`${buttonClass} bg-charge font-semibold text-white hover:opacity-90`}>
          {saving ? "…" : numbers.length > 0 ? "Enregistrer et renvoyer l'e-mail" : "Marquer expédiée et prévenir le client"}
        </button>
        {numbers.length > 0 && (
          <button type="button" disabled={saving} onClick={() => void request("DELETE")} className={`${buttonClass} border border-line text-paper hover:bg-paper/5`}>
            Annuler l&apos;expédition
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-paper/60">Plusieurs colis : sépare les numéros par une virgule.</p>
      {numbers.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
          {numbers.map((n) => <a key={n} href={trackingUrl(n)} target="_blank" rel="noreferrer" className="inline-block py-2 underline underline-offset-4">Voir le suivi {n}</a>)}
        </p>
      )}
      <p role="status" className="mt-1 text-sm text-paper">{feedback}</p>
    </form>
  );
}
