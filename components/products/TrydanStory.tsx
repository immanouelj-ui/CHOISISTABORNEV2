import Image from "next/image";

const FEATURES = [
  { title: "Programmation par créneaux", text: "Rechargez aux heures les moins chères, en automatique ou en manuel." },
  { title: "Puissance ajustée à la maison", text: "Avec un compteur ou un module compatible, vendu en option, la borne suit votre consommation et évite les surcharges." },
  { title: "Alexa et Home Assistant", text: "La borne s'intègre à votre installation domotique." },
  { title: "API ouverte", text: "Protocole OCPP 1.6 JSON et API pour les développeurs." },
];

/** Pilotage de la borne, sur les fiches V2C Trydan. Fonctions : boutique V2C, page Trydan ISO 15118-20. */
export default function TrydanStory({ hasCable }: { hasCable: boolean }) {
  return (
    <section aria-label="Piloter la V2C Trydan" className="bg-ink px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-content">
        <div data-reveal className="grid overflow-hidden rounded-3xl bg-paper text-white lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto">
            <Image
              src="/images/products/hd/v2c-trydan-application.webp"
              alt="Suivi de la recharge sur un ordinateur, à côté d'une borne V2C Trydan"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-6 sm:p-10 lg:p-12">
            <h2 className="font-display text-display-3 font-semibold">Contrôle total, en local ou dans le cloud</h2>
            <p className="mt-4 leading-7 text-white/75">Vous pilotez la borne en temps réel avec V2C Cloud, l&apos;application gratuite du fabricant.</p>
            <ul className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title} className="border-t-2 border-charge pt-4">
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {!hasCable && <p className="mt-3 text-xs text-fog">Photo du fabricant : elle montre la version avec câble.</p>}
      </div>
    </section>
  );
}
