import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Declaración oficial de participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon.es y Amazon.com.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl uppercase sm:text-5xl">
          Aviso de Afiliados de Amazon
        </h1>
        <div className="space-y-4 rounded-3xl border border-[#E3B23C]/25 bg-[#1A150E] p-7 text-sm leading-relaxed text-[#F6EEDC]/84 sm:p-9">
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de <strong>{LEGAL_OWNER.name}</strong> (
            {LEGAL_OWNER.address}), participa en el{" "}
            <strong>Programa de Afiliados de Amazon</strong> (Amazon Services LLC Associates Program
            en <code>amazon.com</code> y Programa de Afiliados de Amazon EU en{" "}
            <code>amazon.es</code>), un programa de publicidad para afiliados diseñado para ofrecer
            a sitios web un modo de obtener comisiones por publicidad incluyendo enlaces hacia
            Amazon.
          </p>
          <p>
            <strong>En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>{" "}
            Esto no supone ningún incremento de precio ni coste adicional para el comprador y nos
            permite financiar análisis independientes, recetas y la guía actualizada de
            hamburgueserías del Perú.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
            filiales. Para cualquier consulta puedes escribir a{" "}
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
