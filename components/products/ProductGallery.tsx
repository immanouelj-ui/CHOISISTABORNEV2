"use client";

import { stockLabel } from "@/lib/stock";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsapContext } from "@/components/animations/useGsapContext";
import { decimal, isCable } from "@/lib/cables";
import type { ProductDTO } from "@/lib/types";
import { connectivityLabel, phaseLabel } from "@/lib/types";
import { ButtonLink } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

export default function ProductGallery({ product }: { product: ProductDTO }) {
  const detail = product.images.find((i) => i.kind === "detail");
  const closeup = product.images.find((i) => i.kind === "closeup");
  const installation = product.images.find((i) => i.kind === "installation");

  const ref = useGsapContext<HTMLDivElement>(({ reduced }) => {
    gsap.utils.toArray<HTMLElement>("[data-pg-panel]").forEach((panel) => {
      gsap.fromTo(
        panel.querySelector("[data-pg-img]"),
        { clipPath: reduced ? "inset(0% 0% 0% 0% round 1.5rem)" : "inset(100% 0% 0% 0% round 1.5rem)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: panel, start: "top 80%" },
        },
      );
      gsap.fromTo(
        panel.querySelector("[data-pg-text]"),
        { y: reduced ? 0 : 24, opacity: reduced ? 1 : 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: panel, start: "top 75%" },
        },
      );
    });
  }, [product.id]);

  const connector =
    product.connectorType === "ATTACHED_CABLE"
      ? `Câble attaché Type 2${product.cableLengthMeters ? ` de ${product.cableLengthMeters} m` : ""}`
      : "Prise Type 2S (câble à prévoir)";

  const specs =
    product.productType === "CHARGER"
      ? [
          { label: "Puissance", value: product.powerKw ? `${String(product.powerKw).replace(".", ",")} kW` : "—" },
          { label: "Phase", value: phaseLabel[product.phase] ?? product.phase },
          { label: "Connectivité", value: connectivityLabel[product.connectivity] ?? product.connectivity },
          { label: "Raccordement au véhicule", value: connector },
        ]
      : [
          ...(isCable(product)
            ? [
                { label: "Longueur", value: `${decimal(product.cableLengthMeters!)} m` },
                { label: "Puissance maximale", value: `${decimal(product.powerKw!)} kW` },
                { label: "Alimentation", value: phaseLabel[product.phase] ?? product.phase },
              ]
            : []),
          { label: "Marque", value: product.brand.name },
          { label: "Référence", value: product.reference },
          { label: "Disponibilité", value: stockLabel(product.stock) },
        ];

  const details = product.specifications?.filter((s) => s.group !== "Avertissement") ?? [];

  return (
    <div ref={ref}>
      {detail && (
        <section data-pg-panel className="grid gap-8 bg-ink px-6 py-16 md:py-24 md:grid-cols-2 md:items-center md:px-12">
          <div data-pg-img className="relative aspect-square overflow-hidden rounded-3xl">
            <Image src={detail.url} alt={detail.alt} fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />
          </div>
          <div data-pg-text>
            <p className="mb-3 text-sm text-fog">En détail</p>
            <h2 className="mb-4 font-display text-display-3 font-semibold text-paper">
              {product.productType === "CHARGER" ? "Présentation du produit" : "Pensé pour votre quotidien."}
            </h2>
            <div className="max-w-lg space-y-4 leading-7 text-paper/75">
              {product.description.split(/\n\s*\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
        </section>
      )}

      {closeup && (
        <section data-pg-panel className="relative h-[70vh] w-full overflow-hidden bg-ink">
          <div data-pg-img className="absolute inset-0">
            <Image src={closeup.url} alt={closeup.alt} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />
          </div>
          <div data-pg-text className="container-content relative z-10 flex h-full items-end pb-16">
            <p className="max-w-md font-display text-display-3 text-paper">Le détail qui change tout.</p>
          </div>
        </section>
      )}

      <section data-pg-panel data-curtain className="bg-ink-soft px-6 py-16 md:px-12 md:py-24">
        <div data-pg-text className="mx-auto max-w-content">
          <h2 className="mb-10 font-display text-display-3 font-semibold text-paper">Détails techniques</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label} className="rounded-2xl border border-line p-4 sm:px-5 sm:py-6">
                <p className="text-sm text-fog">{s.label}</p>
                <p className="mt-1.5 font-semibold text-paper sm:text-lg">{s.value}</p>
              </div>
            ))}
          </div>
          {details.length > 0 && (
            <dl className="mt-10 max-w-3xl divide-y divide-line border-y border-line">
              {details.map((s) => (
                <div key={`${s.group}-${s.name}`} className="grid gap-1 py-4 sm:grid-cols-[1fr_1.4fr] sm:gap-6">
                  <dt className="text-sm text-fog">{s.name}</dt>
                  <dd className="text-paper">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-6 text-xs text-fog">Référence : {product.sku}</p>
        </div>
      </section>

      {installation && (
        <section data-pg-panel className="grid gap-8 bg-ink px-6 py-16 md:py-24 md:grid-cols-2 md:items-center md:px-12">
          <div data-pg-text className="order-2 md:order-1">
            <p className="mb-3 text-sm text-fog">Installation</p>
            <h2 className="mb-4 font-display text-display-3 font-semibold text-paper">
              Posée par un professionnel qualifié IRVE.
            </h2>
            <p className="max-w-md text-paper/70">
              Si vous le souhaitez, notre équipe étudie votre raccordement et les protections
              nécessaires, puis vous remet un devis gratuit, séparé de l&apos;achat.
            </p>
            <div className="mt-8 rounded-2xl border border-charge/30 bg-charge/10 p-6">
              <p className="font-display text-lg text-paper">Cette borne vous intéresse ?</p>
              <p className="mt-1 text-sm text-paper/70">Achetez-la et faites-la installer par un professionnel.</p>
              <ButtonLink href={`/installation?produit=${product.slug}`} size="md" className="mt-4">
                Demander mon installation
              </ButtonLink>
              <Link
                href="/installation-borne-recharge"
                className="mt-3 block text-xs text-paper/60 underline-offset-4 hover:text-paper hover:underline"
              >
                Voir nos zones d&apos;intervention près de chez vous →
              </Link>
            </div>
          </div>
          <div data-pg-img className="order-1 relative aspect-[4/3] overflow-hidden rounded-3xl md:order-2">
            <Image src={installation.url} alt={installation.alt} fill sizes="(min-width: 768px) 45vw, 90vw" className="object-cover" />
          </div>
        </section>
      )}
    </div>
  );
}
