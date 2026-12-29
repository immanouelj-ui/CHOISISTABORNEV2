"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Animations au défilement de tout le site, pilotées par des attributs :
 *  - data-reveal        : le bloc monte et apparaît
 *  - data-reveal-group  : ses enfants apparaissent l'un après l'autre
 *  - data-draw          : un trait se dessine de gauche à droite
 *  - h2                 : le titre se dévoile derrière un cache
 *  - data-parallax      : la photo glisse moins vite que son cadre
 *  - data-stage         : la photo s'ouvre jusqu'à occuper toute la largeur
 *  - data-curtain       : la section s'élargit jusqu'aux bords de l'écran
 *  - data-progress      : barre de lecture en haut de la page
 *  - .btn-wave-primary  : la vague du bouton se soulève une fois à son arrivée
 *
 * Rien n'est masqué en CSS : sans JavaScript, ou pour ce qui est déjà à l'écran,
 * le contenu reste visible.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.querySelector("main");
    if (!root) return;
    const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.92;

    const ctx = gsap.context(() => {
      root.querySelectorAll("[data-reveal]").forEach((el) => {
        if (!below(el)) return;
        gsap.from(el, {
          y: 36,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      root.querySelectorAll("[data-reveal-group]").forEach((group) => {
        if (!below(group)) return;
        gsap.from(group.children, {
          y: 32,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "transform,opacity,visibility",
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
        });
      });

      root.querySelectorAll("h2").forEach((el) => {
        if (!below(el) || el.closest("[data-reveal], [data-reveal-group], [data-pg-text]")) return;
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)", y: 30 },
          {
            // Marges négatives : les jambages et les accents ne sont pas coupés.
            clipPath: "inset(-15% -5% -25% -5%)",
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "clipPath,transform",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          },
        );
      });

      root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
        const frame = el.parentElement;
        if (!frame) return;
        // Photo déjà à l'écran : elle part de sa position exacte, sans saut.
        const first = !below(frame);
        gsap.fromTo(
          el,
          { yPercent: first ? 0 : -6 },
          { yPercent: 6, ease: "none", scrollTrigger: { trigger: frame, start: first ? 0 : "top bottom", end: "bottom top", scrub: true } },
        );
      });

      root.querySelectorAll("[data-stage]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(10% 12% 10% 12% round 2rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 2rem)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: 0.5 } },
        );
      });

      root.querySelectorAll("[data-curtain]").forEach((el) => {
        if (!below(el)) return;
        gsap.fromTo(
          el,
          { clipPath: "inset(0% 5% 0% 5% round 3rem)" },
          { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 40%", scrub: 0.5 } },
        );
      });

      root.querySelectorAll("[data-progress]").forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: 0, end: "bottom bottom", scrub: 0.3 } });
      });

      root.querySelectorAll("[data-draw]").forEach((el) => {
        gsap.from(el, {
          scaleX: 0,
          transformOrigin: "left center",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 85%", end: "top 45%", scrub: 0.6 },
        });
      });

      document.querySelectorAll<HTMLElement>(".btn-wave-primary").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 95%",
          once: true,
          onEnter: () =>
            gsap
              .timeline({ delay: 0.35, onComplete: () => el.style.removeProperty("--wave-level") })
              .to(el, { "--wave-level": "45%", duration: 0.6, ease: "power2.out" })
              .to(el, { "--wave-level": "78%", duration: 0.9, ease: "sine.inOut" }),
        });
      });
    }, root);

    // Les polices et les images peuvent décaler la page après le premier calcul.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => ctx.revert();
  }, [pathname]);

  return null;
}
