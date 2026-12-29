import type { Metadata } from "next";
import BurgerBlendCalculator from "@/components/BurgerBlendCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Blend 80/20, Gramaje Smash y Parrillada Burger`,
  description: `Calcula kilos exactos de carne molida (aguja y pecho en Perú), grasa 80/20, merma de cocción, panes brioche, queso cheddar y papas nativas por persona en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/calculadora-hamburguesas/` },
};

export default function CalculadoraPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);
  return (
    <div className="pt-16">
      <BurgerBlendCalculator publishedSlugs={publishedSlugs} />
    </div>
  );
}
