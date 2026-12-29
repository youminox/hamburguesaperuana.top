import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}) — Propietario y Fundador de ${SITE_DOMAIN}`,
  description: `Conoce a ${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}), propietario legal, fundador y responsable editorial de ${SITE_DOMAIN}. Transparencia editorial, trayectoria empresarial y contacto directo.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function OwnerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#profilepage`,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        name: `${LEGAL_OWNER.name} — Propietario y Fundador de ${SITE_DOMAIN}`,
        inLanguage: "es",
        mainEntity: { "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/carlos-eden-lingan-borja/#person`,
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.shortName,
        email: `mailto:${LEGAL_OWNER.email}`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lima",
          addressCountry: "PE",
        },
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        sameAs: [LEGAL_OWNER.officialUrl],
        jobTitle: `Fundador y Responsable Editorial de ${SITE_NAME}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="min-h-screen bg-[#110E09] pb-20 pt-28 text-[#F6EEDC] sm:pt-32">
        <div className="wrap max-w-5xl space-y-10">
          {/* Hero Header */}
          <header className="relative overflow-hidden rounded-[2.25rem] border border-[#E3B23C]/30 bg-gradient-to-br from-[#1E170F] via-[#15100A] to-[#0D0A06] p-8 shadow-2xl sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-[#E3B23C]/15 blur-3xl"
            />
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="inline-flex rounded-full bg-[#E3B23C] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#110E09]">
                Propietario Legal y Responsable Editorial
              </span>
              <h1 className="font-display text-3xl uppercase tracking-tight text-[#F6EEDC] sm:text-5xl">
                {LEGAL_OWNER.name}
              </h1>
              <p className="text-base leading-relaxed text-[#F6EEDC]/82 sm:text-lg">
                Fundador, propietario legal y director editorial de{" "}
                <strong className="text-[#E3B23C]">{SITE_DOMAIN}</strong>, domiciliado en{" "}
                <strong>{LEGAL_OWNER.address}</strong>. Esta página acredita de forma transparente
                quién respalda cada guía de hamburgueserías del Perú, cada receta y cada comparativa
                de equipamiento publicada en esta web.
              </p>
            </div>
          </header>

          {/* Editorial Mission + Official Identity */}
          <div className="grid gap-8 md:grid-cols-12">
            <article className="space-y-5 rounded-[1.75rem] border border-[#F6EEDC]/12 bg-[#1A150E] p-7 sm:p-9 md:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                Propósito Editorial
              </p>
              <h2 className="font-display text-2xl text-[#F6EEDC] sm:text-3xl">
                Por qué Charlie Lingan creó {SITE_DOMAIN}
              </h2>
              <p className="text-[15.5px] leading-relaxed text-[#F6EEDC]/85">
                En el Perú vivimos una verdadera revolución alrededor de la hamburguesa: desde
                nuestras clásicas fuentes de soda limeñas con la inconfundible hamburguesa Royal y A
                lo Pobre, hasta la explosión actual de las <em>smash burgers</em> artesanales en
                Lima, Arequipa, Cusco, Trujillo y el resto del país. Sin embargo, al buscar dónde
                comer bien o cómo replicar esa costra perfecta en casa, abundaban listas genéricas
                desactualizadas y recomendaciones de utensilios sin criterio técnico real.
              </p>
              <p className="text-[15.5px] leading-relaxed text-[#F6EEDC]/85">
                Creamos <strong>{SITE_DOMAIN}</strong> con una misión honesta y práctica: ayudar a
                cada lector amante de las buenas hamburguesas a ubicar en Google Maps los mejores
                locales del Perú, dominar recetas exactas con cortes de carnicería locales, usar
                nuestra{" "}
                <Link
                  href="/calculadora-hamburguesas/"
                  className="font-bold text-[#E3B23C] underline"
                >
                  Calculadora Blend 80/20
                </Link>{" "}
                y tomar decisiones de compra inteligentes al elegir prensas smash, planchas de
                hierro fundido, parrillas o picadoras en Amazon sin gastar dinero en equipos que no
                retienen calor.
              </p>
              <p className="text-[15.5px] leading-relaxed text-[#F6EEDC]/85">
                Si tienes alguna duda, sugerencia de un nuevo punto burger en tu ciudad o consulta
                sobre cualquier comparativa, puedes escribirme directamente a mi correo electrónico{" "}
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-bold text-[#E3B23C] underline hover:text-white"
                >
                  {LEGAL_OWNER.email}
                </a>
                .
              </p>
            </article>

            {/* Verified Ownership & Single External Link */}
            <aside className="flex flex-col justify-between space-y-6 rounded-[1.75rem] border border-[#E3B23C]/25 bg-[#16110B] p-7 sm:p-8 md:col-span-5">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
                  Titularidad Verificada
                </p>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                      Propietario legal
                    </dt>
                    <dd className="font-bold text-[#F6EEDC]">{LEGAL_OWNER.name}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                      Nombre público
                    </dt>
                    <dd className="font-semibold text-[#F6EEDC]">{LEGAL_OWNER.shortName}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                      Domicilio
                    </dt>
                    <dd className="font-semibold text-[#F6EEDC]">{LEGAL_OWNER.address}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                      Contacto directo
                    </dt>
                    <dd>
                      <a
                        href={`mailto:${LEGAL_OWNER.email}`}
                        className="font-bold text-[#E3B23C] underline"
                      >
                        {LEGAL_OWNER.email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-[#E3B23C]/30 bg-[#1F180F] p-5">
                <p className="text-xs leading-relaxed text-[#F6EEDC]/80">
                  Puedes conocer más sobre mi trayectoria digital, proyectos editoriales y
                  consultoría en mi sitio web oficial:
                </p>
                <a
                  href={LEGAL_OWNER.officialUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#E3B23C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
                >
                  Visitar charlielingan.com ↗
                </a>
              </div>
            </aside>
          </div>

          {/* Entrepreneurial Trajectory (Text references ONLY — zero links to these 3 brands) */}
          <section className="rounded-[1.75rem] border border-[#F6EEDC]/12 bg-[#1A150E] p-7 sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E3B23C]">
              Trayectoria y Respaldo Empresarial
            </p>
            <h2 className="font-display mt-2 text-2xl text-[#F6EEDC] sm:text-3xl">
              Experiencia construyendo marcas reales desde Lima, Perú
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/82 sm:text-base">
              Detrás de <strong>{SITE_DOMAIN}</strong> existe operación empresarial real y
              compromiso con el usuario final. A lo largo de mi trayectoria he fundado e impulsado
              iniciativas consolidadas en distintos rubros como <strong>You Minox</strong>,{" "}
              <strong>Venzzio</strong> y <strong>Proflimsa</strong>, aplicando los mismos estándares
              de rigor, transparencia y atención al detalle en cada medio digital independiente que
              dirijo.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#F6EEDC]/10 bg-[#110E09] p-4">
                <h3 className="font-display text-lg text-[#E3B23C]">You Minox</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#F6EEDC]/72">
                  Referencia empresarial en cuidado masculino y desarrollo de marca digital en
                  Perú.
                </p>
              </div>
              <div className="rounded-2xl border border-[#F6EEDC]/10 bg-[#110E09] p-4">
                <h3 className="font-display text-lg text-[#E3B23C]">Venzzio</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#F6EEDC]/72">
                  Proyecto enfocado en comercio electrónico moderno y experiencia directa al
                  cliente.
                </p>
              </div>
              <div className="rounded-2xl border border-[#F6EEDC]/10 bg-[#110E09] p-4">
                <h3 className="font-display text-lg text-[#E3B23C]">Proflimsa</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#F6EEDC]/72">
                  Respaldo operativo en soluciones empresariales y estándares de calidad de
                  servicio.
                </p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
