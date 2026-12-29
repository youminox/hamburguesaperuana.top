import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Política de privacidad y tratamiento de datos personales de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl uppercase sm:text-5xl">Política de Privacidad</h1>
        <div className="space-y-4 rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-7 text-sm leading-relaxed text-[#F6EEDC]/82 sm:p-9">
          <p>
            El presente sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en <strong>{LEGAL_OWNER.address}</strong>,
            con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#E3B23C] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="font-display text-xl text-[#E3B23C]">1. Datos que recopilamos</h2>
          <p>
            No exigimos registro de usuario para consultar nuestras guías, mapa de hamburgueserías
            ni recetas. Cuando utilizas voluntariamente nuestro chat asesor en línea o solicitas
            geolocalización en el navegador (“Cerca de mí”), la ubicación GPS se procesa localmente
            en tu dispositivo para calcular distancias sin almacenarse en nuestros servidores. Las
            consultas del chat se guardan únicamente para responderte y mejorar la calidad de las
            guías.
          </p>
          <h2 className="font-display text-xl text-[#E3B23C]">
            2. Cookies, Google AdSense y Amazon Afiliados
          </h2>
          <p>
            Utilizamos servicios de terceros como Google AdSense y los programas de afiliados de
            Amazon.es y Amazon.com, los cuales pueden emplear cookies conforme a sus propias
            políticas para mostrar publicidad relevante o atribuir compras realizadas tras hacer
            clic en un enlace de afiliado.
          </p>
          <h2 className="font-display text-xl text-[#E3B23C]">3. Derechos del usuario</h2>
          <p>
            Puedes solicitar acceso, rectificación o eliminación de cualquier comunicación enviada
            escribiendo a{" "}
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
