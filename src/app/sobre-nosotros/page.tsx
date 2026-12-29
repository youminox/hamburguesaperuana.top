import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Cómo investigamos hamburgueserías en el Perú, validamos recetas con gramajes exactos y evaluamos prensas, planchas y picadoras de Amazon en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-4xl space-y-8">
        <header className="space-y-3">
          <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#110E09]">
            E-E-A-T · Metodología Independiente
          </span>
          <h1 className="font-display text-3xl uppercase sm:text-5xl">
            Sobre Nosotros y Cómo Evaluamos
          </h1>
          <p className="text-base leading-relaxed text-[#F6EEDC]/78">
            <strong>{SITE_DOMAIN}</strong> es un proyecto editorial independiente propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="text-[#E3B23C] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicado al universo de la hamburguesa peruana, las smash
            burgers y el equipamiento de cocina real disponible en Amazon.
          </p>
        </header>

        <div className="space-y-6 rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-7 text-sm leading-relaxed text-[#F6EEDC]/85 sm:p-9">
          <h2 className="font-display text-2xl text-[#E3B23C]">
            1. Cómo seleccionamos los 55 puntos burger del Perú
          </h2>
          <p>
            Evaluamos trayectoria local, reconocimientos gastronómicos (como Premios Summum y
            Somos), consistencia en técnica de sellado, calidad de panadería (pan de papa, brioche,
            masa madre o pan francés sanguchero), equilibrio de salsas peruanas y relación
            calidad-precio en soles. No aceptamos pagos para alterar puestos del ranking.
          </p>

          <h2 className="font-display text-2xl text-[#E3B23C]">
            2. Metodología técnica en comparativas de Amazon
          </h2>
          <p>
            En nuestros análisis de prensas smash, planchas reversibles, sartenes de hierro fundido,
            picadoras de carne, termómetros y parrillas contrastamos fichas técnicas verificables:
            espesor y masa térmica del metal, grado de acero inoxidable (304 vs 430), potencia real
            de motor y calibre de discos, facilidad de limpieza, durabilidad y disponibilidad tanto
            en Amazon España como en Amazon USA/Latinoamérica.
          </p>

          <h2 className="font-display text-2xl text-[#E3B23C]">
            3. Precisión culinaria e inocuidad alimentaria
          </h2>
          <p>
            Todas nuestras recetas y guías técnicas indican pesos en gramos, proporciones reales de
            grasa (80/20 y 75/25) y temperaturas seguras en grados Celsius (°C) alineadas con las
            directrices sanitarias de carne molida (71 °C en el centro para eliminar patógenos).
          </p>

          <p className="pt-2 text-xs text-[#F6EEDC]/65">
            Consultas editoriales o correcciones:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#E3B23C] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
