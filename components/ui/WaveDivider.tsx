"use client";

import { gsap } from "gsap";
import { useGsapContext } from "@/components/animations/useGsapContext";

const BACK = "M0 40 C150 0 350 80 600 40 S1050 0 1200 40 S1650 80 1800 40 S2250 0 2400 40 V100 H0 Z";
const FRONT = "M0 58 C200 90 400 26 600 58 S1000 90 1200 58 S1600 26 1800 58 S2200 90 2400 58 V100 H0 Z";

/** Crête de vague entre deux sections : elle glisse au rythme du défilement. */
export default function WaveDivider({ className = "text-night" }: { className?: string }) {
  const ref = useGsapContext<HTMLDivElement>(({ reduced }) => {
    if (reduced) return;
    const scrollTrigger = { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.8 };
    gsap.fromTo("[data-back]", { xPercent: -8 }, { xPercent: -34, ease: "none", scrollTrigger });
    // La vague se gonfle en entrant à l'écran.
    gsap.fromTo("svg", { scaleY: 0.35, transformOrigin: "50% 100%" }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 60%", scrub: 0.8 } });
    gsap.fromTo("[data-front]", { xPercent: -42 }, { xPercent: -14, ease: "none", scrollTrigger });
  });

  return (
    <div ref={ref} aria-hidden="true" className={`relative -mb-px h-14 overflow-hidden md:h-24 ${className}`}>
      <svg data-back viewBox="0 0 2400 100" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] text-charge" fill="currentColor"><path d={BACK} /></svg>
      <svg data-front viewBox="0 0 2400 100" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%]" fill="currentColor"><path d={FRONT} /></svg>
    </div>
  );
}
