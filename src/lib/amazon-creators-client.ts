"use client";

import { AMAZON_TAG_ES } from "@/lib/site";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  search_queries?: string[];
  variation_asin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  action: "bundle";
  country: "ES" | "US";
  partner_tag: string;
  live: boolean;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

const itemCache = new Map<string, AmazonLiveItem>();
const searchCache = new Map<string, AmazonLiveItem[]>();
const variationCache = new Map<
  string,
  { dimensions: string[]; variations: AmazonLiveVariation[] }
>();
const inFlightBundles = new Map<string, Promise<AmazonBundleResponse>>();

function normalizeAsin(raw?: string | null): string | null {
  if (!raw) return null;
  const clean = raw.trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : null;
}

function emptyBundle(reason?: string): AmazonBundleResponse {
  return {
    ok: false,
    action: "bundle",
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    live: false,
    reason,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };
}

/**
 * Cliente deduplicado con caché en memoria hacia amazon-products (ES).
 * Soporta asins (hasta 10), hasta 6 search_queries (SearchItems automático sin ASIN manual)
 * y variation_asin (GetVariations para diámetros/tamaños de planchas y prensas smash).
 */
export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => normalizeAsin(a))
        .filter((a): a is string => Boolean(a))
    )
  ).slice(0, 10);

  const cleanQueries = Array.from(
    new Set(
      (req.search_queries || [])
        .map((q) => (q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const cleanVariationAsin = normalizeAsin(req.variation_asin);

  const missingAsins = cleanAsins.filter((a) => !itemCache.has(a));
  const missingQueries = cleanQueries.filter((q) => !searchCache.has(q));
  const needVariation =
    Boolean(cleanVariationAsin) && !variationCache.has(cleanVariationAsin!);

  const buildFromCache = (reason?: string): AmazonBundleResponse => {
    const items: Record<string, AmazonLiveItem> = {};
    for (const a of cleanAsins) {
      const hit = itemCache.get(a);
      if (hit) items[a] = hit;
    }

    const searches: Record<string, AmazonLiveItem[]> = {};
    for (const q of cleanQueries) {
      const hit = searchCache.get(q);
      if (hit) searches[q] = hit;
    }

    const varHit = cleanVariationAsin
      ? variationCache.get(cleanVariationAsin)
      : undefined;
    const dimensions = varHit?.dimensions || [];
    const variations = varHit?.variations || [];

    const hasAnyLive =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((arr) => arr.length > 0) ||
      variations.length > 0;

    return {
      ok: true,
      action: "bundle",
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      live: hasAnyLive,
      reason: hasAnyLive ? undefined : reason,
      items,
      searches,
      dimensions,
      variations,
    };
  };

  if (
    missingAsins.length === 0 &&
    missingQueries.length === 0 &&
    !needVariation
  ) {
    return buildFromCache();
  }

  const flightKey = JSON.stringify({
    a: [...missingAsins].sort(),
    q: [...missingQueries].sort(),
    v: needVariation ? cleanVariationAsin : null,
  });

  let promise = inFlightBundles.get(flightKey);
  if (!promise) {
    promise = (async () => {
      try {
        const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "bundle",
            country: "ES",
            partner_tag: AMAZON_TAG_ES,
            ...(missingAsins.length > 0 ? { asins: missingAsins } : {}),
            ...(missingQueries.length > 0
              ? { search_queries: missingQueries }
              : {}),
            ...(needVariation && cleanVariationAsin
              ? { variation_asin: cleanVariationAsin }
              : {}),
          }),
        });

        if (!res.ok) {
          return emptyBundle(`http_${res.status}`);
        }

        const data = (await res.json()) as Partial<AmazonBundleResponse>;
        const itemsObj =
          data.items && typeof data.items === "object" ? data.items : {};
        for (const [asinKey, itemVal] of Object.entries(itemsObj)) {
          if (itemVal && typeof itemVal === "object" && itemVal.asin) {
            itemCache.set(asinKey.toUpperCase(), itemVal);
          }
        }

        const searchesObj =
          data.searches && typeof data.searches === "object"
            ? data.searches
            : {};
        for (const q of missingQueries) {
          const list = Array.isArray(searchesObj[q]) ? searchesObj[q] : [];
          searchCache.set(q, list);
          for (const it of list) {
            if (it?.asin && !itemCache.has(it.asin.toUpperCase())) {
              itemCache.set(it.asin.toUpperCase(), it);
            }
          }
        }

        if (needVariation && cleanVariationAsin) {
          const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
          const vars = Array.isArray(data.variations) ? data.variations : [];
          variationCache.set(cleanVariationAsin, {
            dimensions: dims,
            variations: vars,
          });
        }

        return {
          ok: Boolean(data.ok),
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          live: Boolean(data.live),
          reason: data.reason,
          items: itemsObj,
          searches: searchesObj,
          dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
          variations: Array.isArray(data.variations) ? data.variations : [],
        };
      } catch {
        return emptyBundle("network_error");
      } finally {
        inFlightBundles.delete(flightKey);
      }
    })();

    inFlightBundles.set(flightKey, promise);
  }

  const netRes = await promise;
  return buildFromCache(netRes.reason);
}

/**
 * Ejecuta múltiples bundles en lotes de hasta 6 search_queries para tablas
 * comparativas extensas, devolviendo un único resultado consolidado.
 */
export async function fetchAmazonBundlesBatchES(req: {
  asins?: string[];
  search_queries?: string[];
}): Promise<{
  live: boolean;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
}> {
  const uniqueAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => normalizeAsin(a))
        .filter((a): a is string => Boolean(a))
    )
  );
  const uniqueQueries = Array.from(
    new Set(
      (req.search_queries || [])
        .map((q) => (q || "").trim())
        .filter(Boolean)
    )
  );

  const chunks: AmazonBundleRequest[] = [];
  if (uniqueQueries.length === 0 && uniqueAsins.length > 0) {
    for (let i = 0; i < uniqueAsins.length; i += 10) {
      chunks.push({ asins: uniqueAsins.slice(i, i + 10) });
    }
  } else {
    for (let i = 0; i < uniqueQueries.length; i += 6) {
      chunks.push({
        asins: i === 0 ? uniqueAsins.slice(0, 10) : [],
        search_queries: uniqueQueries.slice(i, i + 6),
      });
    }
    if (uniqueAsins.length > 10) {
      for (let i = 10; i < uniqueAsins.length; i += 10) {
        chunks.push({ asins: uniqueAsins.slice(i, i + 10) });
      }
    }
  }

  if (chunks.length === 0) {
    return { live: false, items: {}, searches: {} };
  }

  const responses = await Promise.all(chunks.map((c) => fetchAmazonBundleES(c)));
  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let live = false;

  for (const res of responses) {
    if (res.live) live = true;
    Object.assign(items, res.items);
    Object.assign(searches, res.searches);
  }

  return { live, items, searches };
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
