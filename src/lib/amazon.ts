import { AMAZON_TAG_ES, AMAZON_TAG_US } from "@/lib/site";
import type { ArticleProduct } from "@/lib/types";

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

/**
 * Catálogo curado de equipamiento estrella para smash burgers y blends 80/20.
 * En ES consulta Amazon Creators API en vivo vía SearchItems / GetVariations sin ASIN manual;
 * en US / Latam enlaza directamente a Amazon.com sin precios inventados.
 */
export const FEATURED_AMAZON_CATALOG: ArticleProduct[] = [
  {
    name: "Prensa Smash Burger de Hierro Fundido Cuisinart",
    badge: "Top Prensa Smash",
    bestFor: "Aplastar bolas de 85 g en 10 segundos y lograr bordes encaje (lacy edges) crujientes",
    category: "Prensas Smash",
    keySpecs: [
      "Hierro fundido pesado para presión uniforme sin flexión",
      "Base plana lisa ideal para contacto total Maillard",
      "Diámetro estándar de 14–16 cm apto para plancha o sartén",
    ],
    pros: [
      "Peso real que reduce el esfuerzo al aplastar la carne fría",
      "Retiene calor y acelera el sellado superior",
    ],
    cons: [
      "Requiere secado inmediato tras lavar para cuidar el curado",
    ],
    analysis:
      "Referencia clásica en hierro fundido para conseguir costra Maillard uniforme sobre plancha bien caliente sin levantar la carne al despegar.",
    queryES: "Cuisinart prensa smash burger hierro fundido",
    queryUS: "Cuisinart CSBP-100 cast iron smashed burger press",
  },
  {
    name: "Lodge Plancha Reversible de Hierro Fundido (LDP3)",
    badge: "Mejor Plancha Maillard",
    bestFor: "Sellar 3 a 4 smash burgers simultáneas a 220 °C sobre dos hornillas o parrilla",
    category: "Planchas Hierro Fundido",
    keySpecs: [
      "Doble cara: superficie lisa para smash y acanalada para parrilla",
      "Precurada con aceite vegetal 100% lista para usar",
      "Alta inercia térmica que evita pérdida de temperatura",
    ],
    pros: [
      "Mantiene el calor constante incluso con carne fría de refrigerador",
      "Dura décadas y sirve tanto en cocina interior como en barbacoa",
    ],
    cons: [
      "Peso elevado (más de 4 kg) al manipularla o lavarla",
    ],
    analysis:
      "La cara completamente lisa de la plancha Lodge concentra la masa térmica necesaria para caramelizar la grasa del blend 80/20 en menos de dos minutos.",
    queryES: "Lodge plancha hierro fundido reversible",
    queryUS: "Lodge LDP3 cast iron reversible griddle",
  },
  {
    name: "Lodge Sartén de Hierro Fundido Precurada (26–30 cm)",
    badge: "Favorita Cocina Interior",
    bestFor: "Hacer smash burgers en departamento con inducción, gas o vitrocerámica",
    category: "Sartenes Hierro Fundido",
    keySpecs: [
      "Compatible con inducción, gas, horno y parrilla",
      "Disponible en varios diámetros (20, 26 y 30 cm)",
      "Fondo plano grueso para sellado profesional sin teflón",
    ],
    pros: [
      "Controla mejor las salpicaduras que una plancha abierta",
      "Versátil para tostar pan brioche con mantequilla y dorar tocino",
    ],
    cons: [
      "El mango se calienta: conviene usar funda de silicona",
    ],
    analysis:
      "La alternativa más práctica en cocinas domésticas peruanas y españolas cuando necesitas sellar a alta temperatura sin dañar recubrimientos antiadherentes.",
    queryES: "Lodge sarten hierro fundido",
    queryUS: "Lodge L10SK3 12 inch cast iron skillet",
  },
  {
    name: "Bosch ProPower MFW67440 Picadora de Carne (2000 W)",
    badge: "Mejor Picadora Blend 80/20",
    bestFor: "Moler tu propio blend 80/20 de asado de aguja y pecho fresco en casa",
    category: "Picadoras de Carne",
    keySpecs: [
      "700 W nominales / 2000 W de bloqueo y caudal de 3,5 kg/min",
      "Incluye 3 discos perforados (3 mm, 4,8 mm y 8 mm)",
      "Función marcha atrás (reverse) y cabezal metálico n.º 8",
    ],
    pros: [
      "El disco de 4,8 mm deja hebras sueltas y jugosas para smash",
      "No calienta ni empasta la grasa fría en tandas de 2 a 4 kg",
    ],
    cons: [
      "Cabezal y sinfín metálicos deben lavarse siempre a mano",
    ],
    analysis:
      "El equilibrio más sólido en Amazon para controlar el porcentaje real de grasa y asegurar carne recién molida libre de mezclas industriales.",
    queryES: "Bosch MFW67440 picadora carne ProPower",
    queryUS: "Bosch MFW67440 ProPower meat grinder",
  },
  {
    name: "ThermoPro TP19H Termómetro Digital Instantáneo",
    badge: "Control 71 °C Seguro",
    bestFor: "Verificar 71 °C internos en burgers gruesas y punto exacto en 2–3 segundos",
    category: "Termómetros",
    keySpecs: [
      "Lectura ultrarrápida en 2–3 segundos con pantalla retroiluminada",
      "Resistente al agua IP65 con sonda plegable de acero inoxidable",
      "Imán trasero y pantalla autorrotativa para diestros y zurdos",
    ],
    pros: [
      "Evita sobrecocer burgers gruesas de 180–200 g manteniendo jugosidad",
      "Calibrable y fácil de limpiar bajo el grifo",
    ],
    cons: [
      "No está diseñado para quedarse dentro del horno cerrado",
    ],
    analysis:
      "Herramienta clave para cumplir la temperatura segura de carne molida (71 °C) sin perder el jugo interno al adivinar tiempos a ojo.",
    queryES: "ThermoPro TP19H termometro carne digital",
    queryUS: "ThermoPro TP19H waterproof digital meat thermometer",
  },
  {
    name: "Prensa Smash Burger Acero Inoxidable 304 (14 cm)",
    badge: "Acero Inox sin Óxido",
    bestFor: "Aplastar smash burgers con limpieza rápida apta para lavavajillas",
    category: "Prensas Smash",
    keySpecs: [
      "Acero inoxidable 304 de grado alimentario sin necesidad de curado",
      "Base lisa pulida que despega limpio sobre carne fría",
      "Mango soldado ergonómico para aplicar presión vertical",
    ],
    pros: [
      "Cero riesgo de óxido y limpieza en segundos",
      "Excelente deslizamiento con papel encerado o directo sobre la bola",
    ],
    cons: [
      "Menor inercia térmica que el hierro fundido macizo",
    ],
    analysis:
      "Ideal si buscas máxima higiene y comodidad diaria manteniendo una base completamente rígida para smash burgers crujientes.",
    queryES: "prensa smash burger acero inoxidable 304",
    queryUS: "Anmarko stainless steel smash burger press",
  },
];
