import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center bg-ink px-6 pb-16 pt-32 md:px-12">
      <div className="mx-auto w-full max-w-content">
        <h1 className="max-w-2xl font-display text-display-2 font-semibold text-paper">Cette page n&apos;existe pas</h1>
        <p className="mt-5 max-w-xl text-paper/75">Le lien est peut-être ancien, ou l&apos;adresse contient une erreur.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/produits">Voir les bornes</ButtonLink>
          <ButtonLink href="/guides" variant="secondary">Chercher un guide</ButtonLink>
        </div>
      </div>
    </div>
  );
}
