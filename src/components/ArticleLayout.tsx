import Link from "next/link";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getClusterById, LEGAL_OWNER, SITE_URL } from "@/lib/site";
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsEmbedUrl } from "@/lib/geo";
import { getSpotBySlug } from "@/data/peru-burger-spots";
import {
  FORMAT_LABELS,
  SUBTYPE_LABELS,
  type ArticleCardDTO,
  type ArticleData,
} from "@/lib/types";

interface ArticleLayoutProps {
  article: ArticleData;
  related: ArticleCardDTO[];
}

function toAnchorId(heading: string, idx: number): string {
  const base = heading
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || `seccion-${idx + 1}`;
}

export default function ArticleLayout({ article, related }: ArticleLayoutProps) {
  const cluster = getClusterById(article.cluster);
  const spotFallback = getSpotBySlug(article.slug);
  const spotInfo = article.spotMeta || (spotFallback
    ? {
        name: spotFallback.name,
        city: spotFallback.city,
        district: spotFallback.district,
        address: spotFallback.address,
        lat: spotFallback.lat,
        lng: spotFallback.lng,
        priceRange: spotFallback.priceRange,
        signatureBurger: spotFallback.signatureBurger,
        styleTag: spotFallback.styleTag,
      }
    : undefined);

  const hasPhoto = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  const tocItems = (article.sections || []).map((s, idx) => ({
    id: s.id || toAnchorId(s.heading, idx),
    heading: s.heading,
  }));

  const formatBadge =
    article.type === "transactional" && article.transactionalSubtype
      ? SUBTYPE_LABELS[article.transactionalSubtype]
      : FORMAT_LABELS[article.contentFormat || "guide"];

  const canonical = `${SITE_URL}/${article.slug}/`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      ...(cluster
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: cluster.shortName,
              item: `${SITE_URL}/categoria/${cluster.id}/`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: cluster ? 3 : 2,
        name: article.title,
        item: canonical,
      },
    ],
  };

  const articleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    mainEntityOfPage: canonical,
    datePublished: article.publishedAt || article.releaseAt,
    dateModified: article.updatedAt || article.releaseAt,
    inLanguage: "es",
    author: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    },
    publisher: {
      "@type": "Organization",
      name: "HamburguesaPeruana.top",
      url: `${SITE_URL}/`,
    },
    ...(hasPhoto && article.image
      ? { image: `${SITE_URL}${article.image}` }
      : {}),
  };

  const itemListSchema =
    article.type === "transactional" &&
    article.products &&
    article.products.length >= 2
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          numberOfItems: article.products.length,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            description: p.bestFor,
          })),
        }
      : null;

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {itemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
        />
      )}

      <article className="bg-[#110E09] pb-20 pt-24 text-[#F6EEDC] sm:pt-28">
        <div className="wrap max-w-5xl">
          {/* Breadcrumbs */}
          <nav
            aria-label="Migas de pan"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#F6EEDC]/65"
          >
            <Link href="/" className="transition hover:text-[#E3B23C]">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link
                  href={`/categoria/${cluster.id}/`}
                  className="transition hover:text-[#E3B23C]"
                >
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#E3B23C] line-clamp-1">{article.title}</span>
          </nav>

          {/* Header: Variant WITH photo (only 20 selected transactional) vs Clean Typographic Header (other 380) */}
          <header className="overflow-hidden rounded-[2rem] border border-[#E3B23C]/25 bg-gradient-to-br from-[#1C160E] via-[#15100A] to-[#110E09] p-6 shadow-2xl sm:p-10">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span className="rounded-full bg-[#E3B23C] px-3 py-1 text-[#110E09]">
                {formatBadge}
              </span>
              {cluster && (
                <Link
                  href={`/categoria/${cluster.id}/`}
                  className="rounded-full border border-[#F6EEDC]/20 px-3 py-1 text-[#F6EEDC]/85 transition hover:border-[#E3B23C] hover:text-[#E3B23C]"
                >
                  {cluster.shortName}
                </Link>
              )}
              <span className="text-[#F6EEDC]/60">
                Actualizado: {article.updatedAt || article.releaseAt} · {article.readTime}
              </span>
            </div>

            <h1 className="font-display mt-5 text-3xl leading-[1.12] text-[#F6EEDC] sm:text-5xl">
              {article.title}
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#F6EEDC]/78 sm:text-base">
              {article.metaDescription}
            </p>

            {/* Affiliate transparency notice */}
            <p className="mt-4 rounded-xl border border-[#F6EEDC]/12 bg-[#110E09]/80 px-3.5 py-2 text-[11px] text-[#F6EEDC]/65">
              Transparencia editorial: analizamos productos reales disponibles en Amazon.es y
              Amazon.com. Si compras a través de nuestros enlaces podemos recibir una comisión sin
              coste adicional para ti.{" "}
              <Link href="/aviso-afiliados-amazon/" className="text-[#E3B23C] underline">
                Ver política de afiliados
              </Link>
              .
            </p>

            {hasPhoto && article.image && (
              <figure className="mt-6 overflow-hidden rounded-2xl border border-[#E3B23C]/25 bg-[#0B0906]">
                <img
                  src={article.image}
                  alt={article.imageAlt || article.title}
                  width={article.imageWidth || 840}
                  height={article.imageHeight || 560}
                  className="h-auto w-full object-cover"
                />
              </figure>
            )}
          </header>

          {/* Direct Answer / Quick Verdict Box (Featured Snippets & Dwell Time) */}
          <section className="mt-8 rounded-3xl border border-[#E3B23C]/40 bg-[#1B150D] p-6 sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
              ⚡ Respuesta Directa y Veredicto Rápido
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F6EEDC]/92 sm:text-base">
              {article.directAnswer}
            </p>
          </section>

          {/* Peru Burger Spot Map & Info Box (when article is one of the 55 Peru Spots) */}
          {spotInfo && (
            <section className="mt-8 grid overflow-hidden rounded-3xl border border-[#E3B23C]/30 bg-[#1A150E] lg:grid-cols-12">
              <div className="min-h-[260px] lg:col-span-7">
                <iframe
                  title={`Mapa de ${spotInfo.name}`}
                  src={buildGoogleMapsEmbedUrl(spotInfo.lat, spotInfo.lng, 16)}
                  className="h-full min-h-[260px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="flex flex-col justify-between p-6 lg:col-span-5">
                <div className="space-y-2.5 text-xs">
                  <span className="inline-flex rounded-full bg-[#C83E2B] px-3 py-1 text-[11px] font-bold uppercase text-white">
                    Ficha Verificada · {spotInfo.city}
                  </span>
                  <h2 className="font-display text-2xl text-[#F6EEDC]">{spotInfo.name}</h2>
                  <p className="text-[#F6EEDC]/80">
                    📍 <strong>Dirección:</strong> {spotInfo.address} ({spotInfo.district})
                  </p>
                  <p className="text-[#F6EEDC]/80">
                    🍔 <strong>Imperdible:</strong> {spotInfo.signatureBurger}
                  </p>
                  <p className="text-[#F6EEDC]/80">
                    💰 <strong>Precio referencial:</strong> {spotInfo.priceRange}
                  </p>
                  <p className="text-[#F6EEDC]/80">
                    🔥 <strong>Estilo:</strong> {spotInfo.styleTag}
                  </p>
                </div>
                <a
                  href={buildGoogleMapsDirectionsUrl(spotInfo.lat, spotInfo.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center rounded-full bg-[#E3B23C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
                >
                  Cómo llegar en Google Maps ↗
                </a>
              </div>
            </section>
          )}

          {/* Recipe Quick Card (when recipeMeta exists) */}
          {article.recipeMeta && (
            <section className="mt-8 rounded-3xl border border-[#F6EEDC]/15 bg-[#1A150E] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F6EEDC]/10 pb-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                  🍳 Ficha Técnica de la Receta
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-[#F6EEDC]/80">
                  <span>⏱️ Prep: {article.recipeMeta.prepMinutes} min</span>
                  <span>🔥 Cocción: {article.recipeMeta.cookMinutes} min</span>
                  <span>🍽️ Porciones: {article.recipeMeta.servings}</span>
                  <span>📊 Nivel: {article.recipeMeta.difficulty}</span>
                </div>
              </div>
              {article.recipeMeta.ingredients.length > 0 && (
                <ul className="mt-4 grid gap-2 text-xs text-[#F6EEDC]/88 sm:grid-cols-2">
                  {article.recipeMeta.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#E3B23C]">•</span>
                      <span>{ing}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Table of Contents (Jump Links for Google SERP) */}
          {tocItems.length > 0 && (
            <nav
              aria-label="Tabla de contenidos"
              className="mt-8 rounded-2xl border border-[#F6EEDC]/12 bg-[#16110B] p-5"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                Índice de Contenidos
              </p>
              <ol className="mt-3 grid gap-1.5 text-xs text-[#F6EEDC]/80 sm:grid-cols-2">
                {tocItems.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="transition hover:text-[#E3B23C] hover:underline"
                    >
                      {idx + 1}. {item.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Top Comparison Table (Above the Fold for Transactional) */}
          {article.comparisonTable && article.comparisonTable.rows.length > 0 && (
            <section className="mt-10">
              {article.comparisonTable.caption && (
                <h2 className="font-display mb-4 text-2xl text-[#F6EEDC] sm:text-3xl">
                  {article.comparisonTable.caption}
                </h2>
              )}
              <div className="overflow-x-auto rounded-2xl border border-[#E3B23C]/25 bg-[#1A150E]">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E3B23C]/30 bg-[#110E09] text-[11px] uppercase tracking-wider text-[#E3B23C]">
                      {article.comparisonTable.headers.map((h, i) => (
                        <th key={i} className="px-4 py-3.5 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F6EEDC]/10">
                    {article.comparisonTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="transition hover:bg-[#241D13]">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 ${
                              cIdx === 0 ? "font-semibold text-[#F6EEDC]" : "text-[#F6EEDC]/80"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Featured Amazon Products Section (Transactional lead OR Contextual card in Informational) */}
          {article.type === "transactional" &&
            article.products &&
            article.products.length > 0 && (
              <section className="mt-10 space-y-6">
                <h2 className="font-display text-2xl text-[#F6EEDC] sm:text-3xl">
                  Análisis en Profundidad y Modelos Recomendados en Amazon
                </h2>
                {article.products.map((prod, idx) => (
                  <AmazonProductCard
                    key={`${prod.name}-${idx}`}
                    product={prod}
                    rank={article.products!.length > 1 ? idx + 1 : undefined}
                    articleSlug={article.slug}
                  />
                ))}
              </section>
            )}

          {/* Main Body Sections */}
          <div className="mt-10 space-y-10">
            {(article.sections || []).map((sec, idx) => {
              const anchorId = sec.id || toAnchorId(sec.heading, idx);
              return (
                <section key={anchorId} id={anchorId} className="scroll-mt-24 space-y-4">
                  <h2 className="font-display text-2xl leading-snug text-[#F6EEDC] sm:text-3xl">
                    {sec.heading}
                  </h2>

                  {(sec.paragraphs || []).map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15px] leading-[1.78] text-[#F6EEDC]/86 sm:text-[16.5px]"
                    >
                      {p}
                    </p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-2 rounded-2xl border border-[#F6EEDC]/10 bg-[#16110B] p-5 text-sm leading-relaxed text-[#F6EEDC]/86">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="mt-0.5 text-[#E3B23C]">▸</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.callout && (
                    <div className="rounded-2xl border-l-4 border-[#E3B23C] bg-[#1E170F] p-5 text-sm leading-relaxed">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#E3B23C]">
                        💡 {sec.callout.label}
                      </p>
                      <p className="mt-1.5 text-[#F6EEDC]/90">{sec.callout.text}</p>
                    </div>
                  )}

                  {sec.table && sec.table.rows.length > 0 && (
                    <div className="overflow-x-auto rounded-2xl border border-[#F6EEDC]/15 bg-[#1A150E]">
                      <table className="w-full border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-[#E3B23C]/25 bg-[#110E09] text-[11px] uppercase tracking-wider text-[#E3B23C]">
                            {sec.table.headers.map((h, hIdx) => (
                              <th key={hIdx} className="px-4 py-3 font-bold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F6EEDC]/10">
                          {sec.table.rows.map((r, rIdx) => (
                            <tr key={rIdx}>
                              {r.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 ${
                                    cIdx === 0
                                      ? "font-semibold text-[#F6EEDC]"
                                      : "text-[#F6EEDC]/80"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Buyer's Guide Block (Transactional) */}
          {article.buyersGuide && article.buyersGuide.paragraphs.length > 0 && (
            <section className="mt-12 rounded-3xl border border-[#F6EEDC]/15 bg-[#1A150E] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl text-[#E3B23C] sm:text-3xl">
                {article.buyersGuide.heading}
              </h2>
              {article.buyersGuide.paragraphs.map((p, i) => (
                <p key={i} className="text-[15px] leading-[1.78] text-[#F6EEDC]/86">
                  {p}
                </p>
              ))}
            </section>
          )}

          {/* Contextual Amazon Card inside Informational / Recipe / Peru Spot pages */}
          {article.type === "informational" &&
            article.products &&
            article.products.length > 0 && (
              <section className="mt-12 space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                  🔧 Equipamiento Recomendado en Amazon para Lograr este Resultado
                </p>
                {article.products.slice(0, 2).map((prod, idx) => (
                  <AmazonProductCard
                    key={`${prod.name}-${idx}`}
                    product={prod}
                    articleSlug={article.slug}
                    compact
                  />
                ))}
              </section>
            )}

          {/* FAQs Accordion */}
          {article.faqs && article.faqs.length > 0 && (
            <section className="mt-12 space-y-4">
              <h2 className="font-display text-2xl text-[#F6EEDC] sm:text-3xl">
                Preguntas Frecuentes
              </h2>
              <div className="space-y-3">
                {article.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-2xl border border-[#F6EEDC]/14 bg-[#1A150E] p-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#F6EEDC]">
                      <span>{faq.question}</span>
                      <span className="text-[#E3B23C] transition group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/80">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* E-E-A-T Editorial Author Box */}
          <aside className="mt-12 rounded-3xl border border-[#E3B23C]/25 bg-[#18120B] p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                  Verificación Editorial y Metodología
                </p>
                <p className="mt-1 text-base font-bold text-[#F6EEDC]">
                  Equipo Editorial de HamburguesaPeruana.top · Responsable:{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="text-[#E3B23C] underline underline-offset-4"
                  >
                    {LEGAL_OWNER.name}
                  </Link>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#F6EEDC]/72">
                  Contrastamos especificaciones técnicas reales de Amazon España/USA, técnicas de
                  cocina Maillard y cartas verificadas de hamburgueserías en Lima y regiones del
                  Perú.
                </p>
              </div>
              <Link
                href="/sobre-nosotros/"
                className="shrink-0 rounded-full border border-[#E3B23C]/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09]"
              >
                Metodología →
              </Link>
            </div>
          </aside>

          {/* Dynamic Published-Only Related Articles */}
          {related.length > 0 && (
            <section className="mt-14 border-t border-[#F6EEDC]/12 pt-10">
              <h2 className="font-display text-2xl text-[#F6EEDC] sm:text-3xl">
                Guías y Análisis Relacionados
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}/`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#F6EEDC]/12 bg-[#1A150E] p-5 transition hover:-translate-y-1 hover:border-[#E3B23C]/55"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E3B23C]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : FORMAT_LABELS[item.contentFormat]}
                      </span>
                      <h3 className="font-display mt-2 text-lg leading-snug text-[#F6EEDC] group-hover:text-[#E3B23C]">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs text-[#F6EEDC]/70">
                        {item.metaDescription}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-bold text-[#E3B23C]">Leer guía →</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
