"use client";

import { FormEvent, useState } from "react";
import { notifiedText, stockTone } from "@/lib/stock";

export type Saved = { stock: number; inStock: boolean; waiting?: number };

export default function StockEditor({ id, name, stock, inStock, onSaved }: Saved & {
  id: string;
  name: string;
  /** `message` absent : la valeur a été relue en base, sans enregistrement. */
  onSaved: (next: Saved, message?: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const value = draft ?? String(stock);
  const changed = draft !== null && draft !== String(stock);
  const valid = /^\d{1,6}$/.test(value);
  const tone = stockTone(inStock ? stock : 0);
  const step = (by: number) => setDraft(String(Math.max(0, (Number(value) || 0) + by)));

  async function send(body: object, message: (saved: Saved) => string) {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${id}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Enregistrement impossible. Réessaie.");
        if (response.status === 409) onSaved(data);
        return;
      }
      if ("stock" in body) setDraft(null);
      let text = message(data);
      if (data.notified > 0) text += ` ${notifiedText(data.notified)}`;
      // Le produit est achetable mais des clients attendent encore : l'envoi a échoué.
      if (data.waiting > 0 && data.isActive && data.inStock && data.stock > 0) text += " L'e-mail aux clients qui attendent n'est pas parti : coupe puis rouvre la vente pour réessayer.";
      onSaved(data, text);
    } catch {
      setError("Pas de connexion. Rien n'a été enregistré.");
    } finally {
      setSaving(false);
    }
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!changed || !valid) return;
    send({ stock: Number(value), previous: stock }, (saved) => `stock enregistré, ${saved.stock} en stock.`);
  }

  const square = "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line text-xl hover:border-charge/50 disabled:opacity-40";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <form onSubmit={save} className="flex items-center gap-2">
          <button type="button" className={square} onClick={() => step(-1)} disabled={saving || Number(value) <= 0} aria-label={`Retirer 1 au stock de ${name}`}>−</button>
          <input
            inputMode="numeric"
            value={value}
            onChange={(e) => setDraft(e.target.value.trim())}
            onFocus={(e) => e.target.select()}
            disabled={saving}
            aria-label={`Stock de ${name}`}
            aria-invalid={!valid}
            className={`h-11 w-16 rounded-xl border bg-ink text-center text-base font-semibold outline-none focus:border-charge ${valid ? "border-line" : "border-red-500"} ${changed ? "" : tone.text}`}
          />
          <button type="button" className={square} onClick={() => step(1)} disabled={saving} aria-label={`Ajouter 1 au stock de ${name}`}>+</button>
          {changed && (
            <button disabled={saving || !valid} className="h-11 rounded-xl bg-charge px-4 text-sm font-semibold text-ink disabled:opacity-50">
              {saving ? "Envoi…" : "Enregistrer"}
            </button>
          )}
        </form>
        <button
          type="button"
          role="switch"
          aria-checked={inStock}
          aria-label={`Vente de ${name}`}
          disabled={saving}
          onClick={() => send({ inStock: !inStock }, (saved) => (saved.inStock ? "vente ouverte." : "vente coupée."))}
          className="flex min-h-11 items-center gap-2 text-sm disabled:opacity-50"
        >
          <span aria-hidden="true" className={`flex h-6 w-10 items-center rounded-full p-0.5 ${inStock ? "justify-end bg-emerald-600" : "justify-start bg-fog"}`}>
            <span className="h-5 w-5 rounded-full bg-white" />
          </span>
          {inStock ? (stock > 0 ? "En vente" : "Rupture") : "Vente coupée"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
