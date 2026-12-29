import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Aviso Legal y Contacto",
  description: `Datos identificativos del titular legal de ${SITE_DOMAIN}: ${LEGAL_OWNER.name}, Lima, Perú.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-4xl space-y-6">
        <h1 className="font-display text-3xl uppercase sm:text-5xl">Aviso Legal y Contacto</h1>
        <div className="space-y-4 rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-7 text-sm leading-relaxed text-[#F6EEDC]/82 sm:p-9">
          <p>
            En cumplimiento de los principios de transparencia digital, se informa que el dominio{" "}
            <strong>{SITE_DOMAIN}</strong> pertenece íntegramente a:
          </p>
          <ul className="space-y-1.5 rounded-2xl border border-[#F6EEDC]/10 bg-[#110E09] p-5">
            <li>
              <strong>Titular legal:</strong> {LEGAL_OWNER.name}
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-[#E3B23C] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
            <li>
              <strong>Página oficial del propietario:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="text-[#E3B23C] underline">
                Ver perfil y trayectoria editorial →
              </Link>
            </li>
          </ul>
          <p>
            Si eres propietario de una hamburguesería listada en nuestra guía del Perú y deseas
            actualizar una dirección, horario o carta, escríbenos directamente a{" "}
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
