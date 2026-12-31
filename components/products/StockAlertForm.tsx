"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

/** Fiche en rupture : le client laisse son e-mail et reçoit un seul message au retour du produit. */
export default function StockAlertForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState("sending");
    setError("");
    let done = false;
    try {
      const response = await fetch("/api/alerte-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, email }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Une erreur est survenue. Réessayez.");
      // Revenu en stock pendant la visite : la fiche se recharge avec le bouton d'achat.
      else if (data.available) router.refresh();
      else done = true;
    } catch {
      setError("Connexion impossible. Réessayez.");
    }
    setState(done ? "done" : "idle");
  }

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div role="status">
        {state === "done" && (
          <>
            <p className="font-semibold text-paper">C&apos;est noté.</p>
            <p className="mt-1 break-words text-sm leading-6 text-paper/75">Nous écrirons à {email.trim()} dès que ce produit sera de nouveau en stock.</p>
          </>
        )}
      </div>
      {state !== "done" && (
        <form onSubmit={submit}>
          <label htmlFor="stock-alert-email" className="block font-semibold text-paper">Être prévenu du retour en stock</label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <input
              id="stock-alert-email"
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              placeholder="Votre e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              aria-describedby="stock-alert-help"
              className="min-h-12 w-full min-w-0 flex-1 rounded-xl border border-line bg-ink px-4 text-base text-paper outline-none transition focus:border-charge"
            />
            <Button type="submit" disabled={state === "sending"}>{state === "sending" ? "Envoi…" : "Me prévenir"}</Button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          <p id="stock-alert-help" className="mt-3 text-xs leading-5 text-fog">
            Un seul e-mail, puis votre adresse est effacée de cette liste.{" "}
            <Link href="/confidentialite" className="underline underline-offset-4">Vos données</Link>
          </p>
        </form>
      )}
    </div>
  );
}
