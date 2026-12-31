"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Cable, RotateCcw, ShieldCheck, Truck, Wrench } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { inertWhen } from "@/lib/inert";
import { formatPrice } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/Button";
import { COLOR_OPTION, COLOR_SWATCHES, ILLUSTRATED_COLORS, colorPhoto } from "@/lib/options";
import CablePicker from "@/components/cables/CablePicker";
import { CABLE_GUIDE, cableLine, needsCable, type CableOption } from "@/lib/cables";
import { variantOptions, type VariantChoice } from "@/lib/variants";
import { shippingDelay } from "@/lib/highlight";
import { stockLabel, stockTone } from "@/lib/stock";
import { useCartStore } from "@/lib/cart-store";
import { FREE_SHIPPING_FROM, SHIPPING_FEES, WITHDRAWAL_DAYS } from "@/lib/shipping";
import PaymentBadges from "@/components/checkout/PaymentBadges";
import StockAlertForm from "@/components/products/StockAlertForm";

/**
 * En-tête de fiche produit : photo à gauche, prix et achat à droite, visibles
 * sans scroller. (Avant : photo plein écran avec le prix sous le pli.)
 */
export default function ProductReveal({ product, variants = [], cables = [] }: { product: ProductDTO; variants?: VariantChoice[]; cables?: CableOption[] }) {
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();
  const [color, setColor] = useState(product.colors[0]);
  const [active, setActive] = useState(0);
  const [cableId, setCableId] = useState("");
  const cable = cables.find((c) => c.id === cableId);

  const sorted = [...product.images].sort((a, b) => (a.kind === "main" ? -1 : b.kind === "main" ? 1 : 0));
  // La photo principale suit la couleur choisie, quand cette façade a une photo.
  const facade = colorPhoto(sorted[0]?.url, color);
  const images = sorted.map((img, i) => (i === 0 && facade ? { ...img, url: facade, alt: `${product.name}, façade : ${color.toLowerCase()}` } : img));
  const current = images[active] ?? images[0];
  const main = images[0];
  const isCharger = product.productType === "CHARGER";
  const inStock = product.stock > 0;
  // Caractéristiques du groupe « Avertissement » : à lire avant l'achat, donc affichées ici.
  const warnings = product.specifications?.filter((s) => s.group === "Avertissement") ?? [];
  const tone = stockTone(product.stock);

  // Mobile : la barre d'achat apparaît quand les boutons principaux quittent l'écran.
  const [changed, setChanged] = useState(false); // fondu seulement après un choix, pas au chargement
  const buyRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    if (!buyRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(inStock && !entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(buyRef.current);
    return () => observer.disconnect();
  }, [inStock]);

  // Le bandeau cookies se place au-dessus de cette barre au lieu de la recouvrir.
  useEffect(() => {
    const root = document.documentElement.style;
    if (showBar) root.setProperty("--buy-bar", "4.5rem");
    else root.removeProperty("--buy-bar");
    return () => {
      root.removeProperty("--buy-bar");
    };
  }, [showBar]);

  const freeShipping = product.price + (cable?.price ?? 0) >= FREE_SHIPPING_FROM;

  const addToCart = (openDrawer = true) => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand.name,
      price: product.price,
      image: main?.url ?? "",
      stock: product.stock,
      ...(color ? { color } : {}),
    }, 1, openDrawer);
    if (cable) addItem(cableLine(cable), 1, openDrawer);
  };

  const buyNow = () => {
    addToCart(false);
    router.push("/commande");
  };

  return (
    <section className="bg-ink px-6 pb-16 pt-6 md:px-12 md:pb-24">
      <div className="mx-auto grid max-w-content gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-line bg-white">
            {!current && <p className="flex h-full items-center justify-center text-sm text-fog">Photo à venir</p>}
            {current && (
              <Image
                key={current.url}
                src={current.url}
                alt={current.alt}
                fill
                priority
                quality={95}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className={`object-contain p-6 md:p-10 ${changed ? "photo-in" : ""}`}
              />
            )}
            {product.badge && (
              <span className="absolute left-5 top-5 rounded-full bg-charge-dim px-4 py-1.5 text-sm font-semibold text-charge-bright">
                {product.badge}
              </span>
            )}
          </div>
          {images.length > 1 && (
            <ul className="mt-4 grid grid-cols-5 gap-3" aria-label="Photos du produit">
              {images.slice(0, 5).map((img, i) => (
                <li key={img.url}>
                  <button
                    type="button"
                    onClick={() => { setActive(i); setChanged(true); }}
                    aria-label={`Voir la photo ${i + 1}`}
                    aria-current={i === active}
                    className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-ink-raised ring-2 transition ${
                      i === active ? "ring-charge" : "ring-transparent hover:ring-line"
                    }`}
                  >
                    <Image src={img.url} alt={img.alt} fill sizes="12vw" quality={90} className="object-contain p-2" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:pt-4">
          <p className="mb-3 text-sm font-medium text-fog">{product.brand.name}</p>
          <h1 className="font-display text-display-3 font-semibold text-paper">{product.name}</h1>
          {product.tagline && <p className="mt-4 max-w-lg leading-7 text-paper/70">{product.tagline}</p>}

          <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="font-display text-4xl font-semibold text-paper">{formatPrice(product.price)}</span>
            <span className="text-sm text-fog">TTC</span>
            {product.powerKw ? <span className="rounded-full bg-ink-raised px-3 py-1 text-sm text-paper/80">{String(product.powerKw).replace(".", ",")} kW</span> : null}
          </div>

          {variantOptions(variants, product.slug).map((row) => (
            <nav key={row.label} aria-label={row.label} className="mt-6">
              <p className="text-sm font-semibold text-paper">{row.label}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {row.options.map((o) => (
                  <li key={o.value}>
                    <Link
                      href={`/produits/${o.slug}`}
                      scroll={false}
                      aria-current={o.selected ? "true" : undefined}
                      className={`flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors ${o.selected ? "border-charge bg-charge-dim font-semibold text-charge-bright" : "border-line bg-white text-paper hover:border-charge/50"}`}
                    >
                      {o.value}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="mt-5 rounded-xl border border-line bg-white p-4">
            <p className={`flex items-center gap-2 text-sm font-semibold ${tone.text}`}>
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${tone.dot}`} />
              {stockLabel(product.stock)}
            </p>
            <p className="mt-1 pl-4 text-sm text-fog">
              {inStock ? shippingDelay(product.leadTimeDays) : "Laissez votre e-mail ci-dessous : nous vous écrirons à son retour."}
            </p>
          </div>

          {warnings.map((w) => (
            <div key={w.name} role="note" className="mt-4 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <AlertTriangle size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-amber-700" />
              <p>
                <strong className="font-semibold">{w.name} :</strong> {w.value}{" "}
                <Link href="/contact" className="font-semibold underline underline-offset-4">Nous contacter</Link>
              </p>
            </div>
          ))}

          {product.colors.length > 0 && (
            <fieldset className="mt-6">
              <legend className="text-sm font-semibold text-paper">{COLOR_OPTION}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <label key={c} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors focus-within:ring-2 focus-within:ring-charge ${c === color ? "border-charge bg-charge-dim font-semibold text-charge-bright" : "border-line bg-white text-paper hover:border-charge/50"}`}>
                    <input type="radio" name="facade" value={c} checked={c === color} onChange={() => { setColor(c); setActive(0); setChanged(true); }} className="sr-only" />
                    {COLOR_SWATCHES[c] && <span aria-hidden="true" className="h-4 w-4 rounded-full border border-paper/20" style={{ background: COLOR_SWATCHES[c] }} />}
                    {c}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-fog">Même prix pour toutes les couleurs.{!facade && ` La photo de la façade ${color.toLowerCase()} arrive bientôt : celle affichée montre une autre couleur.`}{facade && ILLUSTRATED_COLORS.includes(color) && " L'image de cette couleur est une illustration : la teinte réelle peut varier."}</p>
            </fieldset>
          )}

          {inStock && cables.length > 0 && <CablePicker cables={cables} selected={cableId} onSelect={setCableId} />}
          {cable && (
            <p aria-live="polite" className="mt-4 flex items-baseline justify-between text-sm text-paper">
              Total avec le câble <strong className="font-display text-xl font-semibold">{formatPrice(product.price + cable.price)}</strong>
            </p>
          )}

          <div ref={buyRef} className="mt-6 flex flex-col gap-3">
            {inStock ? (
              <>
                <Button onClick={() => addToCart()} size="lg" className="w-full">Ajouter au panier</Button>
                <Button onClick={buyNow} variant="secondary" size="lg" className="w-full">Acheter maintenant</Button>
              </>
            ) : (
              <>
                <StockAlertForm productId={product.id} />
                <ButtonLink href="/contact" variant="secondary" size="lg" className="w-full">Nous poser une question</ButtonLink>
              </>
            )}
          </div>
          <PaymentBadges className="mt-4" />

          <ul className="mt-8 space-y-3 border-t border-line pt-8 text-sm text-paper/80">
            <li className="flex items-start gap-3">
              <Truck size={18} className="mt-0.5 shrink-0 text-charge" />
              {freeShipping ? "Livraison Chronopost offerte, à domicile ou en point relais" : `Livraison Chronopost : ${formatPrice(SHIPPING_FEES.home)} à domicile, ${formatPrice(SHIPPING_FEES.pickup)} en point relais. Offerte dès ${formatPrice(FREE_SHIPPING_FROM)} d'achats`}
            </li>
            <li className="flex items-start gap-3"><RotateCcw size={18} className="mt-0.5 shrink-0 text-charge" /> {WITHDRAWAL_DAYS} jours pour changer d&apos;avis après la livraison</li>
            <li className="flex items-start gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-charge" /> Garantie légale de conformité de 2 ans</li>
            {needsCable(product) && cables.length === 0 && (
              <li className="flex items-start gap-3">
                <Cable size={18} className="mt-0.5 shrink-0 text-charge" />
                <span>
                  Câble de recharge Type 2 non fourni :{" "}
                  <Link href={CABLE_GUIDE} className="font-medium text-charge underline-offset-4 hover:underline">
                    lequel choisir
                  </Link>
                </span>
              </li>
            )}
            {isCharger && (
              <li className="flex items-start gap-3">
                <Wrench size={18} className="mt-0.5 shrink-0 text-charge" />
                <span>
                  Installation par un professionnel :{" "}
                  <Link href={`/installation?produit=${product.slug}`} className="font-medium text-charge underline-offset-4 hover:underline">
                    demander un devis
                  </Link>
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>
      {inStock && (
        <div
          {...inertWhen(!showBar)}
          className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-ink-soft px-6 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(11,26,63,0.08)] transition-transform duration-500 ease-premium lg:hidden ${showBar ? "translate-y-0" : "translate-y-full"}`}
        >
          <span className="font-display text-xl font-semibold text-paper">{formatPrice(product.price + (cable?.price ?? 0))}</span>
          <Button onClick={() => addToCart()}>Ajouter au panier</Button>
        </div>
      )}
    </section>
  );
}
