"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { errorClass, fieldClass } from "../PasswordShell";

export default function NewPasswordForm() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        window.location.assign("/compte");
        return;
      }
      const data = await response.json();
      setError(data.error ?? "Une erreur est survenue.");
      setExpired(Boolean(data.expired));
    } catch {
      setError("Impossible de contacter le serveur.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm text-paper/70">Nouveau mot de passe</span>
        <input type={visible ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} maxLength={72} required className={fieldClass} placeholder="8 caractères minimum" />
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm text-paper/70">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="h-5 w-5" />
        Afficher le mot de passe
      </label>
      {error && (
        <p role="alert" className={errorClass}>
          {error}
          {expired && <Link href="/compte/mot-de-passe-oublie" className="mt-2 block font-semibold underline underline-offset-4">Demander un nouveau lien</Link>}
        </p>
      )}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Veuillez patienter…" : "Enregistrer et me connecter"}
      </Button>
    </form>
  );
}
