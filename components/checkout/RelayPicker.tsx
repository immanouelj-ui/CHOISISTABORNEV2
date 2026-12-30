"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { formatDistance, relayAddress, type Relay } from "@/lib/relay";
import type { AddressValue } from "@/components/checkout/AddressFields";

const RelayMap = dynamic(() => import("@/components/checkout/RelayMap"), {
  ssr: false,
  loading: () => <div className="h-64 w-full rounded-2xl bg-ink-raised md:h-80" />,
});

/** Liste et carte des relais Pickup autour de l'adresse du client, ou d'un autre code postal. */
export default function RelayPicker({ address, selected, onSelect }: { address: AddressValue; selected: Relay | null; onSelect: (relay: Relay | null) => void }) {
  const [otherCode, setOtherCode] = useState("");
  const [relays, setRelays] = useState<Relay[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const elsewhere = /^\d{5}$/.test(otherCode);
  const postalCode = elsewhere ? otherCode : address.postalCode.trim();
  const ready = /^\d{5}$/.test(postalCode);
  const search = ready
    ? new URLSearchParams(elsewhere ? { cp: postalCode } : { cp: postalCode, ville: address.city.trim(), adresse: address.line1.trim() }).toString()
    : "";

  useEffect(() => {
    if (!search) {
      setRelays(null);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    // Attend la fin de la saisie de l'adresse avant d'interroger Chronopost.
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/relais?${search}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setRelays(data.relays);
        setStatus("idle");
      } catch (err) {
        if (controller.signal.aborted) return;
        setRelays(null);
        setError((err instanceof Error && err.message) || "La liste des relais ne répond pas.");
        setStatus("error");
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, attempt]);

  // Une nouvelle liste sans le relais choisi annule ce choix : le client doit le voir pour le valider.
  useEffect(() => {
    if (relays && selected && !relays.some((relay) => relay.id === selected.id)) onSelect(null);
  }, [relays, selected, onSelect]);

  // Relais touché sur la carte : l'amène en vue dans la liste, sans faire bouger la page.
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>("input:checked")?.closest("label");
    if (!list.current || !item) return;
    const offset = item.getBoundingClientRect().top - list.current.getBoundingClientRect().top;
    if (offset < 0 || offset + item.offsetHeight > list.current.clientHeight) list.current.scrollTop += offset - 4;
  }, [selected]);

  return (
    <div className="mt-7 border-t border-line pt-7">
      <h3 id="relay-title" className="font-semibold text-paper">Choisissez votre point relais</h3>
      <label className="mt-4 block text-sm">
        Chercher près d&apos;un autre code postal <span className="text-xs text-fog">(facultatif)</span>
        <input inputMode="numeric" maxLength={5} value={otherCode} onChange={(e) => setOtherCode(e.target.value.replace(/\D/g, ""))} className="checkout-input md:max-w-[12rem]" />
      </label>

      <div aria-live="polite" className="mt-5 text-sm text-fog">
        {!ready && "Indiquez votre adresse ci-dessus pour voir les relais proches."}
        {ready && status === "loading" && "Recherche des relais proches…"}
        {status === "idle" && relays?.length === 0 && "Aucun relais trouvé ici. Essayez un autre code postal."}
        {status === "error" && (
          <span className="text-red-700">
            {error}{" "}
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className="font-medium underline underline-offset-4">Réessayer</button>
          </span>
        )}
      </div>

      {ready && relays && relays.length > 0 && (
        <div className={`mt-2 space-y-4 transition-opacity ${status === "loading" ? "opacity-50" : ""}`}>
          <RelayMap relays={relays} selectedId={selected?.id ?? ""} onSelect={onSelect} />
          <div ref={list} role="radiogroup" aria-labelledby="relay-title" className="max-h-96 space-y-3 overflow-y-auto p-1">
            {relays.map((relay, index) => {
              const checked = selected?.id === relay.id;
              return (
                <label key={relay.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${checked ? "border-charge bg-charge-dim" : "border-line"}`}>
                  <input type="radio" name="relay" required value={relay.id} checked={checked} onChange={() => onSelect(relay)} className="mt-1 h-4 w-4 shrink-0 accent-charge" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold text-paper">{index + 1}. {relay.name}</span>
                    <span className="block text-fog">{relayAddress(relay)}</span>
                    {checked && relay.hours.length > 0 && <span className="mt-2 block text-paper/80">{relay.hours.map((line) => <span key={line} className="block">{line}</span>)}</span>}
                  </span>
                  {relay.distance > 0 && <span className="shrink-0 text-sm text-paper">{formatDistance(relay.distance)}</span>}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
