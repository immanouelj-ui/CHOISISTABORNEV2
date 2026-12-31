"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Check, ShoppingBag } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { ProductDTO } from "@/lib/types";
import { connectivityLabel, formatPrice, phaseLabel } from "@/lib/types";
import { decimal, isCable } from "@/lib/cables";
import { COLOR_SWATCHES, cardPhoto } from "@/lib/options";
import { stockLabel, stockTone } from "@/lib/stock";
import { useCartStore } from "@/lib/cart-store";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const main = product.images.find((i) => i.kind === "main") ?? product.images[0];
  const card = cardPhoto(product.slug, main?.url);
  const photo = main && card ? { ...main, url: card.url, alt: card.color ? `${product.name}, façade : ${card.color.toLowerCase()}` : product.name } : main;
  const others = product.images.filter((i) => i.url !== photo?.url);
  const secondary = others.find((i) => i.kind === "detail") ?? others.find((i) => i !== main);
  const tone = stockTone(product.stock);
  const specs = isCable(product)
    ? [`${decimal(product.cableLengthMeters!)} m`, `${decimal(product.powerKw!)} kW`, phaseLabel[product.phase]].join(" · ")
    : product.powerKw
    ? [`${String(product.powerKw).replace(".", ",")} kW`, phaseLabel[product.phase], product.connectivity !== "none" && connectivityLabel[product.connectivity]].filter(Boolean).join(" · ")
    : "";

  const onEnter = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1.035, duration: 0.55, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 1, duration: 0.35 });
  };
  const onLeave = () => {
    gsap.to(cardRef.current?.querySelector("[data-card-img-main]") ?? [], { scale: 1, duration: 0.55, ease: "power2.out" });
    if (secondary) gsap.to(cardRef.current?.querySelector("[data-card-img-secondary]") ?? [], { opacity: 0, duration: 0.35 });
  };

  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(timer);
  }, [added]);

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ productId: product.id, slug: product.slug, name: product.name, brand: product.brand.name, price: product.price, image: main?.url ?? "", stock: product.stock });
    setAdded(true);
  };

  return (
    <article className="group flex min-w-0 flex-col">
      <Link href={`/produits/${product.slug}`} ref={cardRef} onMouseEnter={onEnter} onMouseLeave={onLeave} className="block">
        <div data-tilt className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white transition-colors duration-300 group-hover:border-charge/50">
          {photo ? (
            <Image data-card-img-main src={photo.url} alt={photo.alt} fill quality={95}
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="object-contain p-5 sm:p-7" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-fog">Photo à venir</div>
          )}
          {secondary && <Image data-card-img-secondary src={secondary.url} alt={secondary.alt} fill quality={95}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-contain bg-white p-5 opacity-0 sm:p-7" />}
          {product.badge && <span className="absolute left-3 top-3 rounded-full bg-charge-dim px-3 py-1 text-xs font-semibold text-charge-bright">{product.badge}</span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs font-medium text-fog">{product.brand.name}</p>
        <Link href={`/produits/${product.slug}`} className="mt-1 line-clamp-3 text-sm font-semibold leading-snug text-paper transition-colors hover:text-charge sm:text-base sm:leading-snug">{product.name}</Link>
        {specs && <p className="mt-1.5 text-xs text-fog sm:text-sm">{specs}</p>}
        {product.colors.length > 0 && (
          <p className="mt-2 flex items-center gap-1.5">
            <span className="sr-only">Façade au choix : {product.colors.join(", ").toLowerCase()}</span>
            {product.colors.map((c) => (
              <span key={c} aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-paper/20" style={{ backgroundColor: COLOR_SWATCHES[c] ?? "#ccc" }} />
            ))}
          </p>
        )}
        <p className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${tone.text}`}>
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
          {stockLabel(product.stock)}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="font-display text-lg font-bold tracking-tight text-paper sm:text-xl">{formatPrice(product.price)} <span className="text-xs font-normal text-fog">TTC</span></span>
          {product.colors.length > 0 && product.stock > 0 ? (
            <ButtonLink href={`/produits/${product.slug}`} size="sm" variant="secondary" className="h-11 shrink-0">Choisir</ButtonLink>
          ) : <Button size="sm" variant="secondary" onClick={quickAdd} disabled={product.stock <= 0} aria-label={`Ajouter ${product.name} au panier`} className="h-11 w-11 shrink-0 !px-0 sm:w-auto sm:!px-4">
            {added ? <Check size={16} className="pop-in" /> : <ShoppingBag size={16} />}<span className="hidden sm:inline">{added ? "Ajouté" : "Ajouter"}</span>
          </Button>}
        </div>
      </div>
    </article>
  );
}
