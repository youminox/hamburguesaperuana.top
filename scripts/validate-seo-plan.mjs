#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Audit for data/seo-plan.json (400 articles).
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const EXPECTED_TOTAL = 400;
const EXPECTED_TX = 120;
const EXPECTED_INFO = 280; // 200 recipes+Peru spots + 80 Google Trends
const EXPECTED_IMAGES = 20;
const EXPECTED_INDEXED = 80; // 20%
const EXPECTED_VAULT = 320; // 80%
const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);

const errors = [];
const slugs = new Set();
const keywords = new Set();
const titles = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

if (plan.length !== EXPECTED_TOTAL) {
  errors.push(`Total items=${plan.length}, expected ${EXPECTED_TOTAL}`);
}

let txCount = 0;
let infoCount = 0;
let spotCount = 0;
let recipeCount = 0;
let guideCount = 0;
let imgCount = 0;
let indexedCount = 0;
let vaultCount = 0;
const indexedByCluster = new Map();
const byDate = new Map();
const subtypes = new Map();

for (const item of plan) {
  if (!item.slug || !/^[a-z0-9-]+$/.test(item.slug)) {
    errors.push(`Invalid slug: ${item.slug}`);
  }
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = (item.primaryKeyword || "").trim().toLowerCase();
  if (!kw) errors.push(`Missing primaryKeyword on ${item.slug}`);
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword "${kw}" on ${item.slug}`);
  keywords.add(kw);

  const tt = (item.title || "").trim().toLowerCase();
  if (!tt) errors.push(`Missing title on ${item.slug}`);
  if (titles.has(tt)) errors.push(`Duplicate title "${tt}" on ${item.slug}`);
  titles.add(tt);

  if (item.type === "transactional") {
    txCount++;
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid transactionalSubtype on ${item.slug}: ${item.transactionalSubtype}`);
    }
    subtypes.set(item.transactionalSubtype, (subtypes.get(item.transactionalSubtype) || 0) + 1);
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 1) {
      errors.push(`Missing amazonBrandsModels on transactional ${item.slug}`);
    }
    if (item.minWords !== 1100) errors.push(`minWords on ${item.slug} should be 1100`);
  } else if (item.type === "informational") {
    infoCount++;
    if (item.transactionalSubtype !== null) {
      errors.push(`Informational ${item.slug} must have transactionalSubtype: null`);
    }
    if (item.requiresImage) errors.push(`Informational ${item.slug} MUST NOT require image`);
    if (item.contentFormat === "peru-spot") spotCount++;
    else if (item.contentFormat === "recipe") recipeCount++;
    else guideCount++;
    if (item.minWords !== 850) errors.push(`minWords on ${item.slug} should be 850`);
  } else {
    errors.push(`Invalid type on ${item.slug}: ${item.type}`);
  }

  if (item.requiresImage) {
    imgCount++;
    if (item.seoStatus !== "indexed") {
      errors.push(`Image item ${item.slug} MUST be seoStatus="indexed"`);
    }
    if (!item.uniqueVisualBrief) {
      errors.push(`Image item ${item.slug} missing uniqueVisualBrief`);
    }
  }

  if (item.seoStatus === "indexed") {
    indexedCount++;
    indexedByCluster.set(item.cluster, (indexedByCluster.get(item.cluster) || 0) + 1);
  } else if (item.seoStatus === "vault") {
    vaultCount++;
    byDate.set(item.releaseAt, (byDate.get(item.releaseAt) || 0) + 1);
  } else {
    errors.push(`Invalid seoStatus on ${item.slug}: ${item.seoStatus}`);
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`${item.slug} references unknown relatedClusterSlug "${rel}"`);
    } else if (target.releaseAt > item.releaseAt) {
      errors.push(
        `${item.slug} (${item.releaseAt}) links to future vault ${rel} (${target.releaseAt})`
      );
    }
  }
}

if (txCount !== EXPECTED_TX) errors.push(`TX=${txCount}, expected ${EXPECTED_TX}`);
if (infoCount !== EXPECTED_INFO) errors.push(`INFO=${infoCount}, expected ${EXPECTED_INFO}`);
if (spotCount !== 55) errors.push(`peru-spot=${spotCount}, expected 55`);
if (recipeCount !== 145) errors.push(`recipe=${recipeCount}, expected 145`);
if (guideCount !== 80) errors.push(`guide=${guideCount}, expected 80`);
if (imgCount !== EXPECTED_IMAGES) errors.push(`requiresImage=${imgCount}, expected ${EXPECTED_IMAGES}`);
if (indexedCount !== EXPECTED_INDEXED) errors.push(`indexed=${indexedCount}, expected ${EXPECTED_INDEXED}`);
if (vaultCount !== EXPECTED_VAULT) errors.push(`vault=${vaultCount}, expected ${EXPECTED_VAULT}`);

for (const [cluster, cnt] of indexedByCluster.entries()) {
  if (cnt < 3) errors.push(`Cluster ${cluster} has only ${cnt} Day-1 indexed articles (< 3)`);
}
if (indexedByCluster.size !== 9) {
  errors.push(`Expected 9 clusters active on Day 1, got ${indexedByCluster.size}`);
}

const maxPerDay = Math.max(0, ...Array.from(byDate.values()));
if (maxPerDay > 4) errors.push(`Vault drip spike detected: ${maxPerDay} articles on a single day`);

console.log("=== SEO PLAN AUDIT (HamburguesaPeruana.top) ===");
console.log(
  `Total: ${plan.length} | TX: ${txCount} | Spots: ${spotCount} | Recipes: ${recipeCount} | Trends: ${guideCount}`
);
console.log(
  `Images: ${imgCount}/${EXPECTED_IMAGES} | Day-1 Indexed: ${indexedCount} | Vault: ${vaultCount} | Max/day drip: ${maxPerDay}`
);
console.log("TX Subtypes:", Object.fromEntries(subtypes));
console.log("Day-1 by cluster:", Object.fromEntries(indexedByCluster));

if (errors.length > 0) {
  console.error(`\nAUDIT FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
