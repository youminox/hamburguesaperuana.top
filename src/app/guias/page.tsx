import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";
import { FORMAT_LABELS, SUBTYPE_LABELS } from "@/lib/types";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Catálogo de Guías, Recetas y Comparativas Activas`,
  description: `Explora todas las guías activas de ${SITE_DOMAIN}: mejores hamburgueserías del Perú, recetas criollas y smash, tendencias Google Trends y equipamiento real en Amazon.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap">
        <header className="rounded-[2rem] border border-[#E3B23C]/25 bg-[#1A150E] p-7 sm:p-10">
          <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#110E09]">
            Catálogo Indexado · {published.length} artículos activos
          </span>
          <h1 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
            Todas las Guías, Recetas y Análisis
          </h1>
          <div className="mt-5 flex flex-wrap gap-2">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className="rounded-full border border-[#F6EEDC]/20 bg-[#110E09] px-3.5 py-1.5 text-xs font-semibold text-[#F6EEDC]/85 transition hover:border-[#E3B23C] hover:text-[#E3B23C]"
              >
                {c.shortName}
              </Link>
            ))}
          </div>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {published.slice(0, 36).map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}/`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] transition hover:-translate-y-1 hover:border-[#E3B23C]/55"
            >
              {item.requiresImage && item.image && (
                <div className="aspect-[3/2] w-full overflow-hidden bg-[#0D0B08]">
                  <img
                    src={item.image}
                    alt={item.imageAlt || item.title}
                    width={item.imageWidth || 840}
                    height={item.imageHeight || 560}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E3B23C]">
                    {item.transactionalSubtype
                      ? SUBTYPE_LABELS[item.transactionalSubtype]
                      : FORMAT_LABELS[item.contentFormat]}
                  </span>
                  <h2 className="font-display mt-1.5 text-lg leading-snug text-[#F6EEDC] group-hover:text-[#E3B23C]">
                    {item.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs text-[#F6EEDC]/70">
                    {item.metaDescription}
                  </p>
                </div>
                <span className="mt-4 text-xs font-bold text-[#E3B23C]">Leer guía →</span>
              </div>
            </Link>
          ))}
        </div>

        {published.length > 36 && (
          <div className="mt-10 rounded-2xl border border-[#E3B23C]/25 bg-[#1A150E] p-6 text-center text-sm">
            <p className="text-[#F6EEDC]/80">
              Para explorar los {published.length} artículos activos sin recargar, navega por cada
              categoría especializada o visita el{" "}
              <Link href="/mapa-del-sitio/" className="font-bold text-[#E3B23C] underline">
                Mapa del Sitio completo
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
