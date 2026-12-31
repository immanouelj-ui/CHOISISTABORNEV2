import type { Metadata } from "next";
import PasswordShell from "../PasswordShell";
import ForgotForm from "./ForgotForm";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPasswordPage({ searchParams }: { searchParams: { lien?: string } }) {
  return (
    <PasswordShell title="Mot de passe oublié" intro="Indiquez votre e-mail : nous vous envoyons un lien pour choisir un nouveau mot de passe.">
      <ForgotForm expired={searchParams.lien === "expire"} />
    </PasswordShell>
  );
}
