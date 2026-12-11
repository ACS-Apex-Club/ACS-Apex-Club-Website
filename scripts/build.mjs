// =====================================================================
//  ACS APEX CLUB — BUILD
//  Runs on GitHub Actions before every deploy (and locally: npm run build).
//  1. Copies the website files into _site/
//  2. Bundles everything in content/ into _site/data/content.json
//  3. Shrinks uploaded photos in media/ so pages load fast
//  A broken content file is skipped with a warning instead of taking
//  the whole site down.
// =====================================================================
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "_site");
const SKIP = new Set(["_site", "node_modules", "content", "scripts", "media", ".git", ".github",
  "package.json", "package-lock.json", ".pages.yml", ".gitignore", "README.md",
  "CLAUDE.md", "docs", ".claude"]);
const COLLECTIONS = ["announcements", "events", "workouts", "recipes", "international",
  "cafeteria", "gallery", "team", "guides"];
const IMG = /\.(jpe?g|png|webp)$/i;
const MAX_W = 1600;
const warnings = [];

async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

async function copyDir(src, dst) {
  await fs.mkdir(dst, { recursive: true });
  for (const e of await fs.readdir(src, { withFileTypes: true })) {
    if (src === ROOT && SKIP.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) await copyDir(s, d); else await fs.copyFile(s, d);
  }
}

async function readJSON(file) {
  try { return JSON.parse(await fs.readFile(file, "utf8")); }
  catch (err) { warnings.push(`Skipped ${path.relative(ROOT, file)}: ${err.message}`); return null; }
}

async function readCollection(name) {
  const dir = path.join(ROOT, "content", name);
  if (!(await exists(dir))) return [];
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).sort();
  const items = [];
  for (const f of files) {
    const data = await readJSON(path.join(dir, f));
    if (data && typeof data === "object") items.push({ id: f.replace(/\.json$/, ""), ...data });
  }
  return items;
}

async function processMedia() {
  const src = path.join(ROOT, "media"), dst = path.join(OUT, "media");
  if (!(await exists(src))) return 0;
  let sharp = null;
  try { sharp = (await import("sharp")).default; } catch { warnings.push("sharp not installed: photos copied without resizing"); }
  let n = 0;
  async function walk(s, d) {
    await fs.mkdir(d, { recursive: true });
    for (const e of await fs.readdir(s, { withFileTypes: true })) {
      if (e.name.startsWith(".")) continue;
      const sp = path.join(s, e.name), dp = path.join(d, e.name);
      if (e.isDirectory()) { await walk(sp, dp); continue; }
      if (sharp && IMG.test(e.name)) {
        try {
          await sharp(sp).rotate().resize({ width: MAX_W, withoutEnlargement: true })
            .jpeg({ quality: 80, mozjpeg: true, force: false })
            .png({ compressionLevel: 9, force: false })
            .webp({ quality: 80, force: false })
            .toFile(dp);
          n++; continue;
        } catch (err) { warnings.push(`Couldn't resize ${e.name} (${err.message}); copied as-is`); }
      }
      await fs.copyFile(sp, dp); n++;
    }
  }
  await walk(src, dst);
  return n;
}

await fs.rm(OUT, { recursive: true, force: true });
await copyDir(ROOT, OUT);

const bundle = { builtAt: new Date().toISOString(), settings: (await readJSON(path.join(ROOT, "content", "settings.json"))) || {} };
for (const c of COLLECTIONS) bundle[c] = await readCollection(c);
await fs.mkdir(path.join(OUT, "data"), { recursive: true });
await fs.writeFile(path.join(OUT, "data", "content.json"), JSON.stringify(bundle));

const photos = await processMedia();

// 404 page: point its <base> at wherever the site lives
// (e.g. /ACS-Apex-Club-Website/ on GitHub Pages, or / with a custom domain)
const base = (process.env.BASE_PATH || "").replace(/\/+$/, "") + "/";
const notFound = path.join(OUT, "404.html");
if (await exists(notFound)) {
  const html = await fs.readFile(notFound, "utf8");
  await fs.writeFile(notFound, html.replace('<base href="/">', `<base href="${base}">`));
}

// Warn about photos that are referenced but missing
const refs = JSON.stringify(bundle).match(/"\/media\/[^"]+"/g) || [];
for (const r of new Set(refs)) {
  const p = path.join(ROOT, r.slice(2, -1));
  if (!(await exists(p))) warnings.push(`Missing photo: ${r.slice(1, -1)}`);
}

console.log(`Built _site: ${COLLECTIONS.map((c) => `${bundle[c].length} ${c}`).join(", ")}; ${photos} media files.`);
for (const w of warnings) console.warn("WARNING: " + w);
