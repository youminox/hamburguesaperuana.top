import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso",
  description: `Términos y condiciones de uso de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl uppercase sm:text-5xl">Términos y Condiciones</h1>
        <div className="space-y-4 rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-7 text-sm leading-relaxed text-[#F6EEDC]/82 sm:p-9">
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong> implica la aceptación de estos
            términos. El titular legal del sitio es <strong>{LEGAL_OWNER.name}</strong>, domiciliado
            en <strong>{LEGAL_OWNER.address}</strong> (contacto:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#E3B23C] underline">
              {LEGAL_OWNER.email}
            </a>
            ).
          </p>
          <h2 className="font-display text-xl text-[#E3B23C]">1. Carácter informativo</h2>
          <p>
            Las direcciones, precios referenciales en soles y cartas de hamburgueserías del Perú son
            informativos y pueden ser modificados por cada establecimiento. Del mismo modo, los
            precios y disponibilidad de productos en Amazon corresponden exclusivamente a Amazon en
            el momento de la compra.
          </p>
          <h2 className="font-display text-xl text-[#E3B23C]">2. Propiedad intelectual</h2>
          <p>
            Todos los textos, comparativas, estructuras de datos, calculadoras y fotografías
            originales publicadas en {SITE_DOMAIN} están protegidos por derechos de autor. Queda
            prohibida su reproducción masiva sin autorización expresa.
          </p>
        </div>
      </div>
    </section>
  );
}
