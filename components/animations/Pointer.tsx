"use client";

import { useEffect } from "react";

/**
 * Réactions au curseur (souris uniquement, jamais au doigt) :
 *  - .btn-wave   : le bouton est légèrement attiré par le curseur
 *  - data-tilt   : la carte s'incline vers le curseur
 *  - data-glow   : un halo suit le curseur (voir globals.css)
 * On n'écrit que des propriétés CSS ; les transitions sont dans globals.css.
 */
export default function Pointer() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let button: HTMLElement | null = null;
    let card: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent;

    const position = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { x: (last.clientX - r.left) / r.width, y: (last.clientY - r.top) / r.height, r };
    };

    const update = () => {
      frame = 0;
      const target = last.target as Element | null;
      const nextButton = target?.closest?.<HTMLElement>(".btn-wave:not(:disabled)") ?? null;
      const nextCard = target?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      const glow = target?.closest?.<HTMLElement>("[data-glow]");

      if (button && button !== nextButton) button.style.removeProperty("translate");
      if (card && card !== nextCard) card.style.removeProperty("transform");
      button = nextButton;
      card = nextCard;

      if (button) {
        const { x, y } = position(button);
        button.style.translate = `${((x - 0.5) * 10).toFixed(1)}px ${((y - 0.5) * 8).toFixed(1)}px`;
      }
      if (card) {
        const { x, y } = position(card);
        card.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 7).toFixed(2)}deg) rotateY(${((x - 0.5) * 7).toFixed(2)}deg)`;
      }
      if (glow) {
        const { x, y, r } = position(glow);
        glow.style.setProperty("--mx", `${(x * r.width).toFixed(0)}px`);
        glow.style.setProperty("--my", `${(y * r.height).toFixed(0)}px`);
      }
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      button?.style.removeProperty("translate");
      card?.style.removeProperty("transform");
      button = card = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);

  return null;
}
