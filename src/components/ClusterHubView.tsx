import Link from "next/link";
import type { ClusterConfig } from "@/lib/site";
import { FORMAT_LABELS, SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";

interface ClusterHubViewProps {
  cluster: ClusterConfig;
  articles: ArticleCardDTO[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

export default function ClusterHubView({
  cluster,
  articles,
  currentPage,
  totalPages,
  totalCount,
}: ClusterHubViewProps) {
  return (
    <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC]">
      <div className="wrap">
        <nav
          aria-label="Migas de pan"
          className="mb-6 flex items-center gap-2 text-xs text-[#F6EEDC]/65"
        >
          <Link href="/" className="hover:text-[#E3B23C]">
            Inicio
          </Link>
          <span>/</span>
          <span className="text-[#E3B23C]">{cluster.shortName}</span>
        </nav>

        <header className="rounded-[2rem] border border-[#E3B23C]/25 bg-[#1A150E] p-7 sm:p-10">
          <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#110E09]">
            {cluster.badge} · {totalCount} guías activas
          </span>
          <h1 className="font-display mt-4 text-3xl uppercase leading-tight sm:text-5xl">
            {cluster.name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#F6EEDC]/78 sm:text-base">
            {cluster.description}
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}/`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3B23C]/55"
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
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#E3B23C]">
                    {item.transactionalSubtype
                      ? SUBTYPE_LABELS[item.transactionalSubtype]
                      : FORMAT_LABELS[item.contentFormat]}
                  </span>
                  <h2 className="font-display mt-2 text-xl leading-snug text-[#F6EEDC] group-hover:text-[#E3B23C]">
                    {item.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#F6EEDC]/72">
                    {item.metaDescription}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#F6EEDC]/10 pt-3 text-xs">
                  <span className="text-[#F6EEDC]/55">{item.readTime}</span>
                  <span className="font-bold text-[#E3B23C]">Leer análisis →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Clean Crawl-Friendly HTML Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Paginación de categoría"
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
              const href =
                p === 1 ? `/categoria/${cluster.id}/` : `/categoria/${cluster.id}/page/${p}/`;
              return (
                <Link
                  key={p}
                  href={href}
                  className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3.5 text-xs font-bold transition ${
                    p === currentPage
                      ? "bg-[#E3B23C] text-[#110E09]"
                      : "border border-[#F6EEDC]/20 bg-[#1A150E] text-[#F6EEDC] hover:border-[#E3B23C]"
                  }`}
                >
                  {p}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
