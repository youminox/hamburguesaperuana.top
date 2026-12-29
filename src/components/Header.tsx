"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CLUSTERS } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? "border-b border-[#F6EEDC]/12 bg-[#110E09]/92 backdrop-blur-md shadow-lg shadow-black/40"
            : "bg-gradient-to-b from-[#110E09]/85 via-[#110E09]/35 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-7">
          {/* Left: Menu Trigger + Compact Mark */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Abrir menú de categorías"
              className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border border-[#F6EEDC]/20 bg-[#1A150E]/80 transition hover:border-[#E3B23C] cursor-pointer"
            >
              <span className="block h-[2px] w-4 rounded bg-[#F6EEDC]" />
              <span className="block h-[2px] w-4 rounded bg-[#E3B23C]" />
              <span className="block h-[2px] w-4 rounded bg-[#F6EEDC]" />
            </button>

            <Link
              href="/"
              className="font-display text-lg tracking-wide text-[#F6EEDC] sm:text-2xl"
              aria-label="Hamburguesa Peruana Inicio"
            >
              HAMBURGUESA{" "}
              <span className="relative text-[#E3B23C]">
                PERUANA
                <svg
                  className="hp-flame absolute -top-2 right-0.5"
                  viewBox="0 0 12 16"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M6 0c1 3 5 5 5 9.5A5 5 0 0 1 1 9.5C1 7 3 6 3 3.5 4.5 5 4.8 6 5 7 6 5 6.5 3 6 0z"
                  />
                </svg>
              </span>
            </Link>
          </div>

          {/* Center / Right Nav Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-7 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F6EEDC]/90 lg:flex"
          >
            <Link
              href="/categoria/donde-comer-hamburguesas-peru/"
              className="transition hover:text-[#E3B23C]"
            >
              Dónde Comer
            </Link>
            <Link
              href="/categoria/recetas-de-hamburguesas/"
              className="transition hover:text-[#E3B23C]"
            >
              Recetas
            </Link>
            <Link
              href="/categoria/prensas-y-kits-smash/"
              className="transition hover:text-[#E3B23C]"
            >
              Equipo Smash
            </Link>
            <Link
              href="/categoria/ciencia-cortes-y-tecnica-burger/"
              className="transition hover:text-[#E3B23C]"
            >
              Tendencias
            </Link>
            <Link
              href="/calculadora-hamburguesas/"
              className="transition hover:text-[#E3B23C]"
            >
              Calculadora
            </Link>
          </nav>

          {/* Right CTA */}
          <div className="flex items-center gap-3">
            <Link
              href={isHome ? "#mapa-peru" : "/#mapa-peru"}
              className="inline-flex h-9 items-center justify-center rounded-full border border-[#E3B23C] bg-[#E3B23C]/12 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09]"
            >
              Mapa Perú
            </Link>
          </div>
        </div>
      </header>

      {/* Full Slide-Out Drawer Menu */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-sm flex-col overflow-y-auto border-r border-[#E3B23C]/25 bg-[#110E09] p-6 text-[#F6EEDC] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F6EEDC]/12 pb-4">
              <span className="font-display text-xl text-[#E3B23C]">
                HamburguesaPeruana.top
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full border border-[#F6EEDC]/20 px-3 py-1 text-xs font-semibold hover:border-[#E3B23C] cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
                Accesos Directos
              </p>
              <Link
                href="/"
                className="block rounded-xl bg-[#1A150E] px-4 py-2.5 text-sm font-semibold hover:text-[#E3B23C]"
              >
                🏠 Inicio & Mapa de 55 Locales
              </Link>
              <Link
                href="/calculadora-hamburguesas/"
                className="block rounded-xl bg-[#1A150E] px-4 py-2.5 text-sm font-semibold hover:text-[#E3B23C]"
              >
                ⚖️ Calculadora Blend 80/20 y Parrillada
              </Link>
              <Link
                href="/guias/"
                className="block rounded-xl bg-[#1A150E] px-4 py-2.5 text-sm font-semibold hover:text-[#E3B23C]"
              >
                📚 Explorar Todas las Guías Activas
              </Link>
            </div>

            <div className="mt-6 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
                9 Categorías Especializadas
              </p>
              {CLUSTERS.map((c) => (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  className="block rounded-xl border border-[#F6EEDC]/10 bg-[#1A150E]/60 px-4 py-2.5 text-sm transition hover:border-[#E3B23C]/50 hover:text-[#E3B23C]"
                >
                  <span className="block font-semibold">{c.shortName}</span>
                  <span className="text-[11px] text-[#F6EEDC]/60">{c.badge}</span>
                </Link>
              ))}
            </div>

            <div className="mt-auto pt-6 text-xs text-[#F6EEDC]/60 border-t border-[#F6EEDC]/10">
              <Link href="/sobre-nosotros/" className="mr-4 hover:text-[#E3B23C]">
                Sobre Nosotros
              </Link>
              <Link href="/carlos-eden-lingan-borja/" className="hover:text-[#E3B23C]">
                Propietario
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
