"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { WITHDRAWAL_NEXT_STEPS, WITHDRAWAL_STATEMENT, formatParisDateTime, type ReturnType } from "@/lib/returns";

const inputClass = "w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper outline-none transition focus:border-charge";
const labelClass = "mb-2 block text-sm text-paper/70";
const cardClass = "scroll-mt-28 rounded-3xl border border-line bg-ink-soft p-6 outline-none sm:p-8";

type Result = { reference: string; createdAt: string; ackSent: boolean };

/** Rétractation en deux temps (déclaration puis confirmation, art. D. 221-5) ou signalement en une étape. */
export default function ReturnForm({ type, defaultOrder = "" }: { type: ReturnType; defaultOrder?: string }) {
  const withdrawal = type === "RETRACTATION";
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", orderNumber: defaultOrder, products: "", message: "" });
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // À chaque étape, le lecteur d'écran et l'écran du téléphone repartent du haut de la carte.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    cardRef.current?.focus({ preventScroll: true });
    cardRef.current?.scrollIntoView({ block: "start" });
  }, [step, result]);

  const field = (name: keyof typeof form) => ({
    name,
    value: form[name],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [name]: e.target.value })),
    className: inputClass,
  });

  async function send() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/retours", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type }),
      });
      const data = await response.json();
      if (response.ok) setResult(data);
      else setError(data.error ?? "Une erreur est survenue.");
    } catch {
      setError("Connexion impossible. Votre demande n'est pas partie, réessayez.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (withdrawal) setStep("confirm");
    else send();
  }

  const recap = (
    <dl className="mt-5 space-y-2 break-words text-paper/80">
      {[
        ["Nom", `${form.firstName} ${form.lastName}`],
        ["Commande", form.orderNumber],
        ["Produits", form.products || (withdrawal ? "Toute la commande" : "")],
        ["Problème", form.message],
        ["E-mail", form.email],
      ].map(([label, value]) => value && (
        <div key={label}><dt className="inline text-fog">{label} : </dt><dd className="inline whitespace-pre-wrap">{value}</dd></div>
      ))}
    </dl>
  );

  if (result) {
    return (
      <div ref={cardRef} tabIndex={-1} className={cardClass}>
        <h2 className="font-display text-2xl text-paper">{withdrawal ? "Votre rétractation est enregistrée." : "Votre signalement est enregistré."}</h2>
        <p className="mt-3 text-paper/80">
          Référence <strong>{result.reference}</strong>, reçue le {formatParisDateTime(new Date(result.createdAt))}.
        </p>
        {result.ackSent ? (
          <p className="mt-3 text-paper/80">Un accusé de réception vient de partir à {form.email}. Pensez à regarder vos courriers indésirables.</p>
        ) : (
          <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-paper">
            L&apos;e-mail n&apos;a pas pu partir, mais votre demande est bien enregistrée. Gardez une capture ou une impression de cette page.
          </p>
        )}
        {withdrawal && <p className="mt-5 text-paper/80">{WITHDRAWAL_STATEMENT}</p>}
        {recap}
        <div className="mt-6 space-y-3 border-t border-line pt-6 text-sm text-paper/75">
          {withdrawal
            ? WITHDRAWAL_NEXT_STEPS.map((text) => <p key={text}>{text}</p>)
            : <p>Gardez le produit et son emballage. Nous revenons vers vous pour la suite. Ne renvoyez rien avant notre réponse.</p>}
        </div>
        <Button variant="secondary" className="mt-6 print:hidden" onClick={() => window.print()}>Imprimer</Button>
      </div>
    );
  }

  const errorBox = error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-700">{error}</p>;

  if (step === "confirm") {
    return (
      <div ref={cardRef} tabIndex={-1} className={cardClass}>
        <p className="text-sm text-fog">Étape 2 sur 2</p>
        <h2 className="mt-1 font-display text-2xl text-paper">Vérifiez votre déclaration</h2>
        <p className="mt-4 text-paper/80">{WITHDRAWAL_STATEMENT}</p>
        {recap}
        <div className="mt-6 space-y-4">
          {errorBox}
          <Button onClick={send} disabled={loading} className="w-full" size="lg">{loading ? "Envoi en cours…" : "Confirmer la rétractation"}</Button>
          <Button variant="secondary" onClick={() => { setError(""); setStep("form"); }} disabled={loading} className="w-full">Modifier</Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={cardRef} tabIndex={-1} className={cardClass}>
      <form onSubmit={submit} className="space-y-5">
        {withdrawal && <p className="text-sm text-fog">Étape 1 sur 2</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block"><span className={labelClass}>Prénom</span><input {...field("firstName")} required maxLength={80} autoComplete="given-name" /></label>
          <label className="block"><span className={labelClass}>Nom</span><input {...field("lastName")} required maxLength={80} autoComplete="family-name" /></label>
        </div>
        <label className="block">
          <span className={labelClass}>Numéro de commande</span>
          <input {...field("orderNumber")} required maxLength={60} autoComplete="off" autoCapitalize="characters" placeholder="CT-2026-…" />
          <span className="mt-1.5 block text-xs text-fog">Il figure dans l&apos;e-mail de confirmation. Vous ne l&apos;avez plus ? Indiquez la date de commande.</span>
        </label>
        <label className="block">
          <span className={labelClass}>E-mail où recevoir l&apos;accusé de réception</span>
          <input type="email" {...field("email")} required maxLength={200} autoComplete="email" />
        </label>
        <label className="block">
          <span className={labelClass}>{withdrawal ? "Produits concernés, si ce n'est pas toute la commande (facultatif)" : "Produit concerné (facultatif)"}</span>
          <input {...field("products")} maxLength={500} />
        </label>
        {!withdrawal && (
          <label className="block">
            <span className={labelClass}>Que se passe-t-il ?</span>
            <textarea {...field("message")} required maxLength={2000} rows={5} placeholder="Colis abîmé, panne, mauvais produit…" />
          </label>
        )}
        {errorBox}
        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {withdrawal ? "Continuer" : loading ? "Envoi en cours…" : "Envoyer le signalement"}
        </Button>
      </form>
    </div>
  );
}
