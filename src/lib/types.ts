export type TransactionalSubtype =
  | "single-product"
  | "brand"
  | "product-type"
  | "top-ranking"
  | "vs-comparison";

export type ContentFormat = "transactional" | "peru-spot" | "recipe" | "guide";

export type SeoStatus = "indexed" | "vault";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  bestFor: string;
  category?: string;
  materialSpec?: string;
  originSpec?: string;
  priceRange?: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  analysis: string;
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
}

export interface ArticleSection {
  id?: string;
  heading: string;
  level?: 2 | 3;
  paragraphs?: string[];
  bullets?: string[];
  callout?: {
    label: string;
    text: string;
  };
  table?: ArticleTable;
}

export interface SpotMeta {
  name: string;
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  priceRange: string;
  signatureBurger: string;
  styleTag: string;
}

export interface RecipeMeta {
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: string;
  pattyWeight?: string;
  ingredients: string[];
}

export interface ArticleData {
  id?: number | string;
  slug: string;
  type: "informational" | "transactional";
  transactionalSubtype: TransactionalSubtype | null;
  contentFormat?: ContentFormat;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords?: string[];
  searchIntentSummary?: string;
  amazonBrandsModels?: string[];
  spotMeta?: SpotMeta;
  recipeMeta?: RecipeMeta;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  directAnswer: string;
  comparisonTable?: ArticleTable;
  products?: ArticleProduct[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  relatedSlugs?: string[];
}

export interface ArticleCardDTO {
  slug: string;
  type: "informational" | "transactional";
  transactionalSubtype: TransactionalSubtype | null;
  contentFormat: ContentFormat;
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  wordCount: number;
  requiresImage: boolean;
  image: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageAlt: string | null;
  readTime: string;
  seoStatus: SeoStatus;
  releaseAt: string;
  publishedAt: string;
  updatedAt: string;
}

export const SUBTYPE_LABELS: Record<TransactionalSubtype, string> = {
  "top-ranking": "Ranking & Top",
  "single-product": "Análisis de Modelo",
  "product-type": "Guía por Tipo",
  brand: "Guía de Marca",
  "vs-comparison": "Comparativa VS",
};

export const FORMAT_LABELS: Record<ContentFormat, string> = {
  transactional: "Comparativa Amazon",
  "peru-spot": "Ruta Burger Perú",
  recipe: "Receta de Hamburguesa",
  guide: "Tendencia & Técnica",
};
