export const SITE_DOMAIN = "hamburguesaperuana.top";
export const SITE_NAME = "HamburguesaPeruana.top";
export const SITE_TAGLINE = "Las Mejores Hamburguesas del Perú, Recetas Smash y Equipo Pro";
export const SITE_URL = "https://hamburguesaperuana.top";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  email: "info@charlielingan.com",
  address: "Lima, Perú",
  officialUrl: "https://charlielingan.com",
} as const;

export interface ClusterConfig {
  id: string;
  name: string;
  shortName: string;
  pillar: "transactional" | "peru-spots" | "recipes" | "trends";
  badge: string;
  description: string;
}

export const CLUSTERS: ClusterConfig[] = [
  {
    id: "prensas-y-kits-smash",
    name: "Prensas Smash Burger, Moldes y Kits",
    shortName: "Prensas y Kits Smash",
    pillar: "transactional",
    badge: "Equipamiento Amazon",
    description:
      "Comparativas y análisis reales de prensas smash de acero inoxidable 304, hierro fundido pesado, moldes 3-en-1 para hamburguesas rellenas y kits completos en Amazon España y USA/Latam.",
  },
  {
    id: "planchas-y-parrillas",
    name: "Planchas Griddle, Hierro Fundido y Parrillas",
    shortName: "Planchas y Parrillas",
    pillar: "transactional",
    badge: "Equipamiento Amazon",
    description:
      "Guías técnicas de planchas reversibles Lodge, sartenes de acero al carbono De Buyer, griddles de gas Blackstone, barbacoas Weber y parrillas eléctricas sin humo Ninja para sellado Maillard.",
  },
  {
    id: "picadoras-de-carne",
    name: "Picadoras y Moledoras de Carne para Blends",
    shortName: "Picadoras de Carne",
    pillar: "transactional",
    badge: "Equipamiento Amazon",
    description:
      "Análisis de picadoras eléctricas Bosch ProPower, Aobosi, Moulinex, accesorios metálicos KitchenAid y moledoras manuales para preparar tu propio blend 80/20 de aguja y pecho en casa.",
  },
  {
    id: "utensilios-y-termometros",
    name: "Espátulas Smash, Campanas y Termómetros",
    shortName: "Espátulas y Termómetros",
    pillar: "transactional",
    badge: "Equipamiento Amazon",
    description:
      "Espátulas rígidas biseladas Mercer y Dexter-Russell, campanas de vapor para fundir queso cheddar, termómetros digitales instantáneos ThermoPro/Inkbird/MEATER y papel encerado.",
  },
  {
    id: "sazonadores-panaderia-y-servicio",
    name: "Sazonadores BBQ, Moldes Brioche y Servicio",
    shortName: "Sazonadores y Panadería",
    pillar: "transactional",
    badge: "Equipamiento Amazon",
    description:
      "Rubs BBQ americanos, humo líquido, moldes perforados para pan brioche y de papa, cortadores de papas fritas de palanca y freidoras de aire para montar tu estación burger profesional.",
  },
  {
    id: "donde-comer-hamburguesas-peru",
    name: "Mejores Hamburgueserías del Perú (Guía y Mapa)",
    shortName: "Dónde Comer en Perú",
    pillar: "peru-spots",
    badge: "Ruta Perú + Mapa",
    description:
      "Reseñas detalladas, direcciones verificadas, precios en soles, hamburguesas insignia y guía para replicar en casa los 55 mejores puntos de hamburguesas artesanales, smash y criollas de Lima y regiones del Perú.",
  },
  {
    id: "recetas-de-hamburguesas",
    name: "Recetas de Hamburguesas Peruanas, Smash y Salsas",
    shortName: "Recetas de Hamburguesas",
    pillar: "recipes",
    badge: "Recetario Maestro",
    description:
      "145 recetas exactas con gramajes y temperaturas: hamburguesas criollas peruanas (Royal, A lo Pobre, Anticuchera, Huachana, Alpaca), smash burgers de culto, blends de carne, opciones veggies, panes brioche, salsas y papas nativas.",
  },
  {
    id: "ciencia-cortes-y-tecnica-burger",
    name: "Ciencia de la Carne, Cortes Peruanos y Técnica",
    shortName: "Ciencia y Técnica",
    pillar: "trends",
    badge: "Google Trends",
    description:
      "Guías técnicas basadas en tendencias reales: cortes de res en Perú y equivalencias, proporción de grasa 80/20, reacción de Maillard, control de humo en departamento, inocuidad alimentaria y nutrición.",
  },
  {
    id: "negocio-y-tendencias-burger",
    name: "Negocio Burger, Dark Kitchens y Tendencias",
    shortName: "Negocio y Tendencias",
    pillar: "trends",
    badge: "Google Trends",
    description:
      "Cómo emprender una dark kitchen o hamburguesería en Perú: presupuestos reales, food cost y comisiones de delivery, packaging ventilado, permisos DIGESA, historia sanguchera y tendencias mundiales.",
  },
];

export function getClusterById(id: string): ClusterConfig | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
