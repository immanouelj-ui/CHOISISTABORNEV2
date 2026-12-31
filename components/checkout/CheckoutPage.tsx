"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useCartStore, cartTotal, lineKey } from "@/lib/cart-store";
import { nameWithColor } from "@/lib/options";
import { formatPrice } from "@/lib/types";
import { trackCommerce } from "@/lib/analytics";
import { DELIVERY_MODES, FREE_SHIPPING_FROM, PICKUP_MAX_ITEMS, WITHDRAWAL_DAYS, shippingCostFor, type DeliveryMode } from "@/lib/shipping";
import CartNotices from "@/components/cart/CartNotices";
import { useCartStock } from "@/components/cart/useCartStock";
import { searchAddress, type AddressMatch } from "@/lib/address";
import { parseSiret, parseVatNumber } from "@/lib/business-id";
import type { Relay } from "@/lib/relay";
import AddressFields, { type AddressValue } from "@/components/checkout/AddressFields";
import RelayPicker from "@/components/checkout/RelayPicker";
import PaymentForm from "@/components/checkout/PaymentForm";
import PaymentBadges from "@/components/checkout/PaymentBadges";

const EMPTY_ADDRESS: AddressValue = { line1: "", postalCode: "", city: "" };

export default function CheckoutPage({ relayEnabled }: { relayEnabled: boolean }) {
  const lines = useCartStore((s) => s.lines);
  const applyStock = useCartStore((s) => s.applyStock);
  const [sameBilling, setSameBilling] = useState(true);
  const [chosenMode, setChosenMode] = useState<DeliveryMode>("home");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [isB2B, setIsB2B] = useState(false);
  const [business, setBusiness] = useState({ companyName: "", siret: "", vatNumber: "", purchaseOrder: "" });
  const [shipping, setShipping] = useState<AddressValue>(EMPTY_ADDRESS);
  const [billing, setBilling] = useState<AddressValue>(EMPTY_ADDRESS);
  const [relay, setRelay] = useState<Relay | null>(null);
  /** Adresse introuvable dans la Base Adresse Nationale : le client corrige ou confirme. */
  const [addressCheck, setAddressCheck] = useState<{ suggestion: AddressMatch | null } | null>(null);
  const [payment, setPayment] = useState<{ clientSecret: string; orderNumber: string; total: number; shippingCost: number } | null>(null);
  const [checkoutLines, setCheckoutLines] = useState<typeof lines>([]);
  useCartStock(!payment);

  // Le panier peut changer (stock, quantité) après le choix du relais. Une fois le paiement ouvert, le choix est figé.
  const articleCount = (payment ? checkoutLines : lines).reduce((sum, line) => sum + line.quantity, 0);
  const pickupAllowed = relayEnabled && articleCount <= PICKUP_MAX_ITEMS;
  const deliveryMode: DeliveryMode = pickupAllowed ? chosenMode : "home";
  const isPickup = deliveryMode === "pickup";

  function changeShipping(value: AddressValue) {
    setShipping(value);
    setAddressCheck(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (isPickup && !relay) {
      setError("Choisissez un point relais dans la liste.");
      return;
    }
    if (isB2B) {
      const siret = parseSiret(business.siret);
      if (!siret) {
        setError("Vérifiez votre SIRET : il a 14 chiffres et figure sur vos factures ou sur votre avis de situation Insee.");
        return;
      }
      if (business.vatNumber.trim() && !parseVatNumber(business.vatNumber, siret)) {
        setError("Le numéro de TVA ne correspond pas à votre SIRET. Corrigez-le ou laissez le champ vide.");
        return;
      }
    }
    setLoading(true);
    try {
      // Un seul avertissement : un second clic confirme l'adresse telle quelle.
      if (!isPickup && !addressCheck) {
        const found = await searchAddress(`${shipping.line1} ${shipping.city}`, { limit: 1, postalCode: shipping.postalCode.trim() });
        const best = found?.[0] ?? null;
        if (found && !(best?.exact && best.score >= 0.7)) {
          setAddressCheck({ suggestion: best && best.score >= 0.5 && best.exact ? best : null });
          return;
        }
      }
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          isB2B,
          ...(isB2B ? business : {}),
          shippingLine1: shipping.line1,
          shippingPostalCode: shipping.postalCode,
          shippingCity: shipping.city,
          billingLine1: billing.line1,
          billingPostalCode: billing.postalCode,
          billingCity: billing.city,
          relayId: isPickup ? relay?.id : undefined,
          sameBilling,
          deliveryMode,
          items: lines.map((line) => ({ productId: line.productId, quantity: line.quantity, color: line.color })),
        }),
      });
      const data = await response.json();
      // Quelqu'un a acheté entre-temps : le panier est ajusté, le client valide de nouveau.
      if (data.stock) applyStock(data.stock);
      if (!response.ok) throw new Error(data.error || "Impossible de créer la commande.");
      setCheckoutLines(lines);
      // Le panier n'est vidé qu'une fois le paiement accepté (voir OrderPlaced) :
      // un client qui recharge la page ou dont la carte est refusée ne perd rien.
      trackCommerce("begin_checkout", lines.map((l) => ({ id: l.productId, name: l.name, price: l.price, quantity: l.quantity })));
      setPayment({ clientSecret: data.clientSecret, orderNumber: data.orderNumber, total: data.totalTTC, shippingCost: data.shippingCost });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  if (lines.length === 0 && !payment) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-32 pt-40 text-paper md:px-12">
        <div className="mx-auto max-w-content">
          <h1 className="font-display text-display-2 font-semibold">Votre panier est vide</h1>
          <CartNotices className="mt-6 max-w-2xl" />
          <Link href="/produits" className="mt-8 inline-block underline">Retour aux produits</Link>
        </div>
      </div>
    );
  }

  const updateBusiness = (key: keyof typeof business, value: string) => setBusiness((current) => ({ ...current, [key]: value }));
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const recapLines = payment ? checkoutLines : lines;
  const recapSubtotal = cartTotal(recapLines);
  const recapShipping = payment ? payment.shippingCost : shippingCostFor(recapSubtotal, deliveryMode);
  const recapTotal = payment ? payment.total : recapSubtotal + recapShipping;

  return (
    <div className="min-h-screen bg-ink px-6 pb-32 pt-40 text-paper md:px-12">
      <div className="mx-auto max-w-content">
        <div className="mb-12">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-fog">Commande sécurisée</p>
          <h1 className="font-display text-display-2 font-semibold">Finalisez votre achat</h1>
        </div>

        <CartNotices className="mb-8 max-w-2xl" />
        <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            <form onSubmit={submit} className="space-y-8">
              <fieldset disabled={!!payment} className="space-y-8 disabled:opacity-50">
                <section className="rounded-3xl border border-line p-7 md:p-9">
                  <h2 className="mb-6 font-display text-2xl">Coordonnées</h2>
                  <div role="radiogroup" aria-label="Vous commandez en tant que" className="mb-6 grid gap-3 sm:grid-cols-2">
                    {[{ b2b: false, label: "Particulier" }, { b2b: true, label: "Professionnel" }].map((option) => (
                      <label key={option.label} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 font-semibold text-paper transition-colors ${isB2B === option.b2b ? "border-charge bg-charge-dim" : "border-line"}`}>
                        <input type="radio" name="customerType" checked={isB2B === option.b2b} onChange={() => setIsB2B(option.b2b)} className="h-4 w-4 shrink-0 accent-charge" />
                        {option.label}
                      </label>
                    ))}
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    {isB2B && (
                      <>
                        <label className="md:col-span-2">Société<input required maxLength={200} autoComplete="organization" value={business.companyName} onChange={(e) => updateBusiness("companyName", e.target.value)} className="checkout-input" /></label>
                        <label>SIRET <span className="text-xs text-fog">(14 chiffres)</span><input required inputMode="numeric" maxLength={20} value={business.siret} onChange={(e) => updateBusiness("siret", e.target.value)} className="checkout-input" /></label>
                        <label>N° de TVA <span className="text-xs text-fog">(si votre société en a un)</span><input maxLength={20} placeholder="FR…" value={business.vatNumber} onChange={(e) => updateBusiness("vatNumber", e.target.value)} className="checkout-input" /></label>
                        <label className="md:col-span-2">Votre n° de bon de commande <span className="text-xs text-fog">(facultatif, repris sur la facture)</span><input maxLength={60} value={business.purchaseOrder} onChange={(e) => updateBusiness("purchaseOrder", e.target.value)} className="checkout-input" /></label>
                      </>
                    )}
                    <label className="md:col-span-2">{isB2B ? "Nom du contact" : "Nom complet"}<input required autoComplete="name" value={form.name} onChange={(e) => update("name", e.target.value)} className="checkout-input" /></label>
                    <label>E-mail<input required type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="checkout-input" /></label>
                    <label>Téléphone <span className="text-xs text-fog">{isPickup ? "(pour vous prévenir de l’arrivée du colis)" : "(pour le transporteur)"}</span><input required={isPickup} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className="checkout-input" /></label>
                  </div>
                </section>

                <section className="rounded-3xl border border-line p-7 md:p-9">
                  <h2 id="delivery-title" className="mb-6 font-display text-2xl">Livraison</h2>
                  <div role="radiogroup" aria-labelledby="delivery-title" className="mb-7 grid gap-3">
                    {DELIVERY_MODES.filter((mode) => mode.id === "home" || relayEnabled).map((mode) => {
                      const disabled = mode.id === "pickup" && !pickupAllowed;
                      const checked = deliveryMode === mode.id;
                      const price = shippingCostFor(recapSubtotal, mode.id);
                      return (
                        <label key={mode.id} className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors ${checked ? "border-charge bg-charge-dim" : "border-line"} ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
                          <input type="radio" name="deliveryMode" value={mode.id} checked={checked} disabled={disabled} onChange={() => setChosenMode(mode.id)} className="mt-1 h-4 w-4 shrink-0 accent-charge" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-paper">{mode.label}</span>
                            <span className="block text-sm text-fog">{disabled ? `Disponible jusqu’à ${PICKUP_MAX_ITEMS} articles par commande` : mode.text}</span>
                          </span>
                          <span className="shrink-0 font-semibold text-paper">{price === 0 ? <span className="text-emerald-700">Offerte</span> : formatPrice(price)}</span>
                        </label>
                      );
                    })}
                  </div>
                  {isPickup && <h3 className="mb-4 font-semibold text-paper">Votre adresse</h3>}
                  <AddressFields autoCompletePrefix="shipping" value={shipping} onChange={changeShipping} />
                  <label className="mt-6 flex items-center gap-3 text-sm text-paper/80"><input type="checkbox" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} /> {isB2B ? "La facture est à la même adresse" : "Adresse de facturation identique"}</label>
                  {!sameBilling && (
                    <div className="mt-6">
                      <AddressFields autoCompletePrefix="billing" label="Adresse de facturation" value={billing} onChange={setBilling} />
                    </div>
                  )}
                  {isPickup && <RelayPicker address={shipping} selected={relay} onSelect={setRelay} />}
                </section>
              </fieldset>

              {error && <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-700">{error}</div>}

              {addressCheck && !payment && (
                <div role="alert" className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-paper">
                  <p>Nous ne trouvons pas exactement cette adresse : <strong>{shipping.line1}, {shipping.postalCode} {shipping.city}</strong>. Vérifiez le numéro, la rue et le code postal.</p>
                  {addressCheck.suggestion && (
                    <button type="button" onClick={() => changeShipping(addressCheck.suggestion!)} className="mt-3 block font-semibold text-charge underline underline-offset-4">Utiliser « {addressCheck.suggestion.label} »</button>
                  )}
                  <p className="mt-3 text-fog">Elle est correcte ? Cliquez de nouveau sur le bouton pour continuer.</p>
                </div>
              )}

              {!payment && (
                <>
                  <button disabled={loading} className="w-full rounded-full btn-wave btn-wave-primary bg-paper px-6 py-4 font-medium text-white disabled:opacity-50">
                    {loading ? "Préparation du paiement…" : "Continuer vers le paiement"}
                  </button>
                  <p className="text-center text-xs text-fog">Le paiement par carte se fait directement sur cette page, sans redirection.</p>
                </>
              )}
            </form>

            {payment && (
              <section className="rounded-3xl border border-line p-7 md:p-9">
                <h2 className="mb-3 font-display text-2xl">Paiement</h2>
                <PaymentBadges className="mb-6" />
                <PaymentForm clientSecret={payment.clientSecret} total={payment.total} orderNumber={payment.orderNumber} items={checkoutLines} />
              </section>
            )}
          </div>

          <aside className="h-fit rounded-3xl border border-line p-7 lg:sticky lg:top-32">
            <h2 className="mb-6 font-display text-xl">Récapitulatif</h2>
            <div className="space-y-4">
              {recapLines.map((line) => <div key={lineKey(line)} className="flex justify-between gap-4 text-sm"><span className="text-paper/70">{nameWithColor(line.name, line.color)} × {line.quantity}</span><span>{formatPrice(line.price * line.quantity)}</span></div>)}
            </div>
            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm"><div className="flex justify-between text-paper/70"><span>Sous-total</span><span>{formatPrice(recapSubtotal)}</span></div><div className="flex justify-between text-paper/70"><span>{isPickup ? "Chronopost en point relais" : "Chronopost à domicile"}</span><span>{recapShipping === 0 ? <span className="font-semibold text-emerald-700">Offerte</span> : formatPrice(recapShipping)}</span></div><div className="flex justify-between border-t border-line pt-4 font-display text-lg text-paper"><span>Total</span><span>{formatPrice(recapTotal)}</span></div><p className="text-xs text-fog">Livraison offerte dès {formatPrice(FREE_SHIPPING_FROM)} d’achats.</p><p className="text-xs text-fog">Vous disposez de {WITHDRAWAL_DAYS} jours après la livraison pour changer d’avis, en ligne avec le bouton « <Link href="/retractation" target="_blank" className="underline underline-offset-4">Renoncer au contrat ici</Link> » en bas de chaque page. Les frais de retour sont à votre charge. <Link href="/cgv" target="_blank" className="underline underline-offset-4">Conditions de vente</Link></p></div>
          </aside>
        </div>
      </div>
    </div>
  );
}
