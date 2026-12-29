import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Mapa del Sitio — Todas las Páginas Activas",
  description: `Índice HTML rastreable de categorías, herramientas y guías activas publicadas en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap max-w-5xl space-y-10">
        <header>
          <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#110E09]">
            Mapa HTML Indexable · {published.length} artículos activos
          </span>
          <h1 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
            Mapa del Sitio de {SITE_DOMAIN}
          </h1>
        </header>

        <div className="rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-6 sm:p-8">
          <h2 className="font-display text-2xl text-[#E3B23C]">Páginas Principales</h2>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <li>
              <Link href="/" className="hover:text-[#E3B23C] hover:underline">
                Inicio &amp; Mapa de 55 Hamburgueserías del Perú
              </Link>
            </li>
            <li>
              <Link
                href="/calculadora-hamburguesas/"
                className="hover:text-[#E3B23C] hover:underline"
              >
                Calculadora de Blend 80/20 y Parrillada
              </Link>
            </li>
            <li>
              <Link href="/guias/" className="hover:text-[#E3B23C] hover:underline">
                Catálogo de Guías Activas
              </Link>
            </li>
            <li>
              <Link
                href="/carlos-eden-lingan-borja/"
                className="hover:text-[#E3B23C] hover:underline"
              >
                Propietario: CARLOS EDEN LINGAN BORJA
              </Link>
            </li>
            <li>
              <Link href="/sobre-nosotros/" className="hover:text-[#E3B23C] hover:underline">
                Sobre Nosotros y Metodología
              </Link>
            </li>
            <li>
              <Link
                href="/aviso-afiliados-amazon/"
                className="hover:text-[#E3B23C] hover:underline"
              >
                Aviso de Afiliados de Amazon
              </Link>
            </li>
            <li>
              <Link
                href="/politica-de-privacidad/"
                className="hover:text-[#E3B23C] hover:underline"
              >
                Política de Privacidad
              </Link>
            </li>
            <li>
              <Link
                href="/terminos-y-condiciones/"
                className="hover:text-[#E3B23C] hover:underline"
              >
                Términos y Condiciones
              </Link>
            </li>
            <li>
              <Link href="/aviso-legal/" className="hover:text-[#E3B23C] hover:underline">
                Aviso Legal
              </Link>
            </li>
          </ul>
        </div>

        {CLUSTERS.map((cluster) => {
          const items = published.filter((a) => a.cluster === cluster.id);
          if (items.length === 0) return null;
          return (
            <div
              key={cluster.id}
              className="rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl text-[#E3B23C]">
                  <Link href={`/categoria/${cluster.id}/`} className="hover:underline">
                    {cluster.name}
                  </Link>
                </h2>
                <span className="text-xs text-[#F6EEDC]/60">{items.length} activas</span>
              </div>
              <ul className="mt-4 grid gap-2 text-xs text-[#F6EEDC]/82 sm:grid-cols-2">
                {items.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/${a.slug}/`} className="hover:text-[#E3B23C] hover:underline">
                      • {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
