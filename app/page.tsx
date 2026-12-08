import Link from "next/link";

export const metadata = {
  title: "Accessoires & gadgets pour la recharge électrique",
  description:
    "Découvrez une sélection d'accessoires premium pour organiser, protéger et simplifier la recharge de votre voiture électrique.",
};

const univers = [
  {
    number: "01",
    title: "Ranger",
    description: "Supports muraux, organiseurs, sacs de transport et solutions de rangement pour garder votre câble toujours à sa place.",
    detail: "Une zone de recharge nette et organisée",
  },
  {
    number: "02",
    title: "Protéger",
    description: "Housses, protections de connecteurs et accessoires conçus pour préserver votre équipement au quotidien.",
    detail: "Des accessoires choisis pour durer",
  },
  {
    number: "03",
    title: "Améliorer",
    description: "Éclairage de garage, petits équipements connectés et gadgets pratiques pour rendre chaque recharge plus simple.",
    detail: "La technologie utile, sans superflu",
  },
  {
    number: "04",
    title: "Emporter",
    description: "Pochettes, sacs et organiseurs pour transporter câbles, adaptateurs et accessoires dans votre coffre.",
    detail: "Tout retrouver, même en déplacement",
  },
];

const engagements = [
  ["Sélection exigeante", "Des accessoires choisis pour leur utilité, leur finition et leur cohérence avec la recharge VE."],
  ["Compatibilité claire", "Des informations lisibles pour choisir le bon accessoire selon votre câble et votre équipement."],
  ["Conseils spécialisés", "Un univers dédié à la recharge électrique, avec des guides pour faire les bons choix."],
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-ink text-paper">
      <section className="relative isolate flex min-h-[82svh] items-end overflow-hidden bg-[#10151b] px-6 pb-16 pt-36 md:min-h-[88svh] md:px-12 md:pb-24">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute -right-24 top-12 h-[32rem] w-[32rem] rounded-full border border-white/10 md:right-16 md:top-0 md:h-[46rem] md:w-[46rem]" />
          <div className="absolute right-8 top-28 h-[24rem] w-[24rem] rounded-full border border-white/10 md:right-44 md:top-28 md:h-[34rem] md:w-[34rem]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-[#10151b]/30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_38%,rgba(47,107,255,0.22),transparent_48%)]" />
        </div>
        <div className="mx-auto w-full max-w-content">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.28em] text-charge-bright">
            L'univers des accessoires de recharge VE
          </p>
          <h1 className="max-w-5xl font-display text-display-1 font-light leading-none text-paper">
            La recharge,<br />
            <span className="font-semibold">bien pensée.</span>
          </h1>
          <p className="mt-8 max-w-xl text-base leading-7 text-paper/70 md:text-lg">
            Des accessoires utiles, des gadgets bien choisis et des solutions élégantes
            pour organiser votre espace de recharge et simplifier vos déplacements.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/guides" className="inline-flex items-center rounded-full bg-paper px-7 py-4 text-sm font-semibold text-ink transition hover:bg-charge hover:text-white">
              Explorer nos conseils
            </Link>
            <Link href="/contact" className="inline-flex items-center rounded-full border border-white/30 px-7 py-4 text-sm font-medium text-paper transition hover:border-white">
              Nous contacter
            </Link>
          </div>
          <p className="mt-12 text-xs uppercase tracking-[0.2em] text-paper/40">
            Ranger · Protéger · Connecter · Voyager
          </p>
        </div>
      </section>

      <section id="univers" className="px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-content">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-charge-bright">La boutique spécialisée</p>
              <h2 className="max-w-2xl font-display text-display-2 font-light">
                Chaque détail compte autour de votre recharge.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-paper/60">
              Du garage au coffre de votre voiture, retrouvez les accessoires qui rendent
              l'expérience électrique plus pratique et mieux organisée.
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-2">
            {univers.map((item) => (
              <article key={item.number} className="group min-h-[270px] bg-ink-soft p-8 transition-colors hover:bg-ink-raised md:p-10">
                <div className="flex items-start justify-between">
                  <span className="text-xs tracking-[0.2em] text-charge-bright">{item.number}</span>
                  <span aria-hidden="true" className="text-2xl text-white/30 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-charge-bright">↗</span>
                </div>
                <h3 className="mt-12 font-display text-3xl font-light">{item.title}</h3>
                <p className="mt-4 max-w-md text-sm leading-6 text-paper/65">{item.description}</p>
                <p className="mt-7 text-xs uppercase tracking-[0.12em] text-paper/40">{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#111820] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto grid max-w-content gap-14 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.25em] text-charge-bright">L'esprit ChoisisTaBorne</p>
            <h2 className="font-display text-display-2 font-light">
              Du pratique.<br />Du beau.<br /><span className="font-semibold">Du vraiment utile.</span>
            </h2>
          </div>
          <div className="space-y-8">
            {engagements.map(([title, description], index) => (
              <div key={title} className="border-b border-white/10 pb-7">
                <div className="flex gap-5">
                  <span className="pt-1 text-xs text-charge-bright">0{index + 1}</span>
                  <div>
                    <h3 className="text-lg font-medium">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-paper/60">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-24 md:px-12 md:py-28">
        <div className="mx-auto flex max-w-content flex-col justify-between gap-8 rounded-3xl border border-white/10 bg-ink-soft p-8 md:flex-row md:items-center md:p-14">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.25em] text-charge-bright">Besoin d'un conseil ?</p>
            <h2 className="max-w-xl font-display text-display-3 font-light">
              Trouvons les accessoires adaptés à votre installation.
            </h2>
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center justify-center rounded-full bg-charge px-7 py-4 text-sm font-semibold text-white transition hover:bg-charge-bright">
            Parler à l'équipe
          </Link>
        </div>
      </section>
    </main>
  );
}
