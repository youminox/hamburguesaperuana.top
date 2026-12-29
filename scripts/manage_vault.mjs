#!/usr/bin/env node
/**
 * CLI Helper for ISR Vault Management (fuxion.site model)
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

const args = process.argv.slice(2);
const cmd = args[0] || "status";
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

if (cmd === "status") {
  let activeNow = 0;
  let futureVault = 0;
  const byMonth = new Map();

  for (const item of plan) {
    const isPub = item.seoStatus === "indexed" || (item.seoStatus === "vault" && todayIso >= item.releaseAt);
    if (isPub) activeNow++;
    else futureVault++;
    const ym = (item.releaseAt || "unknown").slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }

  console.log("=== VAULT STATUS (HamburguesaPeruana.top) ===");
  console.log(`Today: ${todayIso} | Total: ${plan.length} | Active Now: ${activeNow} | In Vault: ${futureVault}`);
  console.log("Schedule by Month:", Object.fromEntries(Array.from(byMonth.entries()).sort()));
  process.exit(0);
}

if (cmd === "release") {
  const cIdx = args.indexOf("--count");
  const count = cIdx !== -1 ? Number(args[cIdx + 1]) : 5;
  if (!Number.isInteger(count) || count < 1) {
    console.error("Provide a valid positive --count N");
    process.exit(1);
  }

  const locked = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of locked) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  const compact = "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
  fs.writeFileSync(PLAN_PATH, compact, "utf8");
  console.log(`Manually released ${locked.length} vault articles to ${todayIso}. Run rebuild-article-index.mjs next.`);
  process.exit(0);
}

console.log("Usage: node scripts/manage_vault.mjs status | release --count N");
