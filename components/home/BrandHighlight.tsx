import { Check } from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import { FacadesVideo, WOOD_NOTE } from "@/components/products/TeltonikaStory";
import type { ProductDTO } from "@/lib/types";

const POINTS = [
  "Façade au choix : gris, noir, bordeaux, blanc ou marron",
  "Prise T2S à obturateurs, pour votre propre câble",
  "Wi-Fi, Ethernet, Bluetooth et 4G",
  "Garantie du fabricant de 3 ans",
];

/** Teltonika, la marque mise en avant : animation, points forts et les trois puissances. */
export default function BrandHighlight({ products }: { products: ProductDTO[] }) {
  return (
    <section aria-labelledby="teltonika" className="px-6 pt-16 md:px-12 md:pt-24">
      <div className="mx-auto max-w-content">
        <div data-reveal className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
          <div>
            <FacadesVideo />
            <p className="mt-3 text-xs leading-5 text-fog">{WOOD_NOTE}</p>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium text-fog">La marque que nous mettons en avant</p>
            <h2 id="teltonika" className="font-display text-display-3 font-semibold">Teltonika EVC3, la borne qui s&apos;accorde à votre mur</h2>
            <ul className="mt-6 space-y-3">
              {POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 leading-7 text-paper/80">
                  <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-charge" />{point}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12">
          <ProductGrid products={products} compact />
        </div>
      </div>
    </section>
  );
}
