"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { chargeTime } from "@/lib/charge-time";

const BATTERIES = [
  { kwh: 40, label: "Citadine", detail: "40 kWh" },
  { kwh: 60, label: "Compacte", detail: "60 kWh" },
  { kwh: 80, label: "SUV", detail: "80 kWh" },
];
const POWERS = [
  { kw: 3.7, label: "3,7 kW", detail: "Prise renforcée" },
  { kw: 7.4, label: "7,4 kW", detail: "Borne monophasée" },
  { kw: 11, label: "11 kW", detail: "Borne triphasée" },
];
const NIGHT_HOURS = 8;
const W = 320;
const H = 440;

/** Surface de l'eau : une sinusoïde recalculée à chaque image. */
function wavePath(level: number, phase: number, amplitude: number) {
  const top = H - level * H;
  let d = `M0 ${H} L0 ${top.toFixed(1)}`;
  for (let x = 0; x <= W; x += 16) {
    d += ` L${x} ${(top + Math.sin((x / W) * Math.PI * 2.2 + phase) * amplitude).toFixed(1)}`;
  }
  return `${d} L${W} ${H} Z`;
}

function Choice<T extends { label: string; detail: string }>({ legend, name, options, index, onChange }: { legend: string; name: string; options: T[]; index: number; onChange: (i: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-white/80">{legend}</legend>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {options.map((o, i) => (
          <label key={o.label} className="cursor-pointer rounded-2xl border border-white/20 px-3 py-3 transition-colors hover:border-white/60 has-[:checked]:border-white has-[:checked]:bg-white has-[:checked]:text-paper has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white sm:px-4">
            <input type="radio" name={name} className="sr-only" checked={i === index} onChange={() => onChange(i)} />
            <span className="block font-display font-semibold">{o.label}</span>
            <span className="block text-xs opacity-75">{o.detail}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function ChargeTime() {
  const [battery, setBattery] = useState(1);
  const [power, setPower] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const front = useRef<SVGPathElement>(null);
  const back = useRef<SVGPathElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const state = useRef({ level: 0, amplitude: 9 });

  const { kwh } = BATTERIES[battery];
  const { kw } = POWERS[power];
  const time = chargeTime(kwh, kw);
  const overnight = Math.min(1, (NIGHT_HOURS * kw * 0.9) / kwh);
  const target = useRef(overnight);
  target.current = overnight;

  // La vague ne tourne que lorsque la batterie est à l'écran.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let phase = 0;
    const draw = () => {
      const { level, amplitude } = state.current;
      const a = level > 0.99 ? 0 : amplitude;
      front.current?.setAttribute("d", wavePath(level, phase, a));
      back.current?.setAttribute("d", wavePath(Math.min(1, level + 0.02), phase * 0.7 + 2, a * 1.3));
      if (percent.current) percent.current.textContent = `${Math.round(level * 100)} %`;
    };
    if (reduced) {
      state.current.level = target.current;
      draw();
      return;
    }
    const tick = (_: number, delta: number) => { phase += delta * 0.0022; draw(); };
    let started = false;
    draw();
    const observer = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(tick);
      if (!entry.isIntersecting) return;
      gsap.ticker.add(tick);
      if (!started) {
        started = true;
        gsap.to(state.current, { level: target.current, duration: 2.2, ease: "power2.inOut" });
      }
    }, { threshold: 0.25 });
    if (root.current) observer.observe(root.current);
    const current = state.current;
    return () => { observer.disconnect(); gsap.ticker.remove(tick); gsap.killTweensOf(current); };
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const s = state.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      s.level = overnight;
      front.current?.setAttribute("d", wavePath(overnight, 0, 0));
      back.current?.setAttribute("d", wavePath(overnight, 0, 0));
      if (percent.current) percent.current.textContent = `${Math.round(overnight * 100)} %`;
      return;
    }
    gsap.to(s, { level: overnight, duration: 1.1, ease: "power3.out", overwrite: "auto" });
    gsap.fromTo(s, { amplitude: 24 }, { amplitude: 9, duration: 2, ease: "power2.out" });
  }, [overnight]);

  return (
    <section data-glow className="bg-night px-6 py-20 text-white md:px-12 md:py-28" aria-labelledby="temps-de-charge">
      <div ref={root} className="mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <h2 id="temps-de-charge" className="max-w-xl font-display text-display-3 font-semibold">Combien de temps pour recharger chez vous ?</h2>
          <div className="mt-10 max-w-xl space-y-7">
            <Choice legend="Votre voiture" name="batterie" options={BATTERIES} index={battery} onChange={setBattery} />
            <Choice legend="Votre équipement" name="puissance" options={POWERS} index={power} onChange={setPower} />
          </div>
          <div className="mt-10" aria-live="polite">
            <p className="text-sm text-white/75">De 0 à 100 %</p>
            <p className="font-display text-6xl font-semibold tracking-tight md:text-7xl">{time}</p>
          </div>
          <p className="mt-6 max-w-xl text-sm leading-6 text-white/75">
            Estimation avec 10 % de pertes, si la voiture accepte cette puissance.{" "}
            <Link href="/guides/quelle-puissance-pour-une-borne-a-domicile" className="text-white underline underline-offset-4">
              Quelle puissance choisir&nbsp;?
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[13rem] sm:max-w-[16rem] lg:max-w-xs">
          <div aria-hidden="true" className="mx-auto h-4 w-1/3 rounded-t-lg bg-white/25" />
          <div className="relative aspect-[8/11] overflow-hidden rounded-[2.25rem] border-[6px] border-white/25 bg-white/5">
            <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <path ref={back} className="fill-charge/50" />
              <path ref={front} className="fill-charge" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span ref={percent} className="font-display text-5xl font-semibold tabular-nums">{Math.round(overnight * 100)} %</span>
              <span className="mt-1 text-sm text-white/90">après une nuit de {NIGHT_HOURS} h</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
