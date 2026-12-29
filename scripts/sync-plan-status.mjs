#!/usr/bin/env node
/**
 * Syncs status="completed" in data/seo-plan.json for every valid article on disk.
 * Keeps compact 1-line-per-object JSON format.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const existing = new Set(
  fs.existsSync(ARTICLES_DIR)
    ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : []
);

let completed = 0;
let pending = 0;
for (const item of plan) {
  if (existing.has(item.slug)) {
    item.status = "completed";
    completed++;
  } else {
    item.status = "pending";
    pending++;
  }
}

const compact = "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
fs.writeFileSync(PLAN_PATH, compact, "utf8");
console.log(`Synced data/seo-plan.json -> completed: ${completed}/${plan.length}, pending: ${pending}`);
