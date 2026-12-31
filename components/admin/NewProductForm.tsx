"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Check, Field, NumberField, Section, Select, TextArea } from "@/components/admin/fields";
import { CABLE_CATEGORY, CABLE_TYPES } from "@/lib/cables";
import { CONNECTORS, IMAGE_SLOTS, PHASES, PRODUCT_TYPES } from "@/lib/product-form";
import { internalReference, priceWithoutVat, productSlug } from "@/lib/product-ids";

type Option = { id: string; name: string; slug: string };
const NEW_BRAND = "new";
const DEFAULT_CATEGORY: Record<string, string> = { CHARGER: "bornes-residentielles", ACCESSORY: "supports-accessoires" };

export default function NewProductForm({ brands, categories }: { brands: Option[]; categories: Option[] }) {
  const router = useRouter();
  const defaultCategory = (type: string) => categories.find((c) => c.slug === DEFAULT_CATEGORY[type])?.id ?? categories[0]?.id ?? "";
  const [type, setType] = useState("CHARGER");
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [categoryId, setCategoryId] = useState(defaultCategory("CHARGER"));
  const [price, setPrice] = useState("");
  const [vat, setVat] = useState("20");
  const [connector, setConnector] = useState("");
  const [uploads, setUploads] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const brand = brandId === NEW_BRAND ? newBrand : brands.find((b) => b.id === brandId)?.name ?? "";
  const ready = Boolean(name.trim() && brand.trim());
  const isCable = type === "ACCESSORY" && categories.find((c) => c.id === categoryId)?.slug === CABLE_CATEGORY;
  const priceTTC = Number(price);
  const input = "w-full rounded-xl border border-line bg-ink px-4 py-3 text-base outline-none focus:border-charge";
  const onBusyChange = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));

  function changeType(next: string) {
    setType(next);
    // On ne remplace que la catégorie proposée, pas celle choisie à la main.
    if (categoryId === defaultCategory(type)) setCategoryId(defaultCategory(next));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || uploads > 0) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const form = new FormData(event.currentTarget);
    form.set("publish", submitter?.value === "publish" ? "true" : "false");
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/products/create", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      router.push(`/admin/catalogue?ajoute=${data.id}`);
      router.refresh();
    } catch (err) {
      setError((err instanceof Error && err.message) || "L'article n'a pas été créé. Réessaie.");
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      // La touche Entrée dans un champ ne doit pas mettre l'article en ligne par accident.
      onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault(); }}
      className="space-y-6"
    >
      <Section title="L'article">
        <fieldset className="mb-5 grid grid-cols-2 gap-3">
          <legend className="sr-only">Type d&apos;article</legend>
          {PRODUCT_TYPES.map(([id, label]) => (
            <label key={id} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-center text-sm font-semibold focus-within:ring-2 focus-within:ring-charge ${type === id ? "border-charge bg-charge-dim text-charge-bright" : "border-line"}`}>
              <input type="radio" name="productType" value={id} checked={type === id} onChange={() => changeType(id)} className="sr-only" />
              {label}
            </label>
          ))}
        </fieldset>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm text-paper/70">Nom</span>
            <input name="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Exemple : Borne Marque Modèle 7,4 kW" className={input} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-paper/70">Marque</span>
            <select name="brandId" required value={brandId} onChange={(e) => setBrandId(e.target.value)} className={input}>
              <option value="" disabled>Choisir une marque</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              <option value={NEW_BRAND}>+ Nouvelle marque</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-paper/70">Catégorie</span>
            <select name="categoryId" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={input}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {brandId === NEW_BRAND && (
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm text-paper/70">Nom de la nouvelle marque</span>
              <input name="newBrand" required value={newBrand} onChange={(e) => setNewBrand(e.target.value)} className={input} />
            </label>
          )}
        </div>
        {ready && (
          <dl className="mt-5 grid gap-1 rounded-xl bg-ink-raised p-4 text-sm">
            <dt className="text-paper/70">Créé tout seul</dt>
            <dd className="break-all">Référence boutique : <strong>{internalReference(brand, name)}</strong></dd>
            <dd className="break-all">Adresse de la page : <strong>/produits/{productSlug(brand, name)}</strong></dd>
          </dl>
        )}
      </Section>

      <Section title="Prix et stock">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-paper/70">Prix TTC (€)</span>
            <input type="number" inputMode="decimal" name="priceTTC" required min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={input} />
            {priceTTC > 0 && <span className="mt-1.5 block text-xs text-paper/60">Soit {priceWithoutVat(priceTTC, Number(vat) || 0).toLocaleString("fr-FR", { style: "currency", currency: "EUR" })} HT, calculé tout seul.</span>}
          </label>
          <NumberField name="stock" label="Quantité en stock" value="0" required />
        </div>
      </Section>

      {type === "CHARGER" && (
        <Section title="La borne" hint="Recopie la notice du fabricant. Ces infos s'affichent sur la fiche.">
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField name="powerKw" label="Puissance (kW)" step="0.1" min="0.1" required />
            <Select name="phaseType" label="Alimentation" options={PHASES} placeholder="Choisir" required />
            <label className="block">
              <span className="mb-2 block text-sm text-paper/70">Raccordement à la voiture</span>
              <select name="connectorType" required value={connector} onChange={(e) => setConnector(e.target.value)} className={input}>
                <option value="" disabled>Choisir</option>
                {CONNECTORS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            {connector === "ATTACHED_CABLE" && <NumberField name="cableLengthMeters" label="Longueur du câble (m)" step="0.1" />}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6">
            <Check name="hasWifi" label="Wi-Fi" />
            <Check name="has4G" label="4G" />
            <Check name="hasRfid" label="Badge RFID" />
            <Check name="hasDynamicLoad" label="Gestion dynamique" />
            <Check name="hasSolarMode" label="Mode solaire" />
          </div>
        </Section>
      )}

      {isCable && (
        <Section title="Le câble" hint="Recopie l'étiquette du câble. Il sera proposé tout seul avec les bornes à prise.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Select name="cableType" label="Type de câble" options={CABLE_TYPES.map((t) => [t.id, t.label])} placeholder="Choisir" required />
            <NumberField name="cableLengthMeters" label="Longueur (m)" step="0.1" min="0.1" required />
          </div>
        </Section>
      )}

      <Section title="Photo et description">
        <ImageUploadField name="image0" label={IMAGE_SLOTS[0].label} onBusyChange={onBusyChange} />
        <TextArea name="description" label="Description" rows={6} className="mt-5" hint="Obligatoire pour mettre en ligne. Tu peux la laisser vide dans un brouillon." />
      </Section>

      <details className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
        <summary className="cursor-pointer text-lg font-semibold">Plus d&apos;options (facultatif)</summary>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field name="manufacturerReference" label="Référence du fabricant" hint="Celle écrite sur le carton. Laisse vide si tu ne l'as pas." />
          <Field name="shortDescription" label="Phrase d'accroche" hint="Affichée sous le nom de l'article." />
          <NumberField name="leadTimeDays" label="Délai d'expédition (jours ouvrés)" value="5" required />
          <label className="block">
            <span className="mb-2 block text-sm text-paper/70">TVA (%)</span>
            <input type="number" inputMode="decimal" name="vatRate" min="0" max="100" step="0.1" required value={vat} onChange={(e) => setVat(e.target.value)} className={input} />
          </label>
          {IMAGE_SLOTS.slice(1).map((slot, i) => (
            <ImageUploadField key={slot.label} name={`image${i + 1}`} label={slot.label} onBusyChange={onBusyChange} />
          ))}
        </div>
      </details>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button value="publish" disabled={saving || uploads > 0} className="min-h-12 rounded-xl bg-charge px-6 font-semibold text-ink disabled:opacity-60">
          {uploads > 0 ? "Envoi de la photo…" : saving ? "Création…" : "Mettre en ligne"}
        </button>
        <button value="draft" disabled={saving || uploads > 0} className="min-h-12 rounded-xl border border-line px-6 font-semibold hover:border-charge/50 disabled:opacity-60">Garder en brouillon</button>
        <Link href="/admin/catalogue" className="flex min-h-12 items-center justify-center px-4 text-sm text-paper/70">Annuler</Link>
      </div>
    </form>
  );
}
