#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for HamburguesaPeruana.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `hamburguesaperuana-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/hamburguesaperuana-images";
const TOKEN = process.env.HP_IMG_TOKEN || "hp-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm three-quarter editorial burger kitchen counter framing with shallow depth of field",
  "50mm eye-level natural grill station perspective highlighting authentic steel and cast-iron textures",
  "85mm tight macro detail shot focusing on seared Maillard crust, forged stainless steel, and brushed wood handle",
  "45-degree elevated culinary prep workbench view showing burger equipment cleanly",
  "60-degree overhead flat-lay on dark walnut butcher block with balanced negative space",
  "low-angle outdoor terrace grill framing accentuating glowing embers and rising savory steam",
  "clean side-profile studio-natural composition showcasing ergonomic tool geometry and heavy build",
  "wide horizontal sunlit home kitchen island scene with artisanal Peruvian burger mise en place",
  "intimate close-up diagonal perspective across matte basalt slate and warm linen napkin",
  "crisp three-quarter front-right angle emphasizing seasoned cast iron, copper accents, and melted cheddar",
];

const LIGHTINGS = [
  "soft north-facing morning window light casting gentle shadows across seasoned iron",
  "warm golden-hour patio sunlight skimming brushed stainless steel and caramelized meat crust",
  "bright overcast culinary studio daylight for faithful natural metallic color rendition",
  "warm intimate gastropub amber side light balanced with crisp natural window fill",
  "high-key airy modern kitchen daylight illuminating pale oak and butcher block",
  "diffused mid-afternoon side light highlighting cast-iron pebble texture and steam wisps",
  "crisp outdoor twilight grill glow paired with soft cool ambient sky fill",
];

const SETTINGS = [
  "dark walnut butcher block countertop in an artisanal Lima home kitchen",
  "matte black basalt stone outdoor grill counter with subtle brick bokeh",
  "brushed stainless steel chef prep table with neatly organized culinary tools",
  "sunlit oak terrace barbecue station overlooking warm neutral plaster wall",
  "rustic dark slate kitchen island with ceramic salt ramekin blurred in background",
  "warm terracotta and wood Peruvian patio parrillero counter",
  "modern minimalist concrete kitchen countertop with cast-iron cookware",
  "clean quartz home kitchen counter next to a gas stove burner",
  "weathered cedar outdoor grilling shelf beside glowing charcoal grill",
  "charred wood culinary board resting on a bright neutral stone workbench",
];

const PALETTES = [
  "deep charcoal cast iron, warm golden cheddar, rich mahogany Maillard sear, pale oak",
  "brushed stainless 304 silver, dark espresso wood, warm amber brass accent, slate gray",
  "matte obsidian steel, vibrant yellow Peruvian aji crema accent, toasted brioche gold",
  "warm walnut brown, smoky ember copper, crisp off-white ceramic, fresh herb green",
  "heavy gunmetal iron, crimson rocoto highlight, toasted sesame cream, deep charcoal",
  "satin steel metallic, warm honey wood handle, dark basalt stone, golden butter sheen",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 78;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 36) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 50, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, strictly zero text, zero letters, zero brand logos, zero watermarks.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hp-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt, size: "landscape" }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const stats = await compressUnderLimit(rawBuf, outPath);
  if (stats.bytes >= MAX_BYTES) {
    throw new Error(`Image ${item.slug}.webp exceeded 100 KB (${stats.bytes} bytes)`);
  }

  const nextUsed = usedList.filter((u) => u.slug !== item.slug);
  nextUsed.push({
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    angle,
    lighting,
    setting,
    palette,
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    quality: stats.quality,
    model: "gpt-image-2.5-flare",
    createdAt: new Date().toISOString(),
  });
  saveUsedPrompts(nextUsed);
  console.log(
    `[OK] ${item.slug}.webp -> ${(stats.bytes / 1024).toFixed(1)} KB (${stats.width}x${stats.height}, q=${stats.quality})`
  );
  return nextUsed;
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const required = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (required.length > MAX_TOTAL_IMAGES) {
    throw new Error(`seo-plan.json has ${required.length} requiresImage=true (> ${MAX_TOTAL_IMAGES})`);
  }

  let usedList = loadUsedPrompts();

  if (args.includes("--all-required")) {
    for (let i = 0; i < required.length; i++) {
      const updated = await generateOne(required[i], i, usedList);
      if (updated) usedList = updated;
    }
    console.log(`DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB).`);
    return;
  }

  const slugIdx = args.indexOf("--slug");
  if (slugIdx !== -1 && args[slugIdx + 1]) {
    const slug = args[slugIdx + 1];
    const idx = required.findIndex((p) => p.slug === slug);
    if (idx === -1) {
      throw new Error(`Slug "${slug}" is not among the ${MAX_TOTAL_IMAGES} requiresImage=true items.`);
    }
    await generateOne(required[idx], idx, usedList);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message);
  process.exit(1);
});
