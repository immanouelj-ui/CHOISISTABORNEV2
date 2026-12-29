import type { Metadata } from "next";
import Simulator from "@/components/simulator/Simulator";
import { getAllProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Simulateur — Trouvez votre borne idéale",
  description: "Répondez à quelques questions pour trouver la borne de recharge adaptée à votre véhicule et votre logement.",
};

export default async function SimulateurPage() {
  const products = (await getAllProducts()).filter((p) => p.productType === "CHARGER");

  return (
    <div className="min-h-screen bg-ink px-6 pb-20 pt-32 md:px-12 md:pt-36">
      <div className="mx-auto mb-10 max-w-2xl">
        <h1 className="font-display text-display-2 font-semibold text-paper">Trouvez votre borne en 5 questions</h1>
      </div>
      <Simulator products={products} />
    </div>
  );
}
