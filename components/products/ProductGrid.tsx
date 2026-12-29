import ProductCard from "./ProductCard";
import type { ProductDTO } from "@/lib/types";

export default function ProductGrid({ products, compact = false }: { products: ProductDTO[]; compact?: boolean }) {
  if (products.length === 0) {
    return (
      <div className="py-24 text-center text-paper/60">
        Aucun produit ne correspond à ces critères pour le moment.
      </div>
    );
  }
  return (
    <div data-reveal-group className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${compact ? "sm:grid-cols-3" : "lg:grid-cols-4"}`}>
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
