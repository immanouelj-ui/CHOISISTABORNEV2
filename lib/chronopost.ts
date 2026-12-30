/**
 * Relais Pickup : service web officiel de Chronopost (serveur uniquement).
 * Identifiants dans la table Supabase « private_settings », illisible par le public :
 * chronopost_account_number (8 chiffres) et chronopost_password (6 chiffres).
 */
import { prisma } from "@/lib/prisma";
import type { Relay } from "@/lib/relay";

const ENDPOINT = "https://ws.chronopost.fr/recherchebt-ws-cxf/PointRelaisServiceWS";
const NAMESPACE = "http://cxf.rechercheBt.soap.chronopost.fr/";
/** Poids maximum accepté par un relais Pickup. */
const MAX_WEIGHT_GRAMS = 20000;
/** Les casiers automatiques sont écartés : un carton de borne risque de ne pas y entrer. */
const LOCKER = /^consigne/i;
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

async function credentials() {
  const rows = await prisma.privateSetting.findMany({ where: { key: { in: ["chronopost_account_number", "chronopost_password"] } } });
  const value = (key: string) => rows.find((row) => row.key === key)?.value.trim() || "";
  const accountNumber = value("chronopost_account_number");
  const password = value("chronopost_password");
  return accountNumber && password ? { accountNumber, password } : null;
}

/** Sans identifiants, le point relais n'est pas proposé au client. */
export async function isRelayEnabled() {
  try {
    return (await credentials()) !== null;
  } catch (error) {
    console.error("Chronopost settings error:", error);
    return false;
  }
}

const encode = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (value: string) =>
  value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&");
const read = (xml: string, tag: string) => {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(xml);
  return match ? decode(match[1]).trim() : "";
};

async function call(operation: string, params: Record<string, string>) {
  const account = await credentials();
  if (!account) throw new Error("Chronopost : identifiants absents de private_settings");
  const fields = Object.entries({ ...account, ...params })
    .map(([key, value]) => `<${key}>${encode(value)}</${key}>`)
    .join("");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: '""' },
    body: `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:cxf="${NAMESPACE}"><soapenv:Body><cxf:${operation}>${fields}</cxf:${operation}></soapenv:Body></soapenv:Envelope>`,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const xml = await response.text();
  const errorCode = read(xml, "errorCode");
  if (!response.ok || errorCode !== "0") {
    throw new Error(`Chronopost ${operation}: HTTP ${response.status}, code ${errorCode || "?"} ${read(xml, "errorMessage") || read(xml, "faultstring")}`);
  }
  return [...xml.matchAll(/<listePointRelais>([\s\S]*?)<\/listePointRelais>/g)].map((match) => toRelay(match[1]));
}

/** « 09:00-12:00 12:00-22:00 » devient « 09:00-22:00 ». */
const formatHours = (value: string) =>
  value
    .split(/\s+/)
    .filter((slot) => slot && slot !== "00:00-00:00")
    .sort()
    .join(" ")
    .replace(/-(\d\d:\d\d) \1-/g, "-");

function toRelay(xml: string): Relay {
  const hours = [...xml.matchAll(/<horairesAsString>([^<]*)<\/horairesAsString>\s*<jour>(\d)<\/jour>/g)]
    .map(([, value, day]) => ({ day: Number(day), value: formatHours(value) }))
    .sort((a, b) => a.day - b.day)
    .map(({ day, value }) => `${DAYS[day - 1]} ${value || "fermé"}`);
  return {
    id: read(xml, "identifiant"),
    name: read(xml, "nom"),
    street: [read(xml, "adresse1"), read(xml, "adresse2"), read(xml, "adresse3")].filter(Boolean).join(", "),
    postalCode: read(xml, "codePostal"),
    city: read(xml, "localite"),
    lat: Number(read(xml, "coordGeolocalisationLatitude")),
    lon: Number(read(xml, "coordGeolocalisationLongitude")),
    distance: Number(read(xml, "distanceEnMetre")) || 0,
    hours,
  };
}

async function cityOf(postalCode: string) {
  const response = await fetch(`https://data.geopf.fr/geocodage/search?q=${postalCode}&type=municipality&postcode=${postalCode}&limit=1`, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) throw new Error(`Géocodage : HTTP ${response.status}`);
  const data = (await response.json()) as { features?: { properties?: { city?: string } }[] };
  return data.features?.[0]?.properties?.city ?? "";
}

export async function searchRelays(input: { address: string; postalCode: string; city: string }) {
  const [year, month, day] = new Date().toISOString().slice(0, 10).split("-");
  // Chronopost exige une ville : on la retrouve quand le client ne donne qu'un code postal.
  const city = input.city || (await cityOf(input.postalCode));
  if (!city) return [];
  const relays = await call("recherchePointChronopostInter", {
    address: input.address,
    zipCode: input.postalCode,
    city,
    countryCode: "FR",
    type: "P",
    productCode: "86",
    service: "T",
    weight: String(MAX_WEIGHT_GRAMS),
    shippingDate: `${day}/${month}/${year}`,
    maxPointChronopost: "20",
    maxDistanceSearch: "40",
    holidayTolerant: "1",
    language: "FR",
    version: "2.0",
  });
  return relays
    .filter((relay) => relay.id && relay.name && !LOCKER.test(relay.name))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);
}

/** Relit le relais chez Chronopost : le navigateur n'envoie que son identifiant. */
export async function getRelay(id: string) {
  const relays = await call("rechercheDetailPointChronopost", { identifiant: id });
  return relays.find((relay) => relay.id === id) ?? null;
}
