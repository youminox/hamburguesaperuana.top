"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  PERU_BURGER_SPOTS,
  getPeruCitiesSummary,
  getLimaDistrictsSummary,
  type PeruBurgerSpot,
} from "@/data/peru-burger-spots";
import {
  calculateDistanceKm,
  formatDistanceLabel,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  findNearestPreset,
  QUICK_LOCATION_PRESETS,
  type LocationPreset,
} from "@/lib/geo";

interface PeruBurgerMapExplorerProps {
  publishedSlugs: string[];
}

interface UserLocationState {
  lat: number;
  lng: number;
  source: "gps" | "preset";
  label: string;
}

type SortOption = "rank" | "reviews" | "rating" | "distance";
type RadiusFilter = "all" | "2" | "5" | "15";

export default function PeruBurgerMapExplorer({
  publishedSlugs,
}: PeruBurgerMapExplorerProps) {
  const publishedSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);
  const cities = useMemo(() => getPeruCitiesSummary(), []);
  const limaDistricts = useMemo(() => getLimaDistrictsSummary(), []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedLimaDistrict, setSelectedLimaDistrict] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("rank");
  const [visibleCount, setVisibleCount] = useState(12);

  const [userLocation, setUserLocation] = useState<UserLocationState | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [showPresetPicker, setShowPresetPicker] = useState(false);
  const [radiusFilter, setRadiusFilter] = useState<RadiusFilter>("all");
  const [activeSpot, setActiveSpot] = useState<PeruBurgerSpot>(PERU_BURGER_SPOTS[0]);

  const applyLocation = useCallback((loc: UserLocationState, notice: string | null = null) => {
    setUserLocation(loc);
    setGeoNotice(notice);
    setSelectedCity("all");
    setSelectedLimaDistrict("all");
    setSearchQuery("");
    setRadiusFilter("all");
    setSortBy("distance");
    setVisibleCount(12);
  }, []);

  const handleLocateNearMe = useCallback(() => {
    setIsLocating(true);
    setGeoNotice(null);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoNotice(
        "Tu navegador no soporta GPS directo. Elige tu distrito o ciudad abajo para ver las hamburgueserías más cercanas:"
      );
      setShowPresetPicker(true);
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const nearest = findNearestPreset(latitude, longitude);
        const label =
          nearest && nearest.distanceKm <= 12
            ? `GPS cerca de ${nearest.preset.label}`
            : "Tu ubicación GPS actual";
        applyLocation({ lat: latitude, lng: longitude, source: "gps", label });
        setShowPresetPicker(false);
        setIsLocating(false);
      },
      () => {
        setGeoNotice(
          "No pudimos acceder a tu GPS. Selecciona tu distrito de Lima o ciudad del Perú para calcular distancias exactas:"
        );
        setShowPresetPicker(true);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 7500, maximumAge: 180000 }
    );
  }, [applyLocation]);

  const distancesById = useMemo(() => {
    if (!userLocation) return null;
    const map = new Map<number, number>();
    for (const s of PERU_BURGER_SPOTS) {
      map.set(s.id, calculateDistanceKm(userLocation.lat, userLocation.lng, s.lat, s.lng));
    }
    return map;
  }, [userLocation]);

  const radiusCounts = useMemo(() => {
    if (!distancesById) return { km2: 0, km5: 0, km15: 0 };
    let km2 = 0;
    let km5 = 0;
    let km15 = 0;
    for (const d of distancesById.values()) {
      if (d <= 2) km2++;
      if (d <= 5) km5++;
      if (d <= 15) km15++;
    }
    return { km2, km5, km15 };
  }, [distancesById]);

  const filteredSpots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PERU_BURGER_SPOTS.filter((s) => {
      if (selectedCity !== "all" && s.citySlug !== selectedCity) return false;
      if (
        selectedCity === "lima" &&
        selectedLimaDistrict !== "all" &&
        s.districtSlug !== selectedLimaDistrict
      ) {
        return false;
      }
      if (distancesById && radiusFilter !== "all") {
        const d = distancesById.get(s.id) ?? Infinity;
        if (d > Number(radiusFilter)) return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.district.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.signatureBurger.toLowerCase().includes(q) ||
        s.styleTag.toLowerCase().includes(q)
      );
    });

    return list.sort((a, b) => {
      if (sortBy === "distance" && distancesById) {
        return (distancesById.get(a.id) ?? Infinity) - (distancesById.get(b.id) ?? Infinity);
      }
      if (sortBy === "reviews") return b.reviewCount - a.reviewCount;
      if (sortBy === "rating") {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      }
      return a.id - b.id;
    });
  }, [searchQuery, selectedCity, selectedLimaDistrict, sortBy, distancesById, radiusFilter]);

  const displayedSpots = filteredSpots.slice(0, visibleCount);
  const topNational = useMemo(
    () => PERU_BURGER_SPOTS.filter((s) => s.isNationalTop).slice(0, 15),
    []
  );

  function handleSelectPreset(preset: LocationPreset) {
    applyLocation({ lat: preset.lat, lng: preset.lng, source: "preset", label: preset.label });
    const nearestSpot = [...PERU_BURGER_SPOTS].sort(
      (a, b) =>
        calculateDistanceKm(preset.lat, preset.lng, a.lat, a.lng) -
        calculateDistanceKm(preset.lat, preset.lng, b.lat, b.lng)
    )[0];
    if (nearestSpot) setActiveSpot(nearestSpot);
    setShowPresetPicker(false);
  }

  function focusSpotOnMap(spot: PeruBurgerSpot) {
    setActiveSpot(spot);
    const mapEl = document.getElementById("google-map-peru-panel");
    if (mapEl) mapEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <section
      id="mapa-peru"
      className="relative z-10 scroll-mt-20 border-t border-[#E3B23C]/20 bg-[#14100A] py-16 text-[#F6EEDC] sm:py-24"
    >
      <div className="wrap">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/12 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#E3B23C]">
              🇵🇪 Guía Interactiva con Google Maps · 55 Puntos Verificados
            </span>
            <h2 className="font-display mt-4 text-3xl uppercase leading-tight text-[#F6EEDC] sm:text-5xl">
              Dónde venden las mejores hamburguesas del Perú
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#F6EEDC]/78">
              Explora los <strong className="text-[#E3B23C]">55 locales insignia</strong> en Lima
              Metropolitana y provincias (Arequipa, Cusco, Trujillo, Piura, Chiclayo, Huancayo,
              Iquitos e Ica). Filtra por distrito, activa tu ubicación{" "}
              <strong className="text-white">Cerca de mí</strong> y abre la ruta directa en Google
              Maps.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#1D170F] px-4 py-3">
              <div className="font-display text-2xl text-[#E3B23C]">55</div>
              <div className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/65">Locales</div>
            </div>
            <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#1D170F] px-4 py-3">
              <div className="font-display text-2xl text-[#F6EEDC]">{cities.length}</div>
              <div className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/65">Ciudades</div>
            </div>
            <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#1D170F] px-4 py-3">
              <div className="font-display text-2xl text-[#E3B23C]">4.7★</div>
              <div className="text-[11px] uppercase tracking-wider text-[#F6EEDC]/65">Promedio</div>
            </div>
          </div>
        </div>

        {/* Search & Geolocation Control Panel (guiadebarberias.com pattern) */}
        <div className="mt-8 rounded-3xl border border-[#E3B23C]/25 bg-[#1B150E] p-5 shadow-2xl sm:p-7">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Buscar hamburguesería (Burger Boy, Boycott, Chakruna...), distrito (Miraflores, Surco...) o estilo (Smash, Royal, Alpaca)..."
                className="w-full rounded-2xl border border-[#F6EEDC]/20 bg-[#110E09] px-5 py-3.5 pl-11 text-sm text-[#F6EEDC] placeholder:text-[#F6EEDC]/45 focus:border-[#E3B23C] focus:outline-none"
                aria-label="Buscar mejores hamburguesas del Perú"
              />
              <span className="pointer-events-none absolute left-4 top-3.5 text-[#E3B23C]">🔍</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleLocateNearMe}
                disabled={isLocating}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#E3B23C] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#110E09] shadow-md transition hover:bg-[#f2c652] cursor-pointer sm:flex-initial"
              >
                {isLocating ? "Ubicando..." : userLocation ? "📍 Actualizar GPS" : "📍 Cerca de mí"}
              </button>

              <button
                type="button"
                onClick={() => setShowPresetPicker((v) => !v)}
                className="rounded-2xl border border-[#F6EEDC]/20 bg-[#110E09] px-4 py-3.5 text-xs font-semibold text-[#F6EEDC] transition hover:border-[#E3B23C] cursor-pointer"
              >
                🗺️ Elegir distrito
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Ordenar hamburgueserías"
                className="rounded-2xl border border-[#F6EEDC]/20 bg-[#110E09] px-4 py-3.5 text-xs font-semibold text-[#F6EEDC] focus:border-[#E3B23C] focus:outline-none cursor-pointer"
              >
                {userLocation && <option value="distance">📍 Más cercanas</option>}
                <option value="rank">🏆 Ranking Editorial</option>
                <option value="rating">⭐ Mejor Calificación</option>
                <option value="reviews">💬 Más Reseñas</option>
              </select>
            </div>
          </div>

          {/* Active Location Notice & Radius Pills */}
          {(userLocation || geoNotice) && (
            <div className="mt-4 rounded-2xl border border-[#E3B23C]/30 bg-[#110E09] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-[#F6EEDC]/85">
                  {userLocation && (
                    <span className="font-bold text-[#E3B23C]">
                      📡 Ubicación activa: {userLocation.label}
                    </span>
                  )}
                  {geoNotice && <p className="mt-1 text-amber-200">💡 {geoNotice}</p>}
                </div>
                {userLocation && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserLocation(null);
                      setRadiusFilter("all");
                      setSortBy("rank");
                    }}
                    className="rounded-lg border border-[#F6EEDC]/20 px-3 py-1 text-xs font-semibold hover:border-[#E3B23C] cursor-pointer"
                  >
                    Restablecer ✕
                  </button>
                )}
              </div>

              {userLocation && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      { k: "all" as const, l: `Todas (${PERU_BURGER_SPOTS.length})` },
                      { k: "2" as const, l: `< 2 km (${radiusCounts.km2})` },
                      { k: "5" as const, l: `< 5 km (${radiusCounts.km5})` },
                      { k: "15" as const, l: `< 15 km (${radiusCounts.km15})` },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.k}
                      type="button"
                      onClick={() => setRadiusFilter(r.k)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                        radiusFilter === r.k
                          ? "bg-[#E3B23C] text-[#110E09]"
                          : "border border-[#F6EEDC]/20 text-[#F6EEDC]/80 hover:border-[#E3B23C]"
                      }`}
                    >
                      {r.l}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick District / City Centroid Picker */}
          {showPresetPicker && (
            <div className="mt-4 rounded-2xl border border-[#F6EEDC]/12 bg-[#110E09] p-4">
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#E3B23C]">
                Selecciona tu distrito o ciudad para calcular distancias exactas:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_LOCATION_PRESETS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className="rounded-xl border border-[#F6EEDC]/15 bg-[#1B150E] px-3 py-1.5 text-xs font-medium text-[#F6EEDC]/85 transition hover:border-[#E3B23C] hover:text-[#E3B23C] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* City Pills */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCity("all");
                setSelectedLimaDistrict("all");
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                selectedCity === "all"
                  ? "bg-[#E3B23C] text-[#110E09]"
                  : "border border-[#F6EEDC]/15 bg-[#110E09] text-[#F6EEDC]/80 hover:border-[#E3B23C]"
              }`}
            >
              🇵🇪 Todo el Perú ({PERU_BURGER_SPOTS.length})
            </button>
            {cities.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  setSelectedCity(c.slug);
                  setSelectedLimaDistrict("all");
                  const firstInCity = PERU_BURGER_SPOTS.find((s) => s.citySlug === c.slug);
                  if (firstInCity) setActiveSpot(firstInCity);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCity === c.slug
                    ? "bg-[#E3B23C] text-[#110E09]"
                    : "border border-[#F6EEDC]/15 bg-[#110E09] text-[#F6EEDC]/80 hover:border-[#E3B23C]"
                }`}
              >
                {c.name} ({c.count})
              </button>
            ))}
          </div>

          {/* Lima Districts Sub-Filter */}
          {(selectedCity === "all" || selectedCity === "lima") && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#F6EEDC]/10 pt-3.5">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#F6EEDC]/55">
                Distritos Lima:
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCity("lima");
                  setSelectedLimaDistrict("all");
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  selectedCity === "lima" && selectedLimaDistrict === "all"
                    ? "bg-[#C83E2B] text-white"
                    : "bg-[#110E09] text-[#F6EEDC]/70 hover:text-[#E3B23C]"
                }`}
              >
                Todos
              </button>
              {limaDistricts.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => {
                    setSelectedCity("lima");
                    setSelectedLimaDistrict(d.slug);
                    const firstInDist = PERU_BURGER_SPOTS.find((s) => s.districtSlug === d.slug);
                    if (firstInDist) setActiveSpot(firstInDist);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    selectedCity === "lima" && selectedLimaDistrict === d.slug
                      ? "bg-[#C83E2B] text-white"
                      : "bg-[#110E09] text-[#F6EEDC]/70 hover:text-[#E3B23C]"
                  }`}
                >
                  {d.name} ({d.count})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* LIVE INTERACTIVE GOOGLE MAPS EMBED PANEL */}
        <div
          id="google-map-peru-panel"
          className="mt-8 grid overflow-hidden rounded-3xl border border-[#E3B23C]/30 bg-[#1B150E] shadow-2xl lg:grid-cols-12"
        >
          <div className="relative min-h-[340px] bg-[#0D0B08] lg:col-span-8">
            <iframe
              title={`Mapa Google Maps de ${activeSpot.name}`}
              src={buildGoogleMapsEmbedUrl(activeSpot.lat, activeSpot.lng, 16)}
              className="h-full min-h-[340px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="flex flex-col justify-between p-6 lg:col-span-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E3B23C]/15 px-3 py-1 text-[11px] font-bold text-[#E3B23C]">
                  {activeSpot.badge}
                </span>
                <span className="text-xs font-bold text-amber-300">
                  ★ {activeSpot.rating.toFixed(1)} ({activeSpot.reviewCount.toLocaleString("es-PE")})
                </span>
              </div>
              <h3 className="font-display text-2xl text-[#F6EEDC]">{activeSpot.name}</h3>
              <p className="text-xs text-[#F6EEDC]/75">
                📍 {activeSpot.address} ·{" "}
                <strong className="text-[#E3B23C]">
                  {activeSpot.district}, {activeSpot.city}
                </strong>
              </p>
              <div className="rounded-2xl border border-[#F6EEDC]/12 bg-[#110E09] p-3.5 text-xs">
                <p className="font-semibold uppercase tracking-wider text-[#E3B23C]">
                  Hamburguesa Imperdible:
                </p>
                <p className="mt-1 text-sm font-semibold text-[#F6EEDC]">
                  {activeSpot.signatureBurger}
                </p>
                <p className="mt-1 text-[#F6EEDC]/65">
                  Estilo: {activeSpot.styleTag} · Rango: {activeSpot.priceRange}
                </p>
              </div>
              <blockquote className="text-xs italic leading-relaxed text-[#F6EEDC]/78">
                “{activeSpot.highlightReview.text}” —{" "}
                <span className="not-italic font-semibold text-[#E3B23C]">
                  {activeSpot.highlightReview.author}
                </span>
              </blockquote>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <a
                href={buildGoogleMapsDirectionsUrl(activeSpot.lat, activeSpot.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E3B23C] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
              >
                Cómo llegar en Google Maps ↗
              </a>
              {publishedSet.has(activeSpot.slug) && (
                <Link
                  href={`/${activeSpot.slug}/`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#F6EEDC]/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F6EEDC] transition hover:border-[#E3B23C] hover:text-[#E3B23C]"
                >
                  Ver Reseña, Carta y Receta Casera →
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* SPOT CARDS GRID */}
        <div className="mt-8 flex items-center justify-between text-xs text-[#F6EEDC]/65">
          <span>
            Mostrando <strong className="text-[#E3B23C]">{displayedSpots.length}</strong> de{" "}
            <strong className="text-white">{filteredSpots.length}</strong> puntos encontrados
          </span>
          <span>Haz clic en “Ver en Mapa” para ubicar el pin exacto</span>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {displayedSpots.map((spot) => {
            const dist = distancesById?.get(spot.id);
            const isActive = activeSpot.id === spot.id;
            const hasPublishedArticle = publishedSet.has(spot.slug);

            return (
              <article
                key={spot.id}
                className={`flex flex-col justify-between rounded-3xl border p-5 transition-all duration-300 hover:-translate-y-1 ${
                  isActive
                    ? "border-[#E3B23C] bg-[#211A11] shadow-xl shadow-[#E3B23C]/10"
                    : "border-[#F6EEDC]/12 bg-[#1A150E] hover:border-[#E3B23C]/50"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#110E09] border border-[#E3B23C]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#E3B23C]">
                      {spot.badge}
                    </span>
                    <span className="text-xs font-bold text-amber-300">
                      ★ {spot.rating.toFixed(1)} · {spot.priceRange}
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-xl leading-snug text-[#F6EEDC]">
                    {hasPublishedArticle ? (
                      <Link
                        href={`/${spot.slug}/`}
                        className="transition hover:text-[#E3B23C]"
                      >
                        {spot.name}
                      </Link>
                    ) : (
                      spot.name
                    )}
                  </h3>

                  <p className="mt-1.5 text-xs text-[#F6EEDC]/70">
                    📍 {spot.district}, {spot.city} — {spot.address}
                  </p>

                  {typeof dist === "number" && (
                    <span className="mt-2 inline-flex rounded-lg bg-emerald-950/70 border border-emerald-500/35 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      📡 {formatDistanceLabel(dist)} de ti
                    </span>
                  )}

                  <div className="mt-3 rounded-xl bg-[#110E09] p-3 text-xs">
                    <span className="font-semibold text-[#E3B23C]">Imperdible:</span>{" "}
                    <span className="text-[#F6EEDC]/90">{spot.signatureBurger}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F6EEDC]/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => focusSpotOnMap(spot)}
                    className="rounded-full border border-[#E3B23C]/45 bg-[#E3B23C]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09] cursor-pointer"
                  >
                    📍 Ver en Mapa
                  </button>
                  <a
                    href={buildGoogleMapsDirectionsUrl(spot.lat, spot.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#F6EEDC]/20 px-3 py-1.5 text-[11px] font-semibold text-[#F6EEDC]/80 transition hover:border-[#E3B23C] hover:text-[#E3B23C]"
                  >
                    Ruta ↗
                  </a>
                  {hasPublishedArticle && (
                    <Link
                      href={`/${spot.slug}/`}
                      className="ml-auto text-xs font-bold text-[#E3B23C] hover:underline"
                    >
                      Guía →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {visibleCount < filteredSpots.length && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((v) => v + 18)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E3B23C] bg-[#E3B23C]/10 px-7 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#E3B23C] transition hover:bg-[#E3B23C] hover:text-[#110E09] cursor-pointer"
            >
              Mostrar más hamburgueserías ({filteredSpots.length - visibleCount} restantes) ↓
            </button>
          </div>
        )}

        {/* TOP 15 NATIONAL RANKING TABLE (GEO & Featured Snippets) */}
        <div className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3B23C]">
                🏆 Ranking Nacional Comparativo
              </p>
              <h3 className="font-display mt-1 text-2xl text-[#F6EEDC] sm:text-3xl">
                Top 15 Mejores Hamburgueserías del Perú (Lima &amp; Regiones)
              </h3>
            </div>
            <Link
              href="/categoria/donde-comer-hamburguesas-peru/"
              className="text-xs font-bold uppercase tracking-wider text-[#E3B23C] hover:underline"
            >
              Ver guías activas de locales →
            </Link>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#F6EEDC]/12 bg-[#1A150E]">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E3B23C]/25 bg-[#110E09] text-[11px] uppercase tracking-wider text-[#E3B23C]">
                  <th className="px-4 py-3.5">#</th>
                  <th className="px-4 py-3.5">Hamburguesería</th>
                  <th className="px-4 py-3.5">Ciudad / Distrito</th>
                  <th className="px-4 py-3.5">Burger Insignia</th>
                  <th className="px-4 py-3.5">Precio Ref.</th>
                  <th className="px-4 py-3.5 text-right">Mapa / Ficha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6EEDC]/10">
                {topNational.map((spot, idx) => (
                  <tr key={spot.id} className="transition hover:bg-[#241D13]">
                    <td className="px-4 py-3 font-bold text-[#E3B23C]">#{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-[#F6EEDC]">
                      {publishedSet.has(spot.slug) ? (
                        <Link href={`/${spot.slug}/`} className="hover:text-[#E3B23C]">
                          {spot.name}
                        </Link>
                      ) : (
                        spot.name
                      )}
                      <span className="block text-[11px] text-amber-300/90">
                        ★ {spot.rating.toFixed(1)} · {spot.styleTag}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#F6EEDC]/80">
                      {spot.district}, {spot.city}
                    </td>
                    <td className="px-4 py-3 text-[#F6EEDC]/85">{spot.signatureBurger}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">{spot.priceRange}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => focusSpotOnMap(spot)}
                        className="mr-2 text-xs font-bold text-[#E3B23C] hover:underline cursor-pointer"
                      >
                        Mapa
                      </button>
                      <a
                        href={buildGoogleMapsDirectionsUrl(spot.lat, spot.lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#F6EEDC]/75 hover:text-white"
                      >
                        Ir ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
