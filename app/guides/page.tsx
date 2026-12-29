import type { Metadata } from "next";
import GuideBrowser from "@/components/guides/GuideBrowser";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { getPublishedBlogPosts } from "@/lib/content";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Conseils & guides sur la recharge électrique",
  description:
    "Puissance, installation, prix, aides : tous nos conseils pour choisir et installer votre borne de recharge en toute sérénité.",
  alternates: { canonical: "/guides" },
};

const TOPICS = ["Prix et aides", "Choisir sa borne", "Une panne, un doute", "Copropriété et location", "Entreprise", "Installation et technique", "Ma voiture"];

/** Les catégories en base sont trop larges (« Guide d'achat » contient 65 articles) : on affine ici. */
function topicOf({ slug, title, category }: { slug: string; title: string; category: string | null }) {
  if (category === "Prix & aides") return TOPICS[0];
  if (category === "Copropriété") return TOPICS[3];
  if (/voyant|disjoncte|panne|bloque|interrompue|lente|ne-charge-pas|arnaques/.test(slug)) return TOPICS[2];
  if (/entreprise|collaborateur|flotte|parking|supervision|ocpp|partage|bureaux|hotel|restaurant|promoteur|operateur/.test(slug)) return TOPICS[4];
  if (/^Quelle borne de recharge (choisir )?pour une? /.test(title)) return TOPICS[6];
  if (category === "Guide d'achat" || /puissance-pour|7kw-ou|22-kw|monophasee-triphasee|wallbox-borne/.test(slug)) return TOPICS[1];
  return TOPICS[5];
}

export default async function GuidesPage() {
  const posts = await getPublishedBlogPosts();
  const guides = posts.map((p) => ({ slug: p.slug, title: p.title, excerpt: p.excerpt ?? "", topic: topicOf(p) }));
  const crumbs = [{ label: "Accueil", href: "/" }, { label: "Conseils & guides" }];

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-content">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs, SITE_URL)) }}
        />
        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <h1 className="font-display text-display-2 max-w-3xl font-semibold text-paper">
          Tout comprendre sur la recharge électrique
        </h1>
        <p className="mt-6 max-w-2xl text-paper/70">
          Puissance, prix, installation, copropriété… nos guides vous aident à faire les bons choix.
        </p>

        {posts.length > 0 && <GuideBrowser guides={guides} topics={TOPICS.filter((t) => guides.some((g) => g.topic === t))} />}

        {posts.length === 0 && <p className="mt-16 text-paper/60">Nos premiers guides arrivent très bientôt.</p>}
      </div>
    </div>
  );
}
