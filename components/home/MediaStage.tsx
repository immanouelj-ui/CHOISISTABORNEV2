import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

/** Photo mise en scène : elle s'ouvre au défilement (data-stage, voir Motion). */
export default function MediaStage() {
  return (
    <section className="px-6 py-14 md:px-12 md:py-20" aria-labelledby="lieux">
      <div data-stage className="relative mx-auto max-w-content overflow-hidden rounded-[2rem] bg-night">
        <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/10]">
          <Image
            data-parallax
            src="/images/products/hd/teltocharge-parking.webp"
            alt="Borne Teltonika sur pied, branchée à une voiture électrique sur le parking d'une résidence"
            fill
            sizes="(min-width: 1440px) 1440px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-transparent lg:bg-gradient-to-r lg:from-night/90 lg:via-night/60" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-7 text-white md:p-12 lg:inset-y-0 lg:right-auto lg:flex lg:max-w-xl lg:flex-col lg:justify-center lg:p-16">
          <h2 id="lieux" className="font-display text-display-3 font-semibold">Chez vous, en copropriété ou au travail</h2>
          <p className="mt-4 max-w-md leading-7 text-white/90">
            Des bornes de 7,4 à 22 kW pour la maison comme pour l&apos;entreprise. Comparez les prix et commandez en ligne.
          </p>
          <ButtonLink href="/produits" variant="inverse" size="lg" className="mt-7 self-start">Voir les bornes</ButtonLink>
        </div>
      </div>
    </section>
  );
}
