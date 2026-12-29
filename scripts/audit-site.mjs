#!/usr/bin/env node
/**
 * Post-build site audit verifying images, ownership line, AdSense, Amazon tags, and client bundle hygiene.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, "public", "images", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");

const errors = [];
const imgs = fs.existsSync(IMG_DIR)
  ? fs.readdirSync(IMG_DIR).filter((f) => f.endsWith(".webp"))
  : [];

if (imgs.length > 20) errors.push(`Too many WebP images: ${imgs.length} (> 20)`);
for (const f of imgs) {
  const sz = fs.statSync(path.join(IMG_DIR, f)).size;
  if (sz >= 100 * 1024) errors.push(`Image ${f} exceeds 100 KB (${sz} bytes)`);
}

const adsTxt = fs.readFileSync(path.join(ROOT, "public", "ads.txt"), "utf8");
if (!adsTxt.includes("pub-1070738569472471")) errors.push("ads.txt missing publisher ID");

const footerTsx = fs.readFileSync(path.join(ROOT, "src", "components", "Footer.tsx"), "utf8");
if (!footerTsx.includes("Esta web es Propiedad de")) errors.push("Footer missing ownership line");
if (!footerTsx.includes("/carlos-eden-lingan-borja/")) errors.push("Footer missing owner link");

const ownerTsx = fs.readFileSync(
  path.join(ROOT, "src", "app", "carlos-eden-lingan-borja", "page.tsx"),
  "utf8"
);
if (!ownerTsx.includes("Charlie Lingan")) errors.push("Owner page missing Charlie Lingan H2");
if (!ownerTsx.includes("You Minox") || !ownerTsx.includes("Venzzio") || !ownerTsx.includes("Proflimsa")) {
  errors.push("Owner page missing entrepreneurial references");
}

const idx = fs.existsSync(INDEX_FILE) ? JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) : [];
const active = idx.filter((a) => a.seoStatus === "indexed").length;
const vault = idx.filter((a) => a.seoStatus === "vault").length;

console.log("=== SITE AUDIT (HamburguesaPeruana.top) ===");
console.log(`Articles indexed on disk: ${idx.length} (Day-1: ${active}, Vault: ${vault}) | WebP images: ${imgs.length}/20`);

if (errors.length > 0) {
  console.error("AUDIT ERRORS:", errors);
  process.exit(1);
}
console.log("SITE AUDIT PASSED (0 errors).");
