import { AMAZON_TAG_ES, AMAZON_TAG_US } from "@/lib/site";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonLinkInput {
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
}

/**
 * Generates direct Amazon Affiliate links (zero intermediate redirects):
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA / Peru / Latam (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  input: AmazonLinkInput,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (input.asinES && /^[A-Z0-9]{10}$/i.test(input.asinES)) {
      return `https://www.amazon.es/dp/${input.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(input.queryES)}&tag=${AMAZON_TAG_ES}`;
  }

  if (input.asinUS && /^[A-Z0-9]{10}$/i.test(input.asinUS)) {
    return `https://www.amazon.com/dp/${input.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(input.queryUS)}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects store region based on browser timezone and locale.
 * Default SSR fallback: US (amazon.com) because Peru & Latam are core traffic,
 * while Spanish/European visitors automatically switch to amazon.es on mount.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();

    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export function getStoreLabel(region: AmazonStoreRegion): string {
  return region === "ES" ? "Amazon.es (España)" : "Amazon.com (Perú / USA / Latam)";
}
