import type { Metadata } from "next";
import Link from "next/link";
import EmberBurgerScrollStory from "@/components/home/EmberBurgerScrollStory";
import PeruBurgerMapExplorer from "@/components/home/PeruBurgerMapExplorer";
import BurgerBlendCalculator from "@/components/BurgerBlendCalculator";
import AmazonLiveComparisonBlock from "@/components/AmazonLiveComparisonBlock";
import { FEATURED_AMAZON_CATALOG } from "@/lib/amazon";
import {
  getFeaturedByFormat,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import { PERU_BURGER_SPOTS } from "@/data/peru-burger-spots";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute: `Las Mejores Hamburguesas del Perú, Mapa, Recetas y Equipo Smash | ${SITE_DOMAIN}`,
  },
  description:
    "Descubre dónde venden las mejores hamburguesas del Perú con mapa interactivo de 55 locales en Lima y regiones, 145 recetas criollas y smash, tendencias Google Trends y comparativas reales de Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: `${SITE_URL}/`,
    title: `Las Mejores Hamburguesas del Perú, Mapa y Recetas Smash | ${SITE_DOMAIN}`,
    description:
      "Guía con Google Maps de las 55 mejores hamburgueserías del Perú, recetas peruanas y smash, calculadora blend 80/20 y comparativas de prensas, planchas y picadoras en Amazon.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuáles son las mejores hamburgueserías del Perú actualmente?",
    a: "En Lima lideran propuestas reconocidas en Premios Summum y Somos como Burger Boy, Boycott, Blast Smash Burgers, Big Boy, Tres Cuartos Burger Bar, Mad Burger y Osso Burger, junto a clásicos criollos como Fuente de Soda Tip Top, La Lucha y Bembos. En regiones destacan Ruta 21 y El Patrón (Arequipa), Chakruna Native Burgers con carne de alpaca (Cusco), Adicción Burger (Trujillo), Carbón Burger (Piura), HOMU al Kamado (Huancayo) y Ari's Burger (Iquitos).",
  },
  {
    q: "¿Qué corte de carne debo pedir en Perú para hacer una smash burger perfecta?",
    a: "La proporción ganadora es 80% carne magra y 20% grasa. En mercados o carnicerías del Perú pide Asado de Aguja (70%) mezclado con Asado de Pecho o Asado de Tira (30%), molido una sola vez y bien frío. Evita el lomo fino porque es demasiado magro y reseca la hamburguesa.",
  },
  {
    q: "¿Qué utensilios de Amazon realmente marcan la diferencia para hacer smash burgers en casa?",
    a: "Una superficie pesada que retenga 220 °C (plancha reversible de hierro fundido Lodge o acero al carbono De Buyer), una prensa smash lisa y pesada de acero inoxidable 304 o hierro fundido (Cuisinart/Anmarko), una espátula metálica rígida con filo biselado (Mercer/Dexter-Russell) para raspar la costra Maillard y una campana de vapor para derretir el queso cheddar en segundos.",
  },
  {
    q: "¿Cuál es la temperatura interna segura para cocinar carne molida de hamburguesa?",
    a: "Las guías sanitarias (USDA y buenas prácticas DIGESA) establecen 71 °C (160 °F) en el centro de la carne molida para eliminar patógenos como E. coli. En smash burgers finas de 85 g se alcanza automáticamente al sellar 2 minutos por el primer lado y 45 segundos por el segundo.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const publishedSlugs = published.map((a) => a.slug);
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredRecipes = getFeaturedByFormat("recipe", 6);
  const featuredTrends = getFeaturedByFormat("guide", 6);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
      {
        "@type": "ItemList",
        name: "Mejores Hamburgueserías del Perú — Mapa Oficial HamburguesaPeruana.top",
        numberOfItems: 15,
        itemListElement: PERU_BURGER_SPOTS.filter((s) => s.isNationalTop)
          .slice(0, 15)
          .map((s, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: s.name,
            description: `${s.signatureBurger} en ${s.district}, ${s.city} (${s.priceRange})`,
          })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. EMBER & BUN 600vh CINEMATIC SCROLL-SCRUBBED BURGER STORY */}
      <EmberBurgerScrollStory />

      {/* 2. INTERACTIVE GUIDE + LIVE GOOGLE MAPS OF 55 BEST BURGER SPOTS IN PERU */}
      <PeruBurgerMapExplorer publishedSlugs={publishedSlugs} />

      {/* 3. MANDATORY HOME VISUAL GALLERY: EXCLUSIVELY THE 20 DAY-1 TRANSACTIONAL ARTICLES WITH REAL WEBP PHOTOS */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-20 border-t border-[#E3B23C]/20 bg-[#0E0B07] py-16 text-[#F6EEDC] sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-[#110E09]">
                  Equipamiento Real Amazon · Selección Visual ({featuredWithPhotos.length} Fotos)
                </span>
                <h2 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
                  Comparativas y modelos estrella con fotografía real
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/76 sm:text-base">
                  Los 20 rankings pilares y análisis de producto más consultados para montar tu
                  estación de smash burgers en casa: prensas Cuisinart, planchas Lodge y Blackstone,
                  picadoras Bosch ProPower y KitchenAid, parrillas Weber y Ninja Woodfire, espátulas
                  Mercer y termómetros ThermoPro.
                </p>
              </div>
              <Link
                href="/guias/"
                className="rounded-full border border-[#E3B23C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09]"
              >
                Ver catálogo activo ({published.length}) →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#F6EEDC]/12 bg-[#1A150E] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3B23C]/65 hover:shadow-2xl hover:shadow-[#E3B23C]/10"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#110E09]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E3B23C]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa Amazon"}
                      </span>
                      <h3 className="font-display mt-1.5 text-lg leading-snug text-[#F6EEDC] group-hover:text-[#E3B23C]">
                        {item.title}
                      </h3>
                    </div>
                    <span className="mt-4 text-xs font-bold text-[#E3B23C]">
                      Ver análisis y precios →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3B. COMMERCIAL AMAZON SHOWCASE CONNECTED TO FEATURED_AMAZON_CATALOG */}
      <section
        id="vitrina-amazon-smash"
        className="relative z-10 scroll-mt-20 border-t border-[#E3B23C]/20 bg-[#120E09] py-16 text-[#F6EEDC] sm:py-24"
      >
        <div className="wrap">
          <div className="mb-8 max-w-3xl">
            <span className="inline-flex rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-[#E3B23C]">
              Estación Smash Pro · Vitrina Comercial Amazon
            </span>
            <h2 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
              Equipo esencial para smash burgers y blend 80/20
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/76 sm:text-base">
              Prensas smash, planchas y sartenes de hierro fundido Lodge, picadoras Bosch ProPower y
              termómetros digitales instantáneos seleccionados por masa térmica y durabilidad real.
            </p>
          </div>
          <AmazonLiveComparisonBlock
            products={FEATURED_AMAZON_CATALOG}
            articleSlug="home-vitrina-smash"
            defaultView="table"
          />
        </div>
      </section>

      {/* 4. INTERACTIVE BURGER BLEND 80/20 & PARTY CALCULATOR */}
      <BurgerBlendCalculator publishedSlugs={publishedSlugs} />

      {/* 5. 9 SILOS / CLUSTERS HUB */}
      <section className="relative z-10 border-t border-[#E3B23C]/20 bg-[#15110B] py-16 text-[#F6EEDC] sm:py-24">
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-[#E3B23C]">
              Arquitectura Temática · 9 Hubs Especializados
            </span>
            <h2 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
              Explora todo el universo de la hamburguesa
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CLUSTERS.map((c) => {
              const activeCount = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#F6EEDC]/12 bg-[#1C160E] p-6 transition hover:-translate-y-1 hover:border-[#E3B23C]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-[#E3B23C]">
                        {c.badge}
                      </span>
                      <span className="rounded-full bg-[#110E09] px-2.5 py-0.5 text-[#F6EEDC]/75">
                        {activeCount} activas
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-xl text-[#F6EEDC] group-hover:text-[#E3B23C]">
                      {c.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#F6EEDC]/72">
                      {c.description}
                    </p>
                  </div>
                  <span className="mt-5 text-xs font-bold text-[#E3B23C]">
                    Entrar a la categoría →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FEATURED RECIPES & GOOGLE TRENDS GUIDES */}
      {(featuredRecipes.length > 0 || featuredTrends.length > 0) && (
        <section
          id="recetas"
          className="relative z-10 border-t border-[#E3B23C]/20 bg-[#110E09] py-16 text-[#F6EEDC] sm:py-24"
        >
          <div className="wrap grid gap-12 lg:grid-cols-2">
            {/* Recipes */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#E3B23C]">
                🍔 Recetario Peruano &amp; Smash
              </span>
              <h2 className="font-display mt-2 text-3xl uppercase">Recetas destacadas</h2>
              <div className="mt-6 space-y-3.5">
                {featuredRecipes.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/${r.slug}/`}
                    className="block rounded-2xl border border-[#F6EEDC]/12 bg-[#1A150E] p-5 transition hover:border-[#E3B23C]/60"
                  >
                    <h3 className="font-display text-lg text-[#F6EEDC] hover:text-[#E3B23C]">
                      {r.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#F6EEDC]/72">
                      {r.metaDescription}
                    </p>
                  </Link>
                ))}
              </div>
              <Link
                href="/categoria/recetas-de-hamburguesas/"
                className="mt-5 inline-block text-xs font-bold uppercase tracking-wider text-[#E3B23C] hover:underline"
              >
                Ver todas las recetas activas →
              </Link>
            </div>

            {/* Google Trends Guides */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#E3B23C]">
                📈 Tendencias Google Trends &amp; Ciencia
              </span>
              <h2 className="font-display mt-2 text-3xl uppercase">
                Técnica, cortes y negocio burger
              </h2>
              <div className="mt-6 space-y-3.5">
                {featuredTrends.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/${g.slug}/`}
                    className="block rounded-2xl border border-[#F6EEDC]/12 bg-[#1A150E] p-5 transition hover:border-[#E3B23C]/60"
                  >
                    <h3 className="font-display text-lg text-[#F6EEDC] hover:text-[#E3B23C]">
                      {g.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#F6EEDC]/72">
                      {g.metaDescription}
                    </p>
                  </Link>
                ))}
              </div>
              <Link
                href="/categoria/ciencia-cortes-y-tecnica-burger/"
                className="mt-5 inline-block text-xs font-bold uppercase tracking-wider text-[#E3B23C] hover:underline"
              >
                Explorar guías técnicas y tendencias →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T METHODOLOGY & HOME FAQS */}
      <section className="relative z-10 border-t border-[#E3B23C]/20 bg-[#15110B] py-16 text-[#F6EEDC] sm:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#E3B23C]">
              Metodología Editorial E-E-A-T
            </span>
            <h2 className="font-display text-3xl uppercase">
              Cómo evaluamos locales, recetas y equipo de Amazon
            </h2>
            <p className="text-sm leading-relaxed text-[#F6EEDC]/78">
              Cada punto del mapa peruano es seleccionado por consistencia gastronómica, técnica de
              sellado y valoraciones verificadas en Lima y regiones. En nuestras comparativas de
              Amazon solo incluimos marcas y modelos reales evaluando masa térmica, espesor de acero,
              potencia de motor y disponibilidad en España y Latinoamérica.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/sobre-nosotros/"
                className="rounded-full bg-[#E3B23C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
              >
                Nuestra Metodología
              </Link>
              <Link
                href="/carlos-eden-lingan-borja/"
                className="rounded-full border border-[#F6EEDC]/25 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F6EEDC] transition hover:border-[#E3B23C] hover:text-[#E3B23C]"
              >
                Sobre el Propietario
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {HOME_FAQS.map((f, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-[#F6EEDC]/12 bg-[#1A150E] p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#F6EEDC]">
                  <span>{f.q}</span>
                  <span className="text-[#E3B23C] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/78">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
