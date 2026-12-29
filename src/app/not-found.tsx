import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-[#110E09] px-5 pt-24 text-center text-[#F6EEDC]">
      <div className="max-w-lg space-y-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E3B23C]">Error 404</p>
        <h1 className="font-display text-4xl uppercase sm:text-5xl">Página no encontrada</h1>
        <p className="text-sm leading-relaxed text-[#F6EEDC]/75">
          La guía o hamburguesería que buscas cambió de ruta o aún no ha salido de nuestra cocina.
          Explora el mapa interactivo de las 55 mejores hamburguesas del Perú en la portada.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full bg-[#E3B23C] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#110E09]"
          >
            Volver al Inicio
          </Link>
          <Link
            href="/mapa-del-sitio/"
            className="rounded-full border border-[#F6EEDC]/25 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#F6EEDC]"
          >
            Mapa del Sitio
          </Link>
        </div>
      </div>
    </section>
  );
}
