import Link from "next/link";
import NewProductForm from "@/components/admin/NewProductForm";
import { requireAdminPage } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdminPage();
  const select = { id: true, name: true, slug: true } as const;
  const [brands, categories] = await Promise.all([
    prisma.brand.findMany({ select, orderBy: { name: "asc" } }),
    prisma.category.findMany({ select, orderBy: { name: "asc" } }),
  ]);
  return (
    <main className="min-h-screen bg-ink px-4 pb-24 pt-32 text-paper sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin/catalogue" className="text-sm text-paper/60 hover:text-paper">← Stock et articles</Link>
        <h1 className="mb-8 mt-6 font-display text-display-3 font-semibold">Ajouter un article</h1>
        <NewProductForm brands={brands} categories={categories} />
      </div>
    </main>
  );
}
