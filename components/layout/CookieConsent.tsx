"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const STORAGE_KEY = "ctb-cookie-consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function choose(value: "accepted" | "refused") {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // navigation privée ou stockage bloqué : on masque simplement le bandeau
    }
    window.dispatchEvent(new Event("ctb-cookie-consent-change"));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed inset-x-3 bottom-[calc(0.75rem+var(--buy-bar,0px))] z-[60] rounded-2xl border border-line bg-ink-soft p-4 shadow-xl transition-[bottom] duration-500 ease-premium sm:right-auto sm:max-w-sm lg:bottom-5 lg:left-5"
    >
      <p className="text-sm text-paper/80">
        Avec votre accord, nous utilisons des cookies de mesure d&apos;audience.{" "}
        <Link href="/cookies" className="underline underline-offset-4 hover:text-paper">
          En savoir plus
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" className="min-h-11 flex-1" onClick={() => choose("accepted")}>Accepter</Button>
        <Button size="sm" variant="secondary" className="min-h-11 flex-1" onClick={() => choose("refused")}>Refuser</Button>
      </div>
    </div>
  );
}
