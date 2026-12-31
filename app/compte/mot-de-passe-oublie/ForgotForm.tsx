"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { errorClass, fieldClass } from "../PasswordShell";

export default function ForgotForm({ expired }: { expired: boolean }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(expired ? "Ce lien n'est plus valable. Demandez-en un nouveau." : "");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok) setSent(true);
      else setError((await response.json()).error ?? "Une erreur est survenue.");
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h2 className="font-display text-2xl text-paper">Regardez vos e-mails</h2>
        <p className="mt-3 break-words text-paper/70">
          Si un compte existe pour <strong className="text-paper">{email}</strong>, le lien vient de partir. Il est valable 1 heure.
        </p>
        <p className="mt-3 text-paper/70">Rien reçu après quelques minutes ? Vérifiez vos courriers indésirables.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-6 min-h-11 text-sm text-paper underline underline-offset-4">
          Utiliser une autre adresse
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm text-paper/70">E-mail</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required maxLength={160} className={fieldClass} placeholder="vous@exemple.fr" />
      </label>
      {error && <p role="alert" className={errorClass}>{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Veuillez patienter…" : "Recevoir le lien"}
      </Button>
      <Link href="/compte" className="flex min-h-11 items-center justify-center text-sm text-paper/70 underline underline-offset-4">
        Retour à la connexion
      </Link>
    </form>
  );
}
