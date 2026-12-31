import Link from "next/link";
import { notFound } from "next/navigation";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Check, Field, NumberField, Section, Select, TextArea } from "@/components/admin/fields";
import { requireAdminPage } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { notifiedText } from "@/lib/stock";
import { CONNECTORS, IMAGE_SLOTS, PHASES, PRODUCT_TYPES } from "@/lib/product-form";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ERRORS: Record<string, string> = {
  champs: "Rien n'a été enregistré : vérifie le nom, le prix et le stock.",
  description: "Rien n'a été enregistré : il faut une description pour que l'article soit visible.",
  photo: "Rien n'a été enregistré : une photo ne vient pas du site. Ajoute-la avec le bouton « Ajouter une photo ».",
  stock: "Rien n'a été enregistré : le stock a changé pendant que la fiche était ouverte, sans doute une vente. Voici les valeurs à jour.",
  doublon: "Rien n'a été enregistré : cette référence ou cette adresse de page est déjà prise par un autre article.",
};

/** Garde la valeur actuelle dans la liste, même si elle n'est pas prévue. */
const withCurrent = (options: string[][], value: string) => (options.some(([id]) => id === value) ? options : [...options, [value, value]]);

export default async function EditProductPage({ params, searchParams }: { params: { id: string }; searchParams: { saved?: string; error?: string; prevenus?: string } }) {
  await requireAdminPage();
  const [product, brands, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id: params.id }, include: { images: { orderBy: { order: "asc" } } } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <main className="min-h-screen bg-ink px-4 pb-24 pt-32 text-paper sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin/catalogue" className="text-sm text-paper/60 hover:text-paper">← Stock et articles</Link>
        <h1 className="mt-6 font-display text-display-3 font-semibold">Modifier l&apos;article</h1>
        <p className="mb-8 mt-2 text-paper/60">
          {product.name}{product.isActive && <> · <Link href={`/produits/${product.slug}`} className="underline">Voir la page</Link></>}
        </p>
        {searchParams.saved && <p role="status" className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">C&apos;est enregistré.{Number(searchParams.prevenus) > 0 && ` Retour en stock : ${notifiedText(Number(searchParams.prevenus))}`}</p>}
        {searchParams.error && <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{ERRORS[searchParams.error] ?? "Rien n'a été enregistré. Réessaie dans un instant."}</p>}

        {/* La clé remet les champs à jour avec les valeurs relues en base après un enregistrement. */}
        <form key={product.updatedAt.getTime() + product.stock} action="/api/admin/products/update" method="POST" className="space-y-6">
          <input type="hidden" name="id" value={product.id} />
          <input type="hidden" name="previousStock" value={product.stock} />

          <Section title="Prix et stock">
            <div className="grid gap-5 sm:grid-cols-2">
              <NumberField name="priceTTC" label="Prix TTC (€)" value={product.priceTTC} step="0.01" min="0.01" required hint="Le prix HT est calculé tout seul." />
              <NumberField name="stock" label="Quantité en stock" value={product.stock} required />
              <NumberField name="compareAtPrice" label="Ancien prix barré (€)" value={product.compareAtPrice ?? ""} step="0.01" hint="Le prix le plus bas des 30 derniers jours. Laisse vide sans promotion." />
              <NumberField name="leadTimeDays" label="Délai d'expédition (jours ouvrés)" value={product.leadTimeDays} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6">
              <Check name="isActive" label="Visible sur le site" checked={product.isActive} />
              <Check name="inStock" label="En vente" checked={product.inStock} />
              <Check name="isFeatured" label="Mis en avant" checked={product.isFeatured} />
              <Check name="isBestSeller" label="Notre sélection" checked={product.isBestSeller} />
            </div>
          </Section>

          <Section title="L'article">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="name" label="Nom" value={product.name} required className="sm:col-span-2" />
              <Select name="brandId" label="Marque" value={product.brandId} options={brands.map((x) => [x.id, x.name])} />
              <Select name="categoryId" label="Catégorie" value={product.categoryId} options={categories.map((x) => [x.id, x.name])} />
              <TextArea name="shortDescription" label="Phrase d'accroche" value={product.shortDescription ?? ""} rows={2} className="sm:col-span-2" />
              <TextArea name="description" label="Description" value={product.description} rows={8} className="sm:col-span-2" />
            </div>
          </Section>

          <Section title="Photos">
            <div className="grid gap-5 sm:grid-cols-2">
              {IMAGE_SLOTS.map((slot, i) => (
                <ImageUploadField key={slot.label} name={`image${i}`} label={i === 0 ? slot.label : `Photo ${i + 1}`} initialUrl={product.images[i]?.url ?? ""} />
              ))}
            </div>
          </Section>

          <details className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
            <summary className="cursor-pointer text-lg font-semibold">Caractéristiques techniques</summary>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Select name="productType" label="Type d'article" value={product.productType} options={PRODUCT_TYPES} />
              <NumberField name="powerKw" label="Puissance (kW)" value={product.powerKw ?? ""} step="0.1" />
              <Select name="phaseType" label="Alimentation" value={product.phaseType} options={withCurrent(PHASES, product.phaseType)} />
              <Select name="connectorType" label="Raccordement à la voiture" value={product.connectorType} options={withCurrent(CONNECTORS, product.connectorType)} />
              <NumberField name="cableLengthMeters" label="Longueur du câble (m)" value={product.cableLengthMeters ?? ""} step="0.1" />
              <Field name="ipRating" label="Indice IP" value={product.ipRating ?? ""} />
              <Field name="ikRating" label="Indice IK" value={product.ikRating ?? ""} />
              <Field name="ocppVersion" label="Version OCPP" value={product.ocppVersion ?? ""} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6">
              <Check name="hasWifi" label="Wi-Fi" checked={product.hasWifi} />
              <Check name="has4G" label="4G" checked={product.has4G} />
              <Check name="hasRfid" label="Badge RFID" checked={product.hasRfid} />
              <Check name="hasDynamicLoad" label="Gestion dynamique" checked={product.hasDynamicLoad} />
              <Check name="hasSolarMode" label="Mode solaire" checked={product.hasSolarMode} />
              <Check name="isAdvenirEligible" label="Éligible Advenir" checked={product.isAdvenirEligible} />
            </div>
          </details>

          <details className="rounded-2xl border border-line bg-ink-soft p-5 sm:p-6">
            <summary className="cursor-pointer text-lg font-semibold">Références et adresse de la page</summary>
            <p className="mt-3 text-sm text-paper/60">Remplies toutes seules à la création. Tu n&apos;as normalement rien à changer ici.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field name="sku" label="Référence boutique" value={product.sku} />
              <Field name="reference" label="Référence du fabricant" value={product.reference} hint="Une valeur qui commence par CB- vient de la boutique, pas du fabricant." />
              <Field name="slug" label="Adresse de la page" value={product.slug} hint="La changer casse les liens déjà connus de Google." />
              <NumberField name="vatRate" label="TVA (%)" value={product.vatRate} step="0.1" />
            </div>
          </details>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button className="min-h-12 rounded-xl bg-charge px-6 font-semibold text-ink hover:opacity-90">Enregistrer</button>
            <Link href="/admin/catalogue" className="flex min-h-12 items-center justify-center rounded-xl border border-line px-6 hover:border-charge/50">Annuler</Link>
          </div>
        </form>
      </div>
    </main>
  );
}
