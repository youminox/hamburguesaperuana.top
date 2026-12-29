import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#E3B23C]/20 bg-[#0B0906] text-[#F6EEDC]">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-4">
            <Link href="/" className="font-display text-2xl tracking-wide text-[#F6EEDC]">
              HAMBURGUESA <span className="text-[#E3B23C]">PERUANA</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#F6EEDC]/72">
              Guía independiente en español dedicada a las mejores hamburguesas del Perú, rutas
              geolocalizadas con Google Maps, recetas criollas y smash con gramajes exactos y
              comparativas reales de prensas, planchas y picadoras en Amazon.
            </p>
            <p className="text-xs text-[#F6EEDC]/55">
              Participamos en el Programa de Afiliados de Amazon.es y Amazon.com. Algunos enlaces
              comerciales generan comisión sin costo adicional para ti.
            </p>
          </div>

          {/* Clusters 1 */}
          <div className="space-y-2.5 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
              Ruta Perú & Recetas
            </h3>
            <ul className="space-y-2 text-sm text-[#F6EEDC]/78">
              {CLUSTERS.filter((c) => c.pillar !== "transactional").map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="transition hover:text-[#E3B23C]">
                    {c.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/calculadora-hamburguesas/" className="transition hover:text-[#E3B23C]">
                  Calculadora Blend 80/20
                </Link>
              </li>
            </ul>
          </div>

          {/* Clusters 2 */}
          <div className="space-y-2.5 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
              Equipamiento Amazon
            </h3>
            <ul className="space-y-2 text-sm text-[#F6EEDC]/78">
              {CLUSTERS.filter((c) => c.pillar === "transactional").map((c) => (
                <li key={c.id}>
                  <Link href={`/categoria/${c.id}/`} className="transition hover:text-[#E3B23C]">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Legal */}
          <div className="space-y-2.5 md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
              Transparencia
            </h3>
            <ul className="space-y-2 text-sm text-[#F6EEDC]/78">
              <li>
                <Link href="/sobre-nosotros/" className="transition hover:text-[#E3B23C]">
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link href="/mapa-del-sitio/" className="transition hover:text-[#E3B23C]">
                  Mapa del Sitio
                </Link>
              </li>
              <li>
                <Link href="/aviso-afiliados-amazon/" className="transition hover:text-[#E3B23C]">
                  Aviso de Afiliados
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="transition hover:text-[#E3B23C]">
                  Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="transition hover:text-[#E3B23C]">
                  Términos de Uso
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="transition hover:text-[#E3B23C]">
                  Aviso Legal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Ownership Line — Zero external links in global footer */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#F6EEDC]/12 pt-6 text-center text-xs text-[#F6EEDC]/70 sm:flex-row sm:text-left">
          <p>
            Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-bold text-[#E3B23C] underline decoration-[#E3B23C]/50 underline-offset-4 transition hover:text-white"
            >
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
          <p className="text-[#F6EEDC]/55">
            © {new Date().getFullYear()} {SITE_DOMAIN} · {LEGAL_OWNER.address}
          </p>
        </div>
      </div>
    </footer>
  );
}
