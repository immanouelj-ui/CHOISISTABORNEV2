import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import InstallationRequestForm from "@/components/installation/InstallationRequestForm";
import { ButtonLink } from "@/components/ui/Button";
import { getGuidesForLocalPages, getLocalPage, withoutNetworkClaims } from "@/lib/content";
import GuideTable from "@/components/guides/GuideTable";
import { PRICE_TABLE } from "@/lib/business-guides";
import { COMPANY, QUALIFICATION, TRACK_RECORD, phoneHref } from "@/lib/company";
import { pickShowcaseImage } from "@/lib/images";

// Page mise en cache et recalculée au plus une fois par heure : réponse rapide pour Google et les visiteurs.
export const revalidate = 3600;
export const generateStaticParams = () => [];

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: { departement: string; ville: string };
}): Promise<Metadata> {
  const result = await getLocalPage(params.departement, params.ville);
  if (!result) return {};
  const { city } = result;
  const title = `Installateur borne de recharge ${city.name} (${city.department.code})`;
  const description = `Faites poser votre borne de recharge à ${city.name} : maison, copropriété ou entreprise. Prix indicatifs dès 1 200 € en 7,4 kW, devis gratuit par IRV'OHM.`;
  return {
    // Sans le nom du site : Google coupe les titres au-delà d'environ 60 caractères.
    title: { absolute: title },
    description,
    alternates: { canonical: `/installation-borne-recharge/${params.departement}/${city.slug}` },
    openGraph: {
      title,
      description,
      images: [pickShowcaseImage(city.slug)],
    },
  };
}

