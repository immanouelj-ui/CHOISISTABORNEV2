import Link from "next/link";
import CatalogueList from "@/components/admin/CatalogueList";
import { requireAdminPage } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminCataloguePage({ searchParams }: { searchParams: { ajoute?: string } }) {
  await requireAdminPage();
  const products = await prisma.product.findMany({
    include: { brand: true, category: true, images: { orderBy: { order: "asc" }, take: 1 }, _count: { select: { stockAlerts: true } } },
    orderBy: { createdAt: "desc" },
  });
  const added = products.find((p) => p.id === searchParams.ajoute);

  return (
    <main className="min-h-screen bg-ink px-4 pb-24 pt-32 text-paper sm:px-6">
      <div className="mx-auto max-w-content">
        <Link href="/admin" className="text-sm text-paper/60 hover:text-paper">← Tableau de bord</Link>
        <div className="mb-8 mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-display-3 font-semibold">Stock et articles</h1>
            <p className="mt-2 max-w-xl text-sm text-paper/60">Change une quantité puis enregistre : le site est à jour tout de suite. Le stock baisse tout seul à chaque vente payée.</p>
          </div>
          <Link href="/admin/catalogue/nouveau" className="flex min-h-11 items-center rounded-xl bg-charge px-5 text-sm font-semibold text-ink">+ Ajouter un article</Link>
        </div>
        {added && (
          <p className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {added.name} est {added.isActive ? <>en ligne. <Link className="font-semibold underline" href={`/produits/${added.slug}`}>Voir la page</Link></> : "gardé en brouillon. Ouvre-le avec « Modifier » pour le mettre en ligne."}
          </p>
        )}
        <CatalogueList
          products={products.map((p) => ({
            id: p.id, name: p.name, sku: p.sku, brand: p.brand.name, category: p.category.name,
            priceTTC: p.priceTTC, stock: p.stock, inStock: p.inStock, isActive: p.isActive, waiting: p._count.stockAlerts, image: p.images[0]?.url ?? null,
          }))}
        />
      </div>
    </main>
  );
}
