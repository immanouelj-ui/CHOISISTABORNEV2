"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatPrice } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];
  const secondary = product.images.find((i) => i.kind === "detail") ?? product.images[1];
  const inStock = product.inStock && product.stock > 0;

  const onEnter = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1.035, duration: 0.55, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 1, duration: 0.35 });
  };
  const onLeave = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1, duration: 0.55, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 0, duration: 0.35 });
  };

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ productId: product.id, slug: product.slug, name: product.name, brand: product.brand.name, price: product.price, image: main?.url ?? "" });
  };

  return (
    <article className="group min-w-0">
      <Link href={`/produits/${product.slug}`} ref={cardRef} onMouseEnter={onEnter} onMouseLeave={onLeave} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-white">
          {main ? (
            <Image data-card-img-main src={main.url} alt={main.alt} fill quality={95}
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="object-contain p-5 sm:p-7" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-fog">Photo à venir</div>
          )}
          {secondary && <Image data-card-img-secondary src={secondary.url} alt={secondary.alt} fill quality={95}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-contain bg-white p-5 opacity-0 sm:p-7" />}
          <div className="absolute left-3 top-3 flex flex-col gap-2">
            {product.badge && <span className="rounded-full bg-paper px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">{product.badge}</span>}
            <span className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${inStock ? "bg-emerald-50 text-emerald-700" : "bg-charge-dim text-charge-bright"}`}>
              {inStock ? "En stock" : "Sur commande"}
            </span>
          </div>
          <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-paper shadow-md transition group-hover:bg-charge group-hover:text-white">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </Link>
      <div className="px-1 pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">{product.brand.name}</p>
        <Link href={`/produits/${product.slug}`} className="mt-1 block min-h-[2.75rem] text-sm font-medium leading-6 text-paper transition hover:text-charge">{product.name}</Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-display text-lg font-bold tracking-tight text-paper">{formatPrice(product.price)} <span className="text-xs font-normal text-fog">TTC</span></span>
          <button type="button" onClick={quickAdd} aria-label={`Ajouter ${product.name} au panier`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-3 text-xs font-semibold text-paper transition hover:border-charge hover:bg-charge hover:text-white">
            <ShoppingBag size={15} /><span className="hidden sm:inline">Ajouter</span>
          </button>
        </div>
        {product.powerKw ? <p className="mt-1 text-xs text-fog">{product.powerKw} kW</p> : null}
      </div>
    </article>
  );
}
