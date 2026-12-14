"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ShoppingBag } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];
  const secondary = product.images.find((i) => i.kind === "detail") ?? product.images[1];

  const onEnter = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1.05, duration: 0.6, ease: "power2.out" });
    gsap.to(cardRef.current?.querySelector("[data-card-content]") ?? [], { y: -6, duration: 0.4, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 1, duration: 0.4 });
  };
  const onLeave = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1, duration: 0.6, ease: "power2.out" });
    gsap.to(cardRef.current?.querySelector("[data-card-content]") ?? [], { y: 0, duration: 0.4, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 0, duration: 0.4 });
  };

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand.name,
      price: product.price,
      image: main?.url ?? "",
    });
  };

  return (
    <Link
      href={`/produits/${product.slug}`}
      ref={cardRef}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="group block"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-ink-raised ring-1 ring-line transition-shadow duration-300 group-hover:shadow-[0_18px_40px_-20px_rgba(20,23,28,0.35)]">
        {main && (
          <Image
            data-card-img-main
            src={main.url}
            alt={main.alt}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover"
          />
        )}
        {secondary && (
          <Image
            data-card-img-secondary
            src={secondary.url}
            alt={secondary.alt}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover opacity-0"
          />
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-charge px-3 py-1 text-xs font-medium text-white">
            {product.badge}
          </span>
        )}
        <button
          onClick={quickAdd}
          aria-label="Ajouter au panier"
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink shadow-lg transition hover:bg-charge hover:text-white md:opacity-0 md:group-hover:opacity-100"
        >
          <ShoppingBag size={16} />
        </button>
      </div>
      <div data-card-content className="mt-4">
        <p className="text-xs uppercase tracking-wide text-fog">{product.brand.name}</p>
        <p className="mt-1 line-clamp-2 font-medium leading-snug text-paper">{product.name}</p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-lg font-semibold text-paper">{formatPrice(product.price)}</span>
          {product.powerKw ? <span className="text-xs text-fog">{product.powerKw} kW</span> : null}
        </p>
        <p className={`mt-1 text-xs ${product.inStock && product.stock > 0 ? "text-emerald-700" : "text-charge"}`}>
          {product.inStock && product.stock > 0 ? "En stock" : "Sur commande"}
        </p>
      </div>
    </Link>
  );
}
