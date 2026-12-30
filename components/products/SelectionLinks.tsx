import Link from "next/link";
import { selectionHref, type Selection } from "@/lib/selections";

/** Boutons vers les pages par marque, puissance ou fonction. */
export default function SelectionLinks({ selections, current }: { selections: Selection[]; current?: string }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {selections.map((s) => (
        <li key={s.slug}>
          <Link
            href={selectionHref(s)}
            aria-current={s.slug === current ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition ${
              s.slug === current ? "border-charge bg-charge text-white" : "border-line text-paper/75 hover:border-paper/40 hover:text-paper"
            }`}
          >
            {s.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
