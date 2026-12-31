"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundleES,
  fetchAmazonBundlesBatchES,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  articleSlug?: string;
  title?: string;
  subtitle?: string;
  defaultView?: "cards" | "table";
}

interface ResolvedRowData {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonLiveVariation[];
  dimensions: string[];
}

const ASIN_RE = /^[A-Z0-9]{10}$/i;

export default function AmazonLiveComparisonBlock({
  products,
  articleSlug,
  title,
  subtitle,
  defaultView = "cards",
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [view, setView] = useState<"cards" | "table">(defaultView);
  const [rowsData, setRowsData] = useState<Record<number, ResolvedRowData>>({});
  const [selectedVarByRow, setSelectedVarByRow] = useState<Record<number, string>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let cancelled = false;

    async function loadAll() {
      const asins: string[] = [];
      const searchQueries: string[] = [];

      for (const p of products) {
        if (p.asinES && ASIN_RE.test(p.asinES.trim())) {
          asins.push(p.asinES.trim().toUpperCase());
        } else {
          const q = (p.queryES || p.name).trim();
          if (q) searchQueries.push(q);
        }
      }

      const batch = await fetchAmazonBundlesBatchES({
        asins,
        search_queries: searchQueries,
      });
      if (cancelled) return;

      const nextMap: Record<number, ResolvedRowData> = {};
      const variationTargets: Array<{ idx: number; asin: string }> = [];
      const oosAsinQueries: Array<{ idx: number; query: string }> = [];

      products.forEach((p, idx) => {
        const cleanAsin =
          p.asinES && ASIN_RE.test(p.asinES.trim())
            ? p.asinES.trim().toUpperCase()
            : null;
        const cleanQuery = (p.queryES || p.name).trim();

        let liveItem: AmazonLiveItem | null = null;
        let alternatives: AmazonLiveItem[] = [];

        if (cleanAsin) {
          liveItem = batch.items[cleanAsin] || null;
          if (liveItem?.is_out_of_stock && cleanQuery) {
            oosAsinQueries.push({ idx, query: cleanQuery });
          }
        } else if (cleanQuery) {
          const list = batch.searches[cleanQuery] || [];
          liveItem = list[0] || null;
          alternatives = list.slice(1);
        }

        if (liveItem?.asin && variationTargets.length < 4) {
          variationTargets.push({ idx, asin: liveItem.asin });
        }

        nextMap[idx] = {
          liveItem,
          alternatives,
          variations: [],
          dimensions: [],
        };
      });

      setRowsData(nextMap);

      // Load GetVariations for up to 4 resolved products + SearchItems alternatives for OOS ASINs
      const [varResults, altResults] = await Promise.all([
        Promise.all(
          variationTargets.map(async (t) => {
            const res = await fetchAmazonBundleES({ variation_asin: t.asin });
            return { idx: t.idx, res };
          })
        ),
        oosAsinQueries.length > 0
          ? fetchAmazonBundlesBatchES({
              search_queries: oosAsinQueries.map((o) => o.query),
            })
          : Promise.resolve(null),
      ]);

      if (cancelled) return;

      setRowsData((prev) => {
        const updated: Record<number, ResolvedRowData> = { ...prev };
        for (const { idx, res } of varResults) {
          if (updated[idx] && res.variations.length > 0) {
            updated[idx] = {
              ...updated[idx],
              variations: res.variations,
              dimensions: res.dimensions,
            };
          }
        }
        if (altResults) {
          for (const { idx, query } of oosAsinQueries) {
            if (updated[idx]) {
              updated[idx] = {
                ...updated[idx],
                alternatives: altResults.searches[query] || [],
              };
            }
          }
        }
        return updated;
      });
    }

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [region, products]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    let latest: string | null = null;
    for (const row of Object.values(rowsData)) {
      const ts = row.liveItem?.fetched_at;
      if (ts && (!latest || ts > latest)) {
        latest = ts;
      }
    }
    return formatAmazonFetchedAt(latest);
  }, [region, rowsData]);

  const hasAnyLiveES = useMemo(() => {
    if (region !== "ES") return false;
    return Object.values(rowsData).some((r) => Boolean(r.liveItem));
  }, [region, rowsData]);

  if (products.length === 0) return null;

  const storeSuffix = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div className="space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          {title && (
            <h2 className="font-display text-2xl text-[#F6EEDC] sm:text-3xl">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs leading-relaxed text-[#F6EEDC]/72 sm:text-sm">
              {subtitle}
            </p>
          )}
          {hasAnyLiveES && (
            <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Datos en vivo de Amazon.es (precios EUR, stock y variantes)
            </p>
          )}
        </div>

        {/* Toggle Tarjetas / Tabla Comparativa */}
        <div
          role="tablist"
          aria-label="Modo de visualización de productos"
          className="inline-flex rounded-full border border-[#E3B23C]/35 bg-[#110E09] p-1 text-xs font-bold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "cards"}
            onClick={() => setView("cards")}
            className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
              view === "cards"
                ? "bg-[#E3B23C] text-[#110E09] shadow"
                : "text-[#F6EEDC]/75 hover:text-[#E3B23C]"
            }`}
          >
            Tarjetas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "table"}
            onClick={() => setView("table")}
            className={`rounded-full px-4 py-1.5 transition cursor-pointer ${
              view === "table"
                ? "bg-[#E3B23C] text-[#110E09] shadow"
                : "text-[#F6EEDC]/75 hover:text-[#E3B23C]"
            }`}
          >
            Tabla Comparativa
          </button>
        </div>
      </div>

      {/* CARDS VIEW */}
      {view === "cards" && (
        <div className="space-y-6">
          {products.map((prod, idx) => {
            const row = rowsData[idx];
            return (
              <AmazonProductCard
                key={`${prod.name}-${idx}`}
                product={prod}
                rank={products.length > 1 ? idx + 1 : undefined}
                articleSlug={articleSlug}
                liveItem={region === "ES" ? row?.liveItem ?? null : null}
                alternatives={region === "ES" ? row?.alternatives ?? [] : []}
                variations={region === "ES" ? row?.variations ?? [] : []}
                variationDimensions={region === "ES" ? row?.dimensions ?? [] : []}
                skipAutoFetch={true}
              />
            );
          })}
        </div>
      )}

      {/* COMPARISON TABLE VIEW */}
      {view === "table" && (
        <div className="overflow-x-auto rounded-3xl border border-[#E3B23C]/25 bg-[#1A150E] shadow-xl">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E3B23C]/30 bg-[#110E09] text-[11px] uppercase tracking-wider text-[#E3B23C]">
                <th className="px-4 py-3.5 font-bold">Modelo y Variantes</th>
                <th className="px-4 py-3.5 font-bold">Ideal para / Claves</th>
                <th className="px-4 py-3.5 font-bold">
                  {region === "ES" ? "Precio EUR y Stock" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3.5 font-bold text-right">Amazon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6EEDC]/10">
              {products.map((prod, idx) => {
                const row = region === "ES" ? rowsData[idx] : undefined;
                const live = row?.liveItem || null;
                const variations = row?.variations || [];
                const selectedAsin = selectedVarByRow[idx];
                const activeVar = selectedAsin
                  ? variations.find((v) => v.asin === selectedAsin) || null
                  : null;

                const isLive = region === "ES" && Boolean(live);
                const imgUrl = isLive
                  ? activeVar?.image_url ||
                    live?.image_medium_url ||
                    live?.image_large_url ||
                    null
                  : null;
                const priceDisplay = isLive
                  ? activeVar?.price_display ?? live?.price_display ?? null
                  : null;
                const listPriceDisplay = isLive
                  ? activeVar?.list_price_display ??
                    live?.list_price_display ??
                    null
                  : null;
                const savingsPct = isLive
                  ? activeVar?.savings_percentage ??
                    live?.savings_percentage ??
                    null
                  : null;
                const isOos = isLive
                  ? activeVar
                    ? activeVar.is_out_of_stock
                    : Boolean(live?.is_out_of_stock)
                  : false;
                const isInStock = isLive
                  ? activeVar
                    ? activeVar.in_stock && !activeVar.is_out_of_stock
                    : Boolean(live?.in_stock) && !live?.is_out_of_stock
                  : false;

                const href =
                  isLive && activeVar?.detail_page_url
                    ? activeVar.detail_page_url
                    : isLive && live?.detail_page_url
                      ? live.detail_page_url
                      : buildAmazonUrl(
                          {
                            queryES: prod.queryES,
                            queryUS: prod.queryUS,
                            asinES: prod.asinES,
                            asinUS: prod.asinUS,
                          },
                          region
                        );

                const altInStock =
                  isLive && isOos
                    ? (row?.alternatives || []).find(
                        (a) =>
                          a.asin !== (activeVar?.asin || live?.asin) &&
                          a.in_stock &&
                          !a.is_out_of_stock
                      ) || null
                    : null;

                return (
                  <tr
                    key={`${prod.name}-${idx}`}
                    className="align-top transition hover:bg-[#231B11]"
                  >
                    {/* Model + HD Photo + Variants */}
                    <td className="px-4 py-4">
                      <div className="flex items-start gap-3">
                        {imgUrl && (
                          <a
                            href={href}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            data-article-slug={articleSlug}
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#E3B23C]/25 bg-white p-1.5"
                          >
                            <img
                              src={imgUrl}
                              alt={activeVar?.title || live?.title || prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </a>
                        )}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {products.length > 1 && (
                              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E3B23C] px-1.5 text-[10px] font-bold text-[#110E09]">
                                #{idx + 1}
                              </span>
                            )}
                            {prod.badge && (
                              <span className="rounded-full border border-[#E3B23C]/35 bg-[#E3B23C]/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#E3B23C]">
                                {prod.badge}
                              </span>
                            )}
                          </div>
                          <p className="font-display text-base leading-snug text-[#F6EEDC]">
                            {prod.name}
                          </p>
                          {isLive && variations.length > 1 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {variations.slice(0, 4).map((v) => {
                                const active =
                                  (activeVar?.asin || live?.asin) === v.asin;
                                return (
                                  <button
                                    key={v.asin}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVarByRow((prev) => ({
                                        ...prev,
                                        [idx]: v.asin,
                                      }))
                                    }
                                    className={`rounded-full border px-2 py-0.5 text-[10px] transition cursor-pointer ${
                                      active
                                        ? "border-[#E3B23C] bg-[#E3B23C] font-bold text-[#110E09]"
                                        : "border-[#F6EEDC]/20 bg-[#110E09] text-[#F6EEDC]/80 hover:border-[#E3B23C]"
                                    }`}
                                  >
                                    {v.label.slice(0, 22)}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Best for & Key specs */}
                    <td className="px-4 py-4 max-w-xs">
                      <p className="text-xs font-medium text-[#F6EEDC]/90">
                        {prod.bestFor}
                      </p>
                      {prod.keySpecs.length > 0 && (
                        <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#F6EEDC]/68">
                          {prod.keySpecs.slice(0, 2).map((s, sIdx) => (
                            <li key={sIdx}>• {s}</li>
                          ))}
                        </ul>
                      )}
                    </td>

                    {/* Price & Stock (zero invented prices in US or live: false) */}
                    <td className="px-4 py-4 whitespace-nowrap">
                      {isLive && !isOos && priceDisplay ? (
                        <div className="space-y-1">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-base font-extrabold text-[#E3B23C]">
                              {priceDisplay}
                            </span>
                            {listPriceDisplay &&
                              listPriceDisplay !== priceDisplay && (
                                <span className="text-[11px] text-[#F6EEDC]/50 line-through">
                                  {listPriceDisplay}
                                </span>
                              )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {typeof savingsPct === "number" && savingsPct > 0 && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                -{savingsPct}%
                              </span>
                            )}
                            {isInStock && (
                              <span className="text-[11px] font-semibold text-emerald-400">
                                ✓ En stock
                              </span>
                            )}
                          </div>
                        </div>
                      ) : isLive && isOos ? (
                        <div className="space-y-1.5">
                          <span className="inline-block rounded-full border border-amber-400/45 bg-amber-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-300">
                            Temporalmente sin stock
                          </span>
                          {altInStock && (
                            <div>
                              <a
                                href={
                                  altInStock.detail_page_url ||
                                  buildAmazonUrl(
                                    {
                                      queryES: prod.queryES,
                                      queryUS: prod.queryUS,
                                      asinES: altInStock.asin,
                                    },
                                    "ES"
                                  )
                                }
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                data-article-slug={articleSlug}
                                className="text-[11px] font-semibold text-emerald-300 underline underline-offset-2 hover:text-[#E3B23C]"
                              >
                                Ver alternativa en stock{" "}
                                {altInStock.price_display
                                  ? `(${altInStock.price_display})`
                                  : ""}
                                ↗
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-[#F6EEDC]/68">
                          Consultar en {storeSuffix}
                        </span>
                      )}
                    </td>

                    {/* CTA */}
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <a
                        href={href}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        data-article-slug={articleSlug}
                        className="inline-flex items-center justify-center gap-1 rounded-full bg-[#E3B23C] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
                      >
                        <span>Ver en {storeSuffix}</span>
                        <span>↗</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {hasAnyLiveES && latestFetchedAt && (
            <div className="border-t border-[#F6EEDC]/10 bg-[#14100A] px-4 py-2.5 text-[11px] text-[#F6EEDC]/55">
              Precios y disponibilidad de Amazon.es actualizados el {latestFetchedAt}. Sujetos a cambios en Amazon.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
