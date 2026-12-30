import Image from "next/image";
import type { ReactNode } from "react";
import LoopVideo from "@/components/ui/LoopVideo";

const HD = "/images/products/hd";

export const FacadesVideo = () => (
  <LoopVideo src="/videos/teltonika-facades.mp4" poster={`${HD}/teltonika-video-facades.webp`} label="Animation : les façades de couleur de la borne Teltonika défilent" />
);
export const WOOD_NOTE = "L'animation du fabricant montre aussi une façade en bois, que nous ne vendons pas.";

/** Animations et photos du fabricant, sur les fiches des bornes Teltonika. */
export default function TeltonikaStory() {
  const rows: { title: string; text: string; note?: string; media: ReactNode }[] = [
    {
      title: "Une façade à votre goût",
      text: "Gris, noir, bordeaux, blanc ou marron : choisissez la couleur qui va avec votre mur. Le prix est le même pour toutes.",
      note: WOOD_NOTE,
      media: <FacadesVideo />,
    },
    {
      title: "Comment elle est faite",
      text: "Un support se fixe au mur, l'électronique et le boîtier viennent dessus, puis la façade ferme l'ensemble. La pose et le raccordement sont à confier à un électricien qualifié IRVE.",
      media: <LoopVideo src="/videos/teltonika-montage.mp4" poster={`${HD}/teltonika-video-montage.webp`} label="Animation : les éléments de la borne Teltonika s'assemblent" />,
    },
    {
      title: "Un badge pour lancer la charge",
      text: "Vous pouvez réserver la borne aux personnes de votre choix : la charge démarre alors avec un badge NFC ou depuis l'application. Une carte et un badge sont fournis.",
      media: (
        <div className="relative aspect-video overflow-hidden rounded-3xl border border-line">
          <Image src={`${HD}/teltonika-badge-nfc.webp`} alt="Carte NFC Teltonika présentée sur le côté de la borne" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      ),
    },
  ];

  return (
    <section aria-label="La Teltonika EVC3 en images" className="bg-ink px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-content space-y-14 md:space-y-20">
        {rows.map((row, i) => (
          <div key={row.title} data-reveal className={`grid items-center gap-7 md:gap-14 ${i % 2 ? "md:grid-cols-[0.8fr_1.2fr]" : "md:grid-cols-[1.2fr_0.8fr]"}`}>
            <div className={i % 2 ? "md:order-2" : ""}>{row.media}</div>
            <div>
              <h2 className="font-display text-display-3 font-semibold text-paper">{row.title}</h2>
              <p className="mt-4 max-w-md leading-7 text-paper/75">{row.text}</p>
              {row.note && <p className="mt-3 max-w-md text-xs leading-5 text-fog">{row.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
