"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ArrowLeft, Check } from "lucide-react";
import { clsx } from "clsx";
import type { ProductDTO } from "@/lib/types";
import { connectivityLabel, formatPrice } from "@/lib/types";
import { chargeTime } from "@/lib/charge-time";
import { ButtonLink } from "@/components/ui/Button";

type Answers = {
  car: string;
  kmPerDay: string;
  location: string;
  meter: string;
  connected: string;
};

const HYBRID = "Hybride rechargeable";
const THREE_PHASE = "Triphasé";

const STEPS: { key: keyof Answers; title: string; help?: string; options: string[] }[] = [
  { key: "car", title: "Quelle voiture conduisez-vous ?", options: ["Citadine électrique", "Berline ou SUV électrique", HYBRID] },
  { key: "kmPerDay", title: "Combien de kilomètres par jour ?", options: ["Moins de 30 km", "30 à 80 km", "Plus de 80 km"] },
  { key: "location", title: "Où installez-vous votre borne ?", options: ["Garage intérieur", "Extérieur ou façade", "Copropriété"] },
  { key: "meter", title: "Quel est votre compteur ?", help: "C'est écrit sur votre facture d'électricité ou sur l'écran du compteur Linky. La plupart des maisons sont en monophasé.", options: ["Monophasé", THREE_PHASE, "Je ne sais pas"] },
  { key: "connected", title: "Souhaitez-vous piloter la borne depuis votre téléphone ?", options: ["Oui, avec une application", "Peu importe", "Non, le plus simple possible"] },
];

// Énergie à récupérer chaque soir, pour environ 18 kWh aux 100 km.
const DAILY_KWH: Record<string, number> = { "Moins de 30 km": 5.4, "30 à 80 km": 14.4, "Plus de 80 km": 21.6 };

const idealPower = (a: Answers) => (a.meter === THREE_PHASE && a.car !== HYBRID ? 22 : 7.4);

function recommend(answers: Answers, products: ProductDTO[]): ProductDTO | null {
  const power = idealPower(answers);
  const wantsConnected = answers.connected.startsWith("Oui");
  const wantsSimple = answers.connected.startsWith("Non");

  const scored = products
    .filter((p) => p.powerKw)
    .map((p) => {
      let score = -Math.abs((p.powerKw ?? 0) - power);
      // Une borne triphasée ne se branche pas sur un compteur monophasé.
      if (answers.meter !== THREE_PHASE && p.phase === "triphase") score -= 50;
      if (wantsConnected && p.connectivity !== "none") score += 2;
      if (wantsSimple && p.connectivity === "none") score += 2;
      if (answers.location === "Copropriété" && p.category.slug === "bornes-professionnelles") score += 1;
      if (answers.location === "Extérieur ou façade" && p.installation !== "interieur") score += 1;
      // Ne pas recommander une borne en rupture tant qu'une autre convient.
      if (p.stock <= 0) score -= 20;
      return { p, score };
    });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.p ?? null;
}

function reasons(a: Answers, p: ProductDTO): string[] {
  const power = p.powerKw ?? 7.4;
  // La plupart des voitures plafonnent à 11 kW, les hybrides à 7,4 kW.
  const usable = Math.min(power, a.car === HYBRID ? 7.4 : 11);
  const list = [
    a.meter === THREE_PHASE && power > 7.4
      ? "Elle exploite votre compteur triphasé. La plupart des voitures plafonnent à 11 kW : la borne s'y adapte."
      : "Elle fonctionne en monophasé, l'installation de la plupart des maisons.",
    `Vos trajets quotidiens se rechargent en ${chargeTime(DAILY_KWH[a.kmPerDay] ?? 14.4, usable)} environ.`,
  ];
  if (a.meter === "Je ne sais pas") list.push("Nous vérifions votre compteur et votre abonnement avant toute installation.");
  if (a.location === "Copropriété") list.push("En copropriété, prévenez votre syndic avant les travaux.");
  if (a.connected.startsWith("Oui") && p.connectivity !== "none") list.push(`Elle est connectée : ${connectivityLabel[p.connectivity] ?? p.connectivity}.`);
  return list;
}

