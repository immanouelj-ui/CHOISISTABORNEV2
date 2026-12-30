"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Relay } from "@/lib/relay";

const TILES =
  "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}";

const pin = (index: number, selected: boolean) =>
  L.divIcon({
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    html: `<span class="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-sm font-semibold text-white shadow-lg ${selected ? "bg-paper" : "bg-charge"}">${index + 1}</span>`,
  });

export default function RelayMap({ relays, selectedId, onSelect }: { relays: Relay[]; selectedId: string; onSelect: (relay: Relay) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markers = useRef<L.Marker[]>([]);
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    // Pas de zoom à la molette : la page doit pouvoir défiler au-dessus de la carte.
    const instance = L.map(container.current!, { scrollWheelZoom: false });
    L.tileLayer(TILES, { maxZoom: 18, attribution: "© IGN" }).addTo(instance);
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    markers.current = relays.map((relay, index) =>
      L.marker([relay.lat, relay.lon], { icon: pin(index, false), title: relay.name, alt: relay.name })
        .on("click", () => select.current(relay))
        .addTo(instance),
    );
    if (relays.length > 0) {
      instance.fitBounds(L.latLngBounds(relays.map((relay) => [relay.lat, relay.lon] as [number, number])), { padding: [36, 36], maxZoom: 16 });
    }
    return () => markers.current.forEach((marker) => marker.remove());
  }, [relays]);

  useEffect(() => {
    relays.forEach((relay, index) => {
      markers.current[index]?.setIcon(pin(index, relay.id === selectedId)).setZIndexOffset(relay.id === selectedId ? 1000 : 0);
    });
  }, [relays, selectedId]);

  return <div ref={container} role="region" aria-label="Carte des points relais" className="isolate h-64 w-full overflow-hidden rounded-2xl border border-line md:h-80" />;
}
