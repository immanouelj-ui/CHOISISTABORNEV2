import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, MapPin } from "lucide-react";
import InstallationRequestForm from "@/components/installation/InstallationRequestForm";
import { ButtonLink } from "@/components/ui/Button";
import Breadcrumbs, { breadcrumbJsonLd } from "@/components/ui/Breadcrumbs";
import { prisma } from "@/lib/prisma";
import { COMPANY, QUALIFICATION, TRACK_RECORD, phoneHref } from "@/lib/company";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Installation de borne de recharge par un professionnel qualifié",
  description:
    "Faites installer votre borne de recharge par un professionnel qualifié IRVE : maison, copropriété ou entreprise. Devis gratuit et sans engagement.",
  alternates: { canonical: "/installation" },
  openGraph: {
    title: "Installation de borne de recharge — CHOISISTABORNE",
    description: "Devis gratuit pour la pose de votre borne par un professionnel qualifié IRVE.",
    images: ["/images/products/chargepoint-home-flex-installation.webp"],
  },
};

const STEPS = [
  { title: "Choisissez votre borne", text: "Sélectionnez la borne adaptée à votre véhicule et à votre logement dans notre catalogue." },
  { title: "Décrivez votre besoin", text: "Renseignez votre adresse, votre type de logement et la puissance souhaitée en 2 minutes." },
  { title: "Nous étudions votre projet", text: "L'équipe IRV'OHM vous contacte pour préciser votre besoin et établir un devis personnalisé." },
  { title: "Votre installation est planifiée", text: "Vous validez le devis et convenez ensemble d'une date d'intervention." },
  { title: "Votre borne est installée", text: "L'installateur pose et met en service votre borne dans le respect des normes en vigueur." },
];

const ADVANTAGES = [
  "Pose par un professionnel qualifié IRVE (Infrastructures de Recharge pour Véhicules Électriques)",
  "Devis gratuit et sans engagement",
  "Intervention en maison, appartement, copropriété ou entreprise",
  "Éligibilité aux aides à l'installation lorsque votre situation le permet",
  "Suivi de votre demande directement depuis votre espace client",
];

const FAQ = [
  {
    q: "Combien coûte l'installation d'une borne de recharge ?",
    a: "Le coût dépend de la distance entre votre tableau électrique et l'emplacement de la borne, de la puissance choisie et d'éventuels travaux annexes (tranchée, mise à la terre). Un devis précis vous est transmis après l'étude de votre demande.",
  },
  {
    q: "Faut-il un électricien qualifié pour installer une borne ?",
    a: "Oui. L'installation d'une borne de recharge doit être réalisée par un professionnel qualifié IRVE, seul habilité à garantir la sécurité de l'installation et l'accès à certaines aides.",
  },
  {
    q: "Puis-je faire installer une borne achetée ailleurs ?",
    a: "Notre service d'installation est avant tout pensé pour accompagner l'achat d'une borne sur CHOISISTABORNE, mais indiquez-le nous dans le formulaire : nous étudierons votre demande.",
  },
  {
    q: "Combien de temps faut-il pour être recontacté ?",
    a: "Notre équipe revient vers vous sous 48h ouvrées pour qualifier votre projet et préparer votre devis d'installation.",
  },
];

export default async function InstallationPage({
  searchParams,
}: {
  searchParams: { produit?: string };
}) {
  const product = searchParams.produit
    ? await prisma.product.findUnique({ where: { slug: searchParams.produit }, select: { id: true, name: true } })
    : null;

  const cities = await prisma.city.findMany({
    where: { localPage: { isPublished: true } },
    include: { department: true },
    orderBy: { name: "asc" },
    take: 12,
  });

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const crumbs = [{ label: "Accueil", href: "/" }, { label: "Installation" }];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs, SITE_URL)) }}
      />

      <section className="bg-ink px-6 pb-16 pt-24 md:px-12 md:pb-20 md:pt-28">
        <div className="mx-auto grid max-w-content items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="rise-in">
            <Breadcrumbs items={crumbs} />
            <h1 className="mt-8 font-display text-display-2 font-semibold text-paper">
              Faites installer votre borne de recharge
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-paper/75">
              {COMPANY.legalName}, notre entreprise d&apos;installation basée à {COMPANY.city}, étudie votre projet
              partout en France. Le devis est gratuit et sans engagement.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#devis" size="lg">Demander un devis</ButtonLink>
              <ButtonLink href={phoneHref()} variant="secondary" size="lg">{COMPANY.phone}</ButtonLink>
            </div>
            <p className="mt-6 text-sm text-paper/75">
              {TRACK_RECORD}.{" "}
              <a href={QUALIFICATION.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-paper">{QUALIFICATION.label}</a>
            </p>
          </div>
          <div className="unveil relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-ink-raised lg:aspect-square">
            <Image
              data-parallax
              src="/images/products/chargepoint-home-flex-installation.webp"
              alt="Borne de recharge murale branchée à une voiture électrique dans un garage"
              fill
              priority
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-ink px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-content">
          <h2 className="mb-10 font-display text-display-3 font-semibold text-paper">Comment ça marche</h2>
          <div className="relative">
            <div data-draw aria-hidden="true" className="absolute left-0 right-0 top-5 hidden h-0.5 bg-charge md:block" />
            <ol data-reveal-group className="grid gap-8 md:grid-cols-5 md:gap-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative flex gap-5 md:block">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charge font-display font-semibold text-white ring-8 ring-ink">{index + 1}</span>
                  <div className="md:mt-5 md:pr-4">
                    <h3 className="font-display text-lg font-semibold text-paper">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-paper/75">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section data-curtain className="bg-ink-soft px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-content gap-16 lg:grid-cols-2">
          <div>
            <h2 className="mb-8 font-display text-display-3 font-semibold text-paper">Pourquoi passer par CHOISISTABORNE</h2>
            <ul data-reveal-group className="space-y-4">
              {ADVANTAGES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-paper/80">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-charge" size={20} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {cities.length > 0 && (
              <div className="mt-12">
                <h3 className="mb-4 flex items-center gap-2 font-display text-lg text-paper">
                  <MapPin size={18} className="text-charge" /> Zones d&apos;intervention
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cities.map((city) => (
                    <Link
                      key={city.id}
                      href={`/installation-borne-recharge/${city.department.slug}/${city.slug}`}
                      className="rounded-full border border-line px-4 py-2 text-sm text-paper/80 transition hover:border-charge hover:text-paper"
                    >
                      {city.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div id="devis" className="scroll-mt-24">
            <InstallationRequestForm
              source="PAGE_INSTALLATION"
              productId={product?.id}
              productName={product?.name}
            />
          </div>
        </div>
      </section>

      <section className="bg-ink px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-10 font-display text-display-3 font-semibold text-paper">Questions fréquentes</h2>
          <div className="space-y-4">
            {FAQ.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-line p-6">
                <summary className="cursor-pointer list-none font-display text-paper marker:content-none">
                  {item.q}
                </summary>
                <p className="mt-3 text-paper/70">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
