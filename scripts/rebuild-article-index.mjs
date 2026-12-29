#!/usr/bin/env node
/**
 * Builds lightweight data/article-index.json from src/content/articles/*.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const OUT_FILE = path.join(ROOT, "data", "article-index.json");

if (!fs.existsSync(ARTICLES_DIR)) {
  fs.writeFileSync(OUT_FILE, "[]\n", "utf8");
  console.log("No articles dir yet; wrote empty index.");
  process.exit(0);
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
const index = [];

for (const f of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.transactionalSubtype ?? null,
    contentFormat: art.contentFormat || (art.type === "transactional" ? "transactional" : "guide"),
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: art.wordCount || 0,
    requiresImage: Boolean(art.requiresImage),
    image: art.image || null,
    imageWidth: art.imageWidth || null,
    imageHeight: art.imageHeight || null,
    imageAlt: art.imageAlt || null,
    readTime: art.readTime || "6 min de lectura",
    seoStatus: art.seoStatus || "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

fs.writeFileSync(OUT_FILE, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
