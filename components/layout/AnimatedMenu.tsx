"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { Phone, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { COMPANY, phoneHref } from "@/lib/company";

const LINKS = [
  { href: "/produits", label: "Bornes de recharge" },
  { href: "/simulateur", label: "Simulateur" },
  { href: "/guides", label: "Conseils" },
  { href: "/installation", label: "Installation" },
  { href: "/contact", label: "Contact" },
];

export default function AnimatedMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const timeline = useRef<gsap.core.Timeline>();

  useEffect(() => {
    const ctx = gsap.context(() => {
      timeline.current = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out" } })
        .set(panelRef.current, { autoAlpha: 1 })
        .fromTo(panelRef.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.5 })
        .from("[data-item]", { y: 32, opacity: 0, duration: 0.45, stagger: 0.05 }, "-=0.25");
    }, panelRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tl = timeline.current;
    if (!tl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!open) {
      if (reduced) tl.progress(0).pause();
      // Fermeture rapide : la page demandée ne doit pas attendre derrière le menu.
      else tl.timeScale(6).reverse();
      return;
    }
    if (reduced) tl.progress(1);
    else tl.timeScale(1).play();

    const trigger = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="invisible fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ink px-6 pb-8 pt-24 lg:hidden"
    >
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Fermer le menu" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center text-paper">
        <X size={26} strokeWidth={1.7} />
      </button>
      <nav aria-label="Menu principal" className="flex flex-1 flex-col justify-center gap-1">
        {LINKS.map((link) => (
          <Link key={link.href} data-item href={link.href} onClick={onClose} className="py-2.5 font-display text-3xl font-semibold tracking-tight text-paper">
            {link.label}
          </Link>
        ))}
      </nav>
      <div data-item className="mt-8 grid gap-3 border-t border-line pt-6">
        <ButtonLink href="/produits" onClick={onClose} size="lg">Acheter une borne</ButtonLink>
        <a href={phoneHref()} className="flex min-h-11 items-center justify-center gap-2 font-medium text-paper"><Phone size={18} className="text-charge" /> {COMPANY.phone}</a>
      </div>
    </div>
  );
}
