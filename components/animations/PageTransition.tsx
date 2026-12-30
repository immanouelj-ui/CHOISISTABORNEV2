"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";

/** Vague pleine page : `top` et `bottom` en % de la hauteur, `bend` = creux ou bosse du bord. */
const shape = (top: number, bottom: number, bend: number) =>
  `M0 ${top} C25 ${top - bend} 40 ${top + bend} 60 ${top} S85 ${top - bend} 100 ${top} V${bottom} C75 ${bottom + bend} 60 ${bottom - bend} 40 ${bottom} S15 ${bottom + bend} 0 ${bottom} Z`;

const REST = { top: 115, bottom: 115, bend: 0 };

/**
 * Transition entre les pages : une vague monte au clic sur un lien interne puis
 * se retire quand la page suivante est là. Elle accompagne la navigation sans
 * jamais la retarder ni bloquer les clics.
 */
export default function PageTransition() {
  const pathname = usePathname();
  const path = useRef<SVGPathElement>(null);
  const logo = useRef<HTMLParagraphElement>(null);
  const state = useRef({ ...REST });
  const cover = useRef<gsap.core.Timeline | null>(null);
  const leaving = useRef<gsap.core.Timeline | null>(null);
  const safety = useRef<ReturnType<typeof setTimeout>>();

  const draw = () => {
    const { top, bottom, bend } = state.current;
    path.current?.setAttribute("d", shape(top, bottom, bend));
  };

  const reveal = useRef(() => {
    const entering = cover.current;
    if (!entering) return;
    cover.current = null;
    clearTimeout(safety.current);
    const leave = () => {
      leaving.current = gsap
        .timeline({
          onUpdate: draw,
          onComplete: () => {
            Object.assign(state.current, REST);
            draw();
            gsap.set(logo.current, { autoAlpha: 0 });
          },
        })
        .to(logo.current, { autoAlpha: 0, y: -16, duration: 0.2 }, 0)
        .to(state.current, { bottom: -15, duration: 0.6, ease: "power3.inOut" }, 0)
        .to(state.current, { bend: 9, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    };
    // Page déjà prête : on laisse la vague finir de monter avant de la retirer.
    // progress() et non isActive() : une page préchargée arrive avant même le
    // premier pas de l'animation, et le logo restait alors affiché.
    if (entering.progress() < 1) entering.eventCallback("onComplete", leave);
    else leave();
  });

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || cover.current) return;
      const link = (e.target as Element).closest?.("a");
      if (!link || !link.href || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (/^\/(admin|api)(\/|$)/.test(url.pathname) || /\.\w+$/.test(url.pathname)) return;
      if (location.pathname.startsWith("/admin") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      leaving.current?.kill();
      Object.assign(state.current, REST);
      cover.current = gsap.timeline({ onUpdate: draw })
        .to(state.current, { top: -15, duration: 0.42, ease: "power2.inOut" }, 0)
        .to(state.current, { bend: 9, duration: 0.21, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0)
        .fromTo(logo.current, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.22);
      // Connexion coupée ou retour sur la même page : la vague ne reste jamais en place.
      safety.current = setTimeout(() => reveal.current(), 4000);
    };
    const onShow = (e: PageTransitionEvent) => e.persisted && reveal.current();
    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onShow);
      clearTimeout(safety.current);
    };
  }, []);

  useEffect(() => reveal.current(), [pathname]);

  return (
    <div aria-hidden="true" data-page-wave className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full text-charge" fill="currentColor"><path ref={path} /></svg>
      <p ref={logo} className="invisible absolute inset-0 flex items-center justify-center font-display text-3xl tracking-tight text-white md:text-4xl">
        choisista<span className="font-extrabold">borne</span>
      </p>
    </div>
  );
}