export default async function CityInstallationPage({
  params,
}: {
  params: { departement: string; ville: string };
}) {
  const result = await getLocalPage(params.departement, params.ville);
  if (!result) notFound();
  const { city, localPage, siblingCities } = result;
  const guides = await getGuidesForLocalPages();
  const heroImage = pickShowcaseImage(city.slug);

  const storedFaq: { q: string; a: string }[] = localPage.faq ? JSON.parse(localPage.faq) : [];
  const faqEntries = [
    {
      q: `Combien coûte la pose d'une borne à ${city.name} ?`,
      a: "Comptez en général 1 200 à 2 000 € pour une borne 7,4 kW, pose comprise. Le prix dépend surtout de la distance au tableau électrique et des travaux. Le devis est gratuit.",
    },
    ...storedFaq.filter((item) => withoutNetworkClaims(item.a) === item.a),
  ];
  const content = withoutNetworkClaims(localPage.content);

  const crumbs = [
    { label: "Accueil", href: "/" },
    { label: "Installation borne de recharge", href: "/installation-borne-recharge" },
    { label: city.department.name, href: `/installation-borne-recharge/${city.department.slug}` },
    { label: city.name },
  ];

  // Un service proposé dans la ville, pas un établissement : déclarer une adresse
  // locale inexistante est contraire aux règles de Google sur les données structurées.
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Installation de borne de recharge à ${city.name}`,
    serviceType: "Installation de borne de recharge",
    areaServed: { "@type": "City", name: city.name },
    provider: { "@type": "Organization", name: COMPANY.legalName, telephone: COMPANY.phone, url: SITE_URL },
    url: `${SITE_URL}/installation-borne-recharge/${city.department.slug}/${city.slug}`,
  };

  const faqJsonLd = faqEntries.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqEntries.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-32 md:px-12">
      <div className="mx-auto max-w-content">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs, SITE_URL)) }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
        {faqJsonLd && (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        )}

        <div className="mb-6"><Breadcrumbs items={crumbs} /></div>
        <p className="mb-4 text-sm uppercase tracking-[0.2em] text-charge">
          Installation borne de recharge — {city.department.name}
        </p>
        <h1 className="max-w-3xl font-display text-display-2 font-light text-paper">Installateur de borne de recharge à {city.name}</h1>
        <p className="mt-6 max-w-2xl text-lg text-paper/75">{withoutNetworkClaims(localPage.intro)}</p>
        <p className="mt-4 text-sm text-paper/75">
          {COMPANY.legalName}, basée à {COMPANY.city}. {TRACK_RECORD}.{" "}
          <a href={QUALIFICATION.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{QUALIFICATION.label}</a>
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink href={`#devis-${city.slug}`} size="lg">Demander un devis à {city.name}</ButtonLink>
          <ButtonLink href={phoneHref()} variant="secondary" size="lg">{COMPANY.phone}</ButtonLink>
        </div>

        <div className="relative mt-12 aspect-[21/9] w-full overflow-hidden rounded-3xl bg-ink-raised">
          <Image
            src={heroImage}
            alt={`Installation de borne de recharge à ${city.name}`}
            fill
            sizes="(min-width: 1024px) 1200px, 100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="mt-16 grid gap-16 lg:grid-cols-[1.2fr_1fr]">
          <article className="prose-invert min-w-0 max-w-none space-y-6 text-paper/80">
            <h2 className="font-display text-2xl text-paper">Poser une borne à {city.name}</h2>
            {content.split("\n\n").filter(Boolean).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <h2 className="pt-4 font-display text-2xl text-paper">Prix indicatifs, pose comprise</h2>
            <GuideTable {...PRICE_TABLE} caption="Prix indicatifs d'une borne de recharge posée" />
            <p>
              Ces fourchettes concernent une installation courante. Le détail est expliqué dans notre{" "}
              <Link href="/guides/prix-installation-borne-de-recharge" className="underline underline-offset-4">guide des prix</Link>.
            </p>
            <h2 className="pt-4 font-display text-2xl text-paper">Comment se passe votre projet</h2>
            <ol className="list-decimal space-y-3 pl-6">
              <li>Vous décrivez votre logement, votre voiture et l&apos;emplacement prévu.</li>
              <li>Nous étudions la distance au tableau et les protections nécessaires.</li>
              <li>Vous recevez un devis gratuit, sans engagement.</li>
              <li>La borne est posée, testée et vous est expliquée.</li>
            </ol>
          </article>

          <div id={`devis-${city.slug}`}>
            <InstallationRequestForm source={`LOCAL_${city.slug.toUpperCase()}`} />
          </div>
        </div>

        {faqEntries.length > 0 && (
          <div className="mt-24 max-w-3xl">
            <h2 className="mb-8 font-display text-display-3 font-light text-paper">
              Questions fréquentes — {city.name}
            </h2>
            <div className="space-y-4">
              {faqEntries.map((item) => (
                <details key={item.q} className="group rounded-2xl border border-line p-6">
                  <summary className="cursor-pointer list-none font-display text-paper marker:content-none">
                    {item.q}
                  </summary>
                  <p className="mt-3 text-paper/70">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        <div className="mt-24 grid gap-16 md:grid-cols-2">
          {siblingCities.length > 0 && (
            <div>
              <h2 className="mb-6 font-display text-lg text-paper">
                Installation borne de recharge dans {city.department.name}
              </h2>
              <div className="flex flex-wrap gap-2">
                {siblingCities.map((sibling) => (
                  <Link
                    key={sibling.id}
                    href={`/installation-borne-recharge/${city.department.slug}/${sibling.slug}`}
                    className="rounded-full border border-line px-4 py-2 text-sm text-paper/80 transition hover:border-charge hover:text-paper"
                  >
                    {sibling.name}
                  </Link>
                ))}
              </div>
              <Link
                href={`/installation-borne-recharge/${city.department.slug}`}
                className="mt-4 inline-block text-sm text-paper/60 underline-offset-4 hover:text-paper hover:underline"
              >
                Voir tout le département {city.department.name} →
              </Link>
            </div>
          )}

          {guides.length > 0 && (
            <div>
              <h2 className="mb-6 font-display text-lg text-paper">Guides utiles</h2>
              <ul className="space-y-3">
                {guides.map((guide) => (
                  <li key={guide.id}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="text-sm text-paper/80 underline-offset-4 transition hover:text-paper hover:underline"
                    >
                      {guide.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
