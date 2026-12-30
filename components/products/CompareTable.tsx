import Link from "next/link";
import { stockLabel } from "@/lib/stock";
import { formatPrice, type ProductDTO } from "@/lib/types";

const value = (p: ProductDTO, name: RegExp) => p.specifications?.find((s) => name.test(s.name))?.value ?? "—";
const ROWS: [string, (p: ProductDTO) => string][] = [
  ["Puissance", (p) => value(p, /^Puissance de charge/)],
  ["Connexions", (p) => value(p, /^Connexions/)],
  ["Garantie du fabricant", (p) => value(p, /^Garantie/)],
  ["Stock", (p) => stockLabel(p.stock)],
];

/** Tableau rempli depuis les fiches produits : rien n'est écrit à la main. */
export default function CompareTable({ products }: { products: ProductDTO[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white" tabIndex={0} role="region" aria-label="Comparatif des modèles">
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead className="bg-ink-soft text-paper">
          <tr>
            {["Modèle", "Prix TTC", ...ROWS.map(([label]) => label)].map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-t border-line align-top text-paper/75">
              <th scope="row" className="w-64 px-4 py-3 font-medium">
                <Link href={`/produits/${p.slug}`} className="text-charge underline-offset-4 hover:underline">{p.name}</Link>
              </th>
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-paper">{formatPrice(p.price)}</td>
              {ROWS.map(([label, read]) => <td key={label} className="px-4 py-3">{read(p)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
