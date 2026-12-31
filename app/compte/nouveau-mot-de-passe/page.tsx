import type { Metadata } from "next";
import PasswordShell from "../PasswordShell";
import NewPasswordForm from "./NewPasswordForm";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

export default function NewPasswordPage() {
  return (
    <PasswordShell title="Nouveau mot de passe" intro="Choisissez un mot de passe d'au moins 8 caractères. Vous serez connecté juste après.">
      <NewPasswordForm />
    </PasswordShell>
  );
}
