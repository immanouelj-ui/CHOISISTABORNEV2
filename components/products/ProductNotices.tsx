import { ExternalLink, FileText } from "lucide-react";
import { noticeDetails, productNotices } from "@/lib/notices";

/** Notices officielles du fabricant ; rien ne s'affiche si aucune n'est sûre pour ce produit. */
export default function ProductNotices({ slug, brand }: { slug: string; brand: string }) {
  const notices = productNotices(slug);
  if (!notices.length) return null;
  return (
    <section className="bg-ink-soft px-6 pb-16 md:px-12 md:pb-24" aria-labelledby="notices">
      <div className="mx-auto max-w-content">
        <h2 id="notices" className="font-display text-2xl font-semibold text-paper">Notices du fabricant</h2>
        <p className="mt-2 text-sm text-fog">Documents officiels publiés par {brand}.</p>
        <ul className="mt-6 grid max-w-3xl gap-3 sm:grid-cols-2">
          {notices.map((n) => (
            <li key={n.url}>
              <a
                href={n.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-charge/50"
              >
                <FileText size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-charge" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-paper">{n.title}</span>
                  <span className="mt-1 block text-sm text-fog">{noticeDetails(n)}</span>
                  <span className="sr-only"> (nouvel onglet)</span>
                </span>
                <ExternalLink size={16} aria-hidden="true" className="mt-1 shrink-0 text-fog" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
