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
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";

export interface AmazonProductCardProps {
  product: ArticleProduct;
  rank?: number;
  articleSlug?: string;
  compact?: boolean;
  liveItem?: AmazonLiveItem | null;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  variationDimensions?: string[];
  skipAutoFetch?: boolean;
}

const ASIN_RE = /^[A-Z0-9]{10}$/i;

export default function AmazonProductCard({
  product,
  rank,
  articleSlug,
  compact = false,
  liveItem: externalLiveItem,
  alternatives: externalAlternatives,
  variations: externalVariations,
  variationDimensions: externalDimensions,
  skipAutoFetch = false,
}: AmazonProductCardProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [fetchedItem, setFetchedItem] = useState<AmazonLiveItem | null>(null);
  const [fetchedAlts, setFetchedAlts] = useState<AmazonLiveItem[]>([]);
  const [fetchedVariations, setFetchedVariations] = useState<AmazonLiveVariation[]>([]);
  const [fetchedDimensions, setFetchedDimensions] = useState<string[]>([]);
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const normalizedAsinES = useMemo(() => {
    return product.asinES && ASIN_RE.test(product.asinES.trim())
      ? product.asinES.trim().toUpperCase()
      : null;
  }, [product.asinES]);

  useEffect(() => {
    if (skipAutoFetch || region !== "ES") return;
    let cancelled = false;

    async function load() {
      const cleanQuery = (product.queryES || product.name).trim();
      const res = await fetchAmazonBundleES(
        normalizedAsinES
          ? { asins: [normalizedAsinES], variation_asin: normalizedAsinES }
          : { search_queries: [cleanQuery] }
      );
      if (cancelled) return;

      let primary: AmazonLiveItem | null = null;
      let alts: AmazonLiveItem[] = [];

      if (normalizedAsinES) {
        primary = res.items[normalizedAsinES] || null;
      } else {
        const list = res.searches[cleanQuery] || [];
        primary = list[0] || null;
        alts = list.slice(1);
      }

      if (primary) {
        setFetchedItem(primary);
      }
      if (alts.length > 0) {
        setFetchedAlts(alts);
      }
      if (res.variations.length > 0) {
        setFetchedVariations(res.variations);
        setFetchedDimensions(res.dimensions);
      }

      // If primary came from SearchItems (no manual ASIN), query GetVariations for its live ASIN
      if (!normalizedAsinES && primary?.asin && res.variations.length === 0) {
        const varRes = await fetchAmazonBundleES({ variation_asin: primary.asin });
        if (!cancelled && varRes.variations.length > 0) {
          setFetchedVariations(varRes.variations);
          setFetchedDimensions(varRes.dimensions);
        }
      }

      // If primary came from ASIN and is out of stock, fetch in-stock alternatives via SearchItems
      if (normalizedAsinES && primary?.is_out_of_stock && cleanQuery) {
        const altRes = await fetchAmazonBundleES({ search_queries: [cleanQuery] });
        if (!cancelled) {
          setFetchedAlts(altRes.searches[cleanQuery] || []);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [region, skipAutoFetch, normalizedAsinES, product.queryES, product.name]);

  const effectiveItem =
    region === "ES"
      ? externalLiveItem !== undefined
        ? externalLiveItem
        : fetchedItem
      : null;

  const effectiveAlts =
    region === "ES"
      ? externalAlternatives !== undefined
        ? externalAlternatives
        : fetchedAlts
      : [];

  const effectiveVariations =
    region === "ES"
      ? externalVariations !== undefined
        ? externalVariations
        : fetchedVariations
      : [];

  const effectiveDimensions =
    region === "ES"
      ? externalDimensions !== undefined
        ? externalDimensions
        : fetchedDimensions
      : [];

  const selectedVariation = useMemo(() => {
    if (!selectedVarAsin) return null;
    return effectiveVariations.find((v) => v.asin === selectedVarAsin) || null;
  }, [effectiveVariations, selectedVarAsin]);

  const isLive = region === "ES" && Boolean(effectiveItem);

  const activeImage = isLive
    ? selectedVariation?.image_url ||
      effectiveItem?.image_large_url ||
      effectiveItem?.image_medium_url ||
      null
    : null;

  const activePriceDisplay = isLive
    ? selectedVariation?.price_display ?? effectiveItem?.price_display ?? null
    : null;

  const activeListPriceDisplay = isLive
    ? selectedVariation?.list_price_display ??
      effectiveItem?.list_price_display ??
      null
    : null;

  const activeSavingsPct = isLive
    ? selectedVariation?.savings_percentage ??
      effectiveItem?.savings_percentage ??
      null
    : null;

  const activeOutOfStock = isLive
    ? selectedVariation
      ? selectedVariation.is_out_of_stock
      : Boolean(effectiveItem?.is_out_of_stock)
    : false;

  const activeInStock = isLive
    ? selectedVariation
      ? selectedVariation.in_stock && !selectedVariation.is_out_of_stock
      : Boolean(effectiveItem?.in_stock) && !effectiveItem?.is_out_of_stock
    : false;

  const activeHref = useMemo(() => {
    if (isLive) {
      if (selectedVariation?.detail_page_url) {
        return selectedVariation.detail_page_url;
      }
      if (effectiveItem?.detail_page_url) {
        return effectiveItem.detail_page_url;
      }
    }
    return buildAmazonUrl(
      {
        queryES: product.queryES,
        queryUS: product.queryUS,
        asinES: product.asinES,
        asinUS: product.asinUS,
      },
      region
    );
  }, [isLive, selectedVariation, effectiveItem, product, region]);

  const inStockAlternatives = useMemo(() => {
    if (!isLive || !activeOutOfStock) return [];
    const currentAsin = selectedVariation?.asin || effectiveItem?.asin;
    return effectiveAlts
      .filter((a) => a.asin !== currentAsin && a.in_stock && !a.is_out_of_stock)
      .slice(0, 2);
  }, [isLive, activeOutOfStock, effectiveAlts, selectedVariation, effectiveItem]);

  const fetchedAtLabel = isLive
    ? formatAmazonFetchedAt(effectiveItem?.fetched_at)
    : null;

  const storeSuffix = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div
      data-reveal=""
      className="rounded-3xl border border-[#E3B23C]/25 bg-[#1A150E] p-6 text-[#F6EEDC] shadow-xl transition hover:border-[#E3B23C]/55 sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Official HD Photo in clean white frame (ES Live only) */}
        {activeImage && (
          <a
            href={activeHref}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            data-article-slug={articleSlug}
            aria-label={`Ver ${product.name} en ${storeSuffix}`}
            className={`group shrink-0 overflow-hidden rounded-2xl border border-[#E3B23C]/25 bg-white p-3 shadow-inner transition hover:border-[#E3B23C] ${
              compact ? "h-28 w-28" : "h-40 w-full sm:h-40 sm:w-40"
            } flex items-center justify-center`}
          >
            <img
              src={activeImage}
              alt={selectedVariation?.title || effectiveItem?.title || product.name}
              loading="lazy"
              className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
            />
          </a>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rank === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#E3B23C] px-2.5 text-xs font-bold text-[#110E09]">
                    #{rank}
                  </span>
                )}
                {product.badge && (
                  <span className="rounded-full border border-[#E3B23C]/40 bg-[#E3B23C]/12 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#E3B23C]">
                    {product.badge}
                  </span>
                )}
                {isLive && activeInStock && (
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    ✓ En stock
                  </span>
                )}
                {isLive && activeOutOfStock && (
                  <span className="rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    Temporalmente sin stock
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl leading-snug text-[#F6EEDC]">
                {product.name}
              </h3>

              <p className="text-xs font-semibold uppercase tracking-wider text-[#E3B23C]/90">
                Ideal para: {product.bestFor}
              </p>

              {/* Live EUR Price Row (strictly ES live; zero invented prices in US or live: false) */}
              {isLive && activePriceDisplay && !activeOutOfStock && (
                <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                  <span className="text-2xl font-extrabold tracking-tight text-[#E3B23C]">
                    {activePriceDisplay}
                  </span>
                  {activeListPriceDisplay &&
                    activeListPriceDisplay !== activePriceDisplay && (
                      <span className="text-sm text-[#F6EEDC]/50 line-through">
                        {activeListPriceDisplay}
                      </span>
                    )}
                  {typeof activeSavingsPct === "number" &&
                    activeSavingsPct > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                        -{activeSavingsPct}%
                      </span>
                    )}
                </div>
              )}
            </div>

            <a
              href={activeHref}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              data-article-slug={articleSlug}
              className={
                compact
                  ? "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#E3B23C] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#110E09] transition hover:bg-[#f2c652]"
                  : "inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#E3B23C] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#110E09] shadow-lg shadow-[#E3B23C]/20 transition hover:-translate-y-0.5 hover:bg-[#f2c652]"
              }
            >
              <span>
                {isLive && activePriceDisplay
                  ? "Ver oferta en Amazon"
                  : "Ver precio en Amazon"}
              </span>
              <span className="opacity-75 text-[10px]">({storeSuffix}) ↗</span>
            </a>
          </div>

          {/* Variant Selector via GetVariations (diameters / sizes / colors) */}
          {isLive && effectiveVariations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#F6EEDC]/12 bg-[#130F0A] p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#E3B23C]">
                {effectiveDimensions.length > 0
                  ? `Opciones disponibles (${effectiveDimensions.join(" / ")}):`
                  : "Tamaños y variantes disponibles en Amazon.es:"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {effectiveVariations.slice(0, 8).map((v) => {
                  const isActive =
                    (selectedVariation?.asin || effectiveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVarAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        isActive
                          ? "border-[#E3B23C] bg-[#E3B23C] text-[#110E09] font-bold"
                          : v.is_out_of_stock
                            ? "border-[#F6EEDC]/15 bg-[#1A150E] text-[#F6EEDC]/45 line-through hover:border-[#F6EEDC]/35"
                            : "border-[#F6EEDC]/20 bg-[#1A150E] text-[#F6EEDC]/88 hover:border-[#E3B23C]"
                      }`}
                    >
                      <span className="max-w-[160px] truncate">{v.label}</span>
                      {v.price_display && (
                        <span className="opacity-85">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-stock amber alert + SearchItems in-stock alternatives */}
          {isLive && activeOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-500/45 bg-amber-950/35 p-4 text-xs text-amber-100">
              <p className="font-bold text-amber-300">
                ⚠ Temporalmente sin stock en Amazon.es
              </p>
              <p className="mt-1 text-amber-100/85">
                Este modelo exacto figura agotado ahora mismo. Puedes consultar disponibilidad en el enlace o revisar estas alternativas en stock:
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {inStockAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={
                        alt.detail_page_url ||
                        buildAmazonUrl(
                          {
                            queryES: product.queryES,
                            queryUS: product.queryUS,
                            asinES: alt.asin,
                          },
                          "ES"
                        )
                      }
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      data-article-slug={articleSlug}
                      className="flex items-center gap-3 rounded-xl border border-amber-400/25 bg-[#14100A] p-2.5 transition hover:border-[#E3B23C]"
                    >
                      {(alt.image_medium_url || alt.image_large_url) && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                          <img
                            src={(alt.image_medium_url || alt.image_large_url)!}
                            alt={alt.title || product.name}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[11px] font-semibold text-[#F6EEDC]">
                          {alt.title || "Alternativa disponible"}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          {alt.price_display && (
                            <span className="font-bold text-[#E3B23C]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="text-[10px] font-semibold text-emerald-400">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="mt-4 text-sm leading-relaxed text-[#F6EEDC]/82 sm:text-[15px]">
            {product.analysis}
          </p>
        </div>
      </div>

      {product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-xl border border-[#F6EEDC]/12 bg-[#110E09] px-3 py-1 text-xs text-[#F6EEDC]/80"
            >
              • {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros.length > 0 || product.cons.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#F6EEDC]/10 pt-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-950/35 border border-emerald-500/20 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              ✓ Puntos fuertes
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F6EEDC]/85">
              {product.pros.map((pro, i) => (
                <li key={i}>+ {pro}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-red-950/30 border border-red-500/20 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-red-400">
              ✕ Aspectos a mejorar
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#F6EEDC]/85">
              {product.cons.map((con, i) => (
                <li key={i}>− {con}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Legal Amazon Creators API timestamp footer (ES Live only) */}
      {isLive && fetchedAtLabel && (
        <p className="mt-4 border-t border-[#F6EEDC]/10 pt-3 text-[11px] text-[#F6EEDC]/55">
          Precio y disponibilidad en Amazon.es consultados el {fetchedAtLabel}. Los precios y la disponibilidad están sujetos a cambios en Amazon.
        </p>
      )}
    </div>
  );
}
