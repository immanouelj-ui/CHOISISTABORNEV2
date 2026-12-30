"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { searchAddress, type AddressMatch } from "@/lib/address";

export type AddressValue = { line1: string; postalCode: string; city: string };

/** Adresse avec suggestions pendant la saisie. Tout reste modifiable à la main. */
export default function AddressFields({
  value,
  onChange,
  autoCompletePrefix,
  label = "Adresse",
}: {
  value: AddressValue;
  onChange: (value: AddressValue) => void;
  autoCompletePrefix: "shipping" | "billing";
  label?: string;
}) {
  const listId = useId();
  const [matches, setMatches] = useState<AddressMatch[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Seule la frappe du client lance une recherche, pas le remplissage par une suggestion.
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (query.trim().length < 4) {
      setMatches([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const found = await searchAddress(query, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setMatches(found ?? []);
      setActive(-1);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function choose(match: AddressMatch) {
    onChange({ line1: match.line1, postalCode: match.postalCode, city: match.city });
    setQuery("");
    setMatches([]);
    setOpen(false);
    input.current?.focus();
  }

  const visible = open && matches.length > 0;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="relative md:col-span-2">
        <label>
          {label} <span className="text-xs text-fog">(commencez à écrire, puis choisissez)</span>
          <input
            ref={input}
            required
            role="combobox"
            aria-expanded={visible}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={visible && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete={`${autoCompletePrefix} address-line1`}
            value={value.line1}
            onChange={(e) => {
              onChange({ ...value, line1: e.target.value });
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => {
              if (!visible) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const step = e.key === "ArrowDown" ? 1 : -1;
                setActive((current) => (current + step + matches.length) % matches.length);
              } else if (e.key === "Enter" && active >= 0) {
                e.preventDefault();
                choose(matches[active]);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            className="checkout-input"
          />
        </label>
        <ul id={listId} role="listbox" aria-label="Adresses proposées" hidden={!visible} className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          {matches.map((match, index) => (
            <li
              key={match.label}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              // Avant le « blur » du champ, qui fermerait la liste.
              onMouseDown={(e) => {
                e.preventDefault();
                choose(match);
              }}
              className={`flex cursor-pointer items-start gap-3 px-4 py-3 text-sm text-paper hover:bg-charge-dim ${index === active ? "bg-charge-dim" : ""}`}
            >
              <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-charge" />
              {match.label}
            </li>
          ))}
        </ul>
      </div>
      <label>Code postal<input required inputMode="numeric" pattern="[0-9]{5}" title="5 chiffres" autoComplete={`${autoCompletePrefix} postal-code`} value={value.postalCode} onChange={(e) => onChange({ ...value, postalCode: e.target.value })} className="checkout-input" /></label>
      <label>Ville<input required autoComplete={`${autoCompletePrefix} address-level2`} value={value.city} onChange={(e) => onChange({ ...value, city: e.target.value })} className="checkout-input" /></label>
    </div>
  );
}