export default function Simulator({ products }: { products: ProductDTO[] }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [done, setDone] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const animateOut = (onComplete: () => void, direction = 1) => {
    // Un double clic ne doit pas sauter une question.
    if (busy.current) return;
    busy.current = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(panelRef.current, {
      opacity: 0,
      x: reduced ? 0 : -30 * direction,
      duration: reduced ? 0.01 : 0.25,
      ease: "power2.in",
      onComplete: () => {
        busy.current = false;
        onComplete();
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, x: reduced ? 0 : 30 * direction },
          { opacity: 1, x: 0, duration: reduced ? 0.01 : 0.45, ease: "power2.out" },
        );
      },
    });
  };

  const selectOption = (key: keyof Answers, value: string) => {
    if (busy.current) return;
    setAnswers({ ...answers, [key]: value });
    animateOut(() => {
      if (stepIndex < STEPS.length - 1) {
        setStepIndex((i) => i + 1);
      } else {
        setDone(true);
      }
    });
  };

  const goBack = () => animateOut(() => setStepIndex((i) => Math.max(0, i - 1)), -1);

  if (done) {
    const complete = answers as Answers;
    const product = recommend(complete, products);
    return (
      <RevealResult
        product={product}
        reasons={product ? reasons(complete, product) : []}
        onRestart={() => { setAnswers({}); setStepIndex(0); setDone(false); }}
      />
    );
  }

  const step = STEPS[stepIndex];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-10">
        <p className="mb-3 text-sm text-fog" aria-live="polite">Question {stepIndex + 1} sur {STEPS.length}</p>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-ink-raised">
          <div className="h-full origin-left rounded-full bg-charge transition-transform duration-700 ease-premium" style={{ transform: `scaleX(${(stepIndex + 1) / STEPS.length})` }} />
        </div>
      </div>
      <div ref={panelRef}>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-paper md:text-3xl">{step.title}</h2>
        {step.help && <p className="mt-3 text-sm leading-6 text-paper/70">{step.help}</p>}
        <div className="mt-7 space-y-3">
          {step.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => selectOption(step.key, opt)}
              className={clsx("btn-wave btn-wave-secondary w-full rounded-2xl border bg-ink-soft px-6 py-5 text-left font-medium text-paper", answers[step.key] === opt ? "border-charge" : "border-line")}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      {stepIndex > 0 && (
        <button type="button" onClick={goBack} className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-paper/80 hover:text-paper">
          <ArrowLeft size={16} aria-hidden="true" /> Question précédente
        </button>
      )}
    </div>
  );
}

function RevealResult({ product, reasons, onRestart }: { product: ProductDTO | null; reasons: string[]; onRestart: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(
      ref.current,
      { opacity: 0, y: reduced ? 0 : 40, scale: reduced ? 1 : 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: reduced ? 0.01 : 0.9, ease: "power3.out" },
    );
  }, []);

  if (!product) {
    return <p className="text-paper/70">Aucune recommandation disponible pour le moment.</p>;
  }

  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];

  return (
    <div ref={ref} className="mx-auto grid max-w-5xl items-center gap-8 overflow-hidden rounded-3xl border border-line bg-ink-soft p-6 md:grid-cols-2 md:gap-12 md:p-10">
      {main && (
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
          <Image src={main.url} alt={main.alt} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-contain p-4" />
        </div>
      )}
      <div>
        <p className="text-sm font-medium text-charge">Notre recommandation</p>
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-paper md:text-3xl">{product.name}</h2>
        <p className="mt-3 font-display text-2xl font-semibold text-paper">{formatPrice(product.price)} <span className="text-sm font-normal text-fog">TTC</span></p>
        <ul className="mt-6 space-y-3 text-sm leading-6 text-paper/80">
          {reasons.map((r) => <li key={r} className="flex gap-3"><Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-charge" />{r}</li>)}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/produits/${product.slug}`}>Voir la fiche</ButtonLink>
          <ButtonLink href={`/installation?produit=${product.slug}#devis`} variant="secondary">Devis avec pose</ButtonLink>
        </div>
        <button type="button" onClick={onRestart} className="mt-5 min-h-11 text-sm text-paper/75 underline underline-offset-4 hover:text-paper">Recommencer</button>
      </div>
    </div>
  );
}
