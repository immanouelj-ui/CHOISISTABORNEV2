import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
const ADMIN_EMAIL = "immanouelj@gmail.com";

async function requireAdmin() {
  const store = cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => store.getAll(), setAll: (items) => items.forEach(({ name, value, options }) => store.set(name, value, options)) },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/compte");
  if ((user.email ?? "").trim().toLowerCase() !== ADMIN_EMAIL) {
    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
    if (dbUser?.role !== "ADMIN") redirect("/");
  }
}

export default async function NewProductPage() {
  await requireAdmin();
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <main className="min-h-screen bg-ink px-6 pb-24 pt-32 text-paper">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin/catalogue" className="text-sm text-paper/50 hover:text-paper">← Retour au catalogue</Link>
        <div className="mb-8 mt-6"><p className="mb-2 text-sm uppercase tracking-[0.2em] text-charge">Administration</p><h1 className="font-display text-display-3 font-light">Ajouter un produit</h1><p className="mt-2 text-sm text-paper/50">Renseigne les informations du produit. Tu pourras compléter les images et les caractéristiques après sa création.</p></div>
        <form action="/api/admin/products/create" method="POST" className="space-y-8">
          <section className="rounded-2xl border border-line bg-ink-soft p-6">
            <h2 className="mb-5 text-xl font-semibold">Informations générales</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field name="name" label="Nom du produit" required />
              <Field name="reference" label="Référence" required />
              <Field name="sku" label="SKU" required />
              <Field name="slug" label="Slug URL" required placeholder="nom-du-produit" />
              <Select name="brandId" label="Marque" options={brands.map(x => [x.id, x.name])} />
              <Select name="categoryId" label="Catégorie" options={categories.map(x => [x.id, x.name])} />
              <label className="block md:col-span-2"><span className="mb-2 block text-sm text-paper/60">Description courte</span><input name="shortDescription" className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper" /></label>
              <label className="block md:col-span-2"><span className="mb-2 block text-sm text-paper/60">Description complète</span><textarea name="description" required rows={5} className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper" /></label>
            </div>
          </section>
          <section className="rounded-2xl border border-line bg-ink-soft p-6">
            <h2 className="mb-5 text-xl font-semibold">Prix et stock</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <NumberField name="priceHT" label="Prix HT (€)" step="0.01" required />
              <NumberField name="priceTTC" label="Prix TTC (€)" step="0.01" required />
              <NumberField name="vatRate" label="TVA (%)" step="0.01" defaultValue="20" />
              <NumberField name="stock" label="Quantité en stock" step="1" defaultValue="0" />
              <NumberField name="leadTimeDays" label="Délai d'expédition (jours)" step="1" defaultValue="5" />
              <Select name="productType" label="Type de produit" options={[["CHARGER","Borne de recharge"],["ACCESSORY","Accessoire"]]} />
            </div>
            <p className="mt-4 text-sm text-paper/50">Le stock baisse automatiquement à chaque vente payée. À zéro, le produit reste visible mais ne peut plus être acheté.</p>
          </section>
          <section className="rounded-2xl border border-line bg-ink-soft p-6">
            <h2 className="mb-5 text-xl font-semibold">Image principale (facultatif)</h2>
            <Field name="imageUrl" label="URL de l'image" placeholder="https://..." />
          </section>
          <div className="flex flex-wrap gap-3"><button className="rounded-xl bg-charge px-6 py-3 font-semibold text-ink">Créer le produit</button><Link href="/admin/catalogue" className="rounded-xl border border-line px-6 py-3">Annuler</Link></div>
        </form>
      </div>
    </main>
  );
}

function Field({ name, label, required = false, placeholder = "" }: { name: string; label: string; required?: boolean; placeholder?: string }) {
  return <label className="block"><span className="mb-2 block text-sm text-paper/60">{label}</span><input name={name} required={required} placeholder={placeholder} className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper outline-none focus:border-charge" /></label>;
}
function NumberField({ name, label, step, defaultValue, required = false }: { name: string; label: string; step: string; defaultValue?: string; required?: boolean }) {
  return <label className="block"><span className="mb-2 block text-sm text-paper/60">{label}</span><input type="number" name={name} step={step} min="0" defaultValue={defaultValue} required={required} className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper outline-none focus:border-charge" /></label>;
}
function Select({ name, label, options }: { name: string; label: string; options: string[][] }) {
  return <label className="block"><span className="mb-2 block text-sm text-paper/60">{label}</span><select name={name} required defaultValue={options[0]?.[0]} className="w-full rounded-xl border border-line bg-ink px-4 py-3 text-paper">{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>;
}
