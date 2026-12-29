"use client";

import { useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";

type StyleKey = "smash-doble" | "clasica" | "royal-pobre" | "steakhouse" | "sliders";
type BlendKey = "aguja-pecho" | "tira-aguja" | "picana-grasa";

const STYLES: Record<
  StyleKey,
  {
    label: string;
    ballsPerPerson: number;
    gramsPerBall: number;
    cheesePerBurger: number;
    surfaceTemp: string;
    internalTemp: string;
    toolRec: { name: string; queryES: string; queryUS: string };
  }
> = {
  "smash-doble": {
    label: "Smash Doble (2 × 85 g)",
    ballsPerPerson: 2,
    gramsPerBall: 85,
    cheesePerBurger: 2,
    surfaceTemp: "220 – 235 °C (plancha seca)",
    internalTemp: "Cocción completa rápida (71 °C+)",
    toolRec: {
      name: "Prensa Smash Inox 304 + Espátula Biselada",
      queryES: "prensa smash burger acero inoxidable espatula",
      queryUS: "stainless steel smash burger press spatula kit",
    },
  },
  clasica: {
    label: "Clásica Artesanal (160 g)",
    ballsPerPerson: 1,
    gramsPerBall: 160,
    cheesePerBurger: 1,
    surfaceTemp: "200 – 215 °C (sartén o parrilla)",
    internalTemp: "68 – 71 °C (jugosa segura)",
    toolRec: {
      name: "Plancha Reversible de Hierro Fundido Lodge",
      queryES: "Lodge plancha reversible hierro fundido LDP3",
      queryUS: "Lodge reversible cast iron griddle LDP3",
    },
  },
  "royal-pobre": {
    label: "Peruana Royal / A lo Pobre (180 g)",
    ballsPerPerson: 1,
    gramsPerBall: 180,
    cheesePerBurger: 2,
    surfaceTemp: "195 – 210 °C + fuego medio para huevo/plátano",
    internalTemp: "71 °C (estándar sanguchero)",
    toolRec: {
      name: "Campana de Vapor para Fundir Queso Cheddar",
      queryES: "campana fundir queso hamburguesa acero inoxidable",
      queryUS: "stainless steel cheese melting dome basting cover",
    },
  },
  steakhouse: {
    label: "Steakhouse Gruesa (220 g)",
    ballsPerPerson: 1,
    gramsPerBall: 220,
    cheesePerBurger: 2,
    surfaceTemp: "Brasa 2 zonas (fuego indirecto + sellado)",
    internalTemp: "65 – 71 °C con termómetro digital",
    toolRec: {
      name: "Termómetro Digital Instantáneo ThermoPro TP19H",
      queryES: "ThermoPro TP19H termometro digital carne",
      queryUS: "ThermoPro TP19H waterproof meat thermometer",
    },
  },
  sliders: {
    label: "Mini Burgers / Sliders (3 × 50 g)",
    ballsPerPerson: 3,
    gramsPerBall: 50,
    cheesePerBurger: 1,
    surfaceTemp: "215 °C (sellado en 90 s por lado)",
    internalTemp: "71 °C+",
    toolRec: {
      name: "Molde Prensa 3-en-1 para Sliders y Rellenas Cuisinart",
      queryES: "Cuisinart prensa hamburguesas 3 en 1",
      queryUS: "Cuisinart CABP-300 3-in-1 stuffed burger press",
    },
  },
};

const BLENDS: Record<
  BlendKey,
  {
    label: string;
    ratio: string;
    peruCuts: string;
    usEsEquiv: string;
    fatPct: number;
  }
> = {
  "aguja-pecho": {
    label: "Clásico 80/20 (Aguja 70% + Pecho 30%)",
    ratio: "80% magro / 20% grasa",
    peruCuts: "Asado de Aguja + Asado de Pecho (molido 1 sola vez)",
    usEsEquiv: "Chuck 70% + Brisket 30% (Aguja + Falda/Pecho)",
    fatPct: 20,
  },
  "tira-aguja": {
    label: "Smash Umami 75/25 (Asado de Tira + Aguja)",
    ratio: "75% magro / 25% grasa",
    peruCuts: "Asado de Tira deshuesado 50% + Aguja 50%",
    usEsEquiv: "Short Rib 50% + Chuck 50%",
    fatPct: 25,
  },
  "picana-grasa": {
    label: "Parrillero Premium (Picaña con Tapa de Grasa)",
    ratio: "78% magro / 22% grasa",
    peruCuts: "Picaña entera molida con su propia capa de grasa",
    usEsEquiv: "Picanha / Top Sirloin Cap",
    fatPct: 22,
  },
};

export default function BurgerBlendCalculator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [guests, setGuests] = useState(4);
  const [style, setStyle] = useState<StyleKey>("smash-doble");
  const [blend, setBlend] = useState<BlendKey>("aguja-pecho");

  const st = STYLES[style];
  const bl = BLENDS[blend];

  const totalBalls = guests * st.ballsPerPerson;
  const totalRawGrams = totalBalls * st.gramsPerBall;
  const cookedGrams = Math.round(totalRawGrams * 0.8); // ~20% merma térmica real
  const fatGrams = Math.round((totalRawGrams * bl.fatPct) / 100);
  const leanGrams = totalRawGrams - fatGrams;
  const bunsCount = style === "sliders" ? guests * 3 : guests;
  const cheeseSlices = style === "sliders" ? guests * 3 : guests * st.cheesePerBurger;
  const saltGrams = Math.round(totalRawGrams * 0.012); // 1.2% sal fina solo en plancha
  const friesKg = ((guests * 180) / 1000).toFixed(2);

  return (
    <section
      id="calculadora"
      className="relative z-10 scroll-mt-20 border-t border-[#E3B23C]/20 bg-[#110E09] py-16 text-[#F6EEDC] sm:py-24"
    >
      <div className="wrap">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/12 px-4 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#E3B23C]">
            ⚖️ Herramienta Gratuita · Gramajes &amp; Cortes Peruanos
          </span>
          <h2 className="font-display mt-4 text-3xl uppercase sm:text-5xl">
            Calculadora de Blend 80/20 y Parrillada Burger
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#F6EEDC]/75 sm:text-base">
            Calcula al gramo cuánta carne molida pedir en tu carnicería peruana o española, cuánta
            grasa real necesitas, unidades de pan brioche, láminas de queso y papas nativas sin
            quedarte corto ni desperdiciar presupuesto.
          </p>
        </div>

        <div className="mt-10 grid gap-8 rounded-3xl border border-[#E3B23C]/25 bg-[#1A150E] p-6 shadow-2xl lg:grid-cols-12 sm:p-9">
          {/* Controls */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="burger-guests"
                  className="text-xs font-semibold uppercase tracking-wider text-[#E3B23C]"
                >
                  Número de comensales
                </label>
                <span className="font-display text-3xl text-[#E3B23C]">{guests} personas</span>
              </div>
              <input
                id="burger-guests"
                type="range"
                min={1}
                max={30}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="mt-3 w-full accent-[#E3B23C] cursor-pointer"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#F6EEDC]/50">
                <span>1 persona</span>
                <span>15 personas</span>
                <span>30 (evento)</span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E3B23C]">
                Estilo de Hamburguesa
              </p>
              <div className="grid gap-2">
                {(Object.keys(STYLES) as StyleKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setStyle(k)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      style === k
                        ? "border-[#E3B23C] bg-[#E3B23C] text-[#110E09]"
                        : "border-[#F6EEDC]/15 bg-[#110E09] text-[#F6EEDC]/85 hover:border-[#E3B23C]/60"
                    }`}
                  >
                    {STYLES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E3B23C]">
                Blend de Carnicería (Perú / Latam / España)
              </p>
              <div className="grid gap-2">
                {(Object.keys(BLENDS) as BlendKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBlend(k)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      blend === k
                        ? "border-[#C83E2B] bg-[#C83E2B] text-white"
                        : "border-[#F6EEDC]/15 bg-[#110E09] text-[#F6EEDC]/85 hover:border-[#E3B23C]/60"
                    }`}
                  >
                    {BLENDS[k].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#E3B23C]/30 bg-[#110E09] p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                  Carne Cruda Total
                </p>
                <p className="font-display mt-1 text-3xl text-[#E3B23C]">
                  {(totalRawGrams / 1000).toFixed(2)} kg
                </p>
                <p className="mt-1 text-[11px] text-[#F6EEDC]/65">
                  {totalBalls} bolas de {st.gramsPerBall} g (~{(cookedGrams / 1000).toFixed(2)} kg
                  cocidas)
                </p>
              </div>
              <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#110E09] p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                  Proporción {bl.ratio}
                </p>
                <p className="font-display mt-1 text-2xl text-[#F6EEDC]">
                  {leanGrams} g magro
                </p>
                <p className="mt-1 text-xs font-semibold text-amber-300">+ {fatGrams} g grasa</p>
              </div>
              <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#110E09] p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/55">
                  Pan, Queso y Papas
                </p>
                <p className="font-display mt-1 text-2xl text-[#F6EEDC]">{bunsCount} panes</p>
                <p className="mt-1 text-[11px] text-[#F6EEDC]/70">
                  {cheeseSlices} láminas cheddar · {friesKg} kg papa nativa
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#110E09] p-5 text-xs leading-relaxed space-y-2">
              <p>
                <strong className="text-[#E3B23C]">Pedido en carnicería (Perú):</strong>{" "}
                {bl.peruCuts}
              </p>
              <p>
                <strong className="text-[#E3B23C]">Equivalencia EE.UU. / España:</strong>{" "}
                {bl.usEsEquiv}
              </p>
              <p>
                <strong className="text-[#E3B23C]">Temperatura ideal:</strong> {st.surfaceTemp} ·{" "}
                <strong className="text-[#E3B23C]">Interna:</strong> {st.internalTemp}
              </p>
              <p>
                <strong className="text-[#E3B23C]">Salado exacto (1.2%):</strong> {saltGrams} g de
                sal fina aplicados <em>solo en la plancha</em> (nunca antes de formar las bolas).
              </p>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#E3B23C]/35 bg-gradient-to-r from-[#231B10] to-[#1A150E] p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E3B23C]">
                  Equipo recomendado para este estilo
                </p>
                <p className="mt-1 text-sm font-semibold text-[#F6EEDC]">{st.toolRec.name}</p>
              </div>
              <AmazonButton
                queryES={st.toolRec.queryES}
                queryUS={st.toolRec.queryUS}
                label="Ver en Amazon"
                variant="compact"
              />
            </div>

            {publishedSlugs.includes("mejores-picadoras-de-carne-electricas") && (
              <p className="text-right text-xs text-[#F6EEDC]/65">
                ¿Quieres moler tu propio blend en casa?{" "}
                <Link
                  href="/mejores-picadoras-de-carne-electricas/"
                  className="font-bold text-[#E3B23C] underline"
                >
                  Ver comparativa de picadoras de carne →
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
