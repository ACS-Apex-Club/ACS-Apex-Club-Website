// =====================================================================
//  ACS APEX CLUB — CONTENT CHECK
//  Run: npm run check
//  Reads the editor's form definitions in .pages.yml and checks every
//  file in content/ against them, so a file written by hand (or by
//  Claude) looks exactly like one the Pages CMS editor would save.
//  ERRORS stop a publish. WARNINGS are worth a look but don't.
//  This script is never deployed and never changes a file.
// =====================================================================
import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

const ROOT = process.cwd();
const errors = [];
const warnings = [];
const PAGES = new Set(["index.html", "athletes.html", "recipes.html", "international.html", "cafeteria.html", "learn.html", "about.html"]);
const MAX_MEDIA = 8 * 1024 * 1024;

const rel = (p) => path.relative(ROOT, p);
async function exists(p) { try { await fs.access(p); return true; } catch { return false; } }

// Same rule Pages CMS uses for {primary} in filenames: lowercase, anything
// that isn't a-z or 0-9 becomes a dash, no double or edge dashes.
export function slugify(s) {
  return String(s).toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function typeName(v) { return Array.isArray(v) ? "list" : v === null ? "null" : typeof v; }

async function checkImage(where, v) {
  if (v === "" || v == null) return;
  if (typeof v !== "string") { errors.push(`${where}: photo must be text (a path like /media/name.jpg)`); return; }
  if (/^https?:\/\//i.test(v)) { warnings.push(`${where}: photo is an outside link (${v}); uploads in /media/ are safer`); return; }
  if (!v.startsWith("/media/")) { errors.push(`${where}: photo path must start with /media/ (got "${v}")`); return; }
  const p = path.join(ROOT, v);
  if (!(await exists(p))) errors.push(`${where}: photo ${v} is not in the media/ folder`);
}

function checkLink(where, v) {
  if (!v) return;
  if (/^https?:\/\//i.test(v) || /^mailto:/i.test(v)) return;
  const page = v.split("#")[0];
  if (page && !PAGES.has(page)) errors.push(`${where}: link "${v}" is not a full https:// link or one of the site's pages (${[...PAGES].join(", ")})`);
}

async function checkField(where, field, v) {
  const label = `${where} → ${field.name}`;
  if (v === undefined) {
    if (field.required) errors.push(`${label}: required, but missing`);
    return;
  }
  if (field.list) {
    if (!Array.isArray(v)) { errors.push(`${label}: must be a list (got ${typeName(v)})`); return; }
    for (let i = 0; i < v.length; i++) await checkValue(`${label}[${i + 1}]`, { ...field, list: false }, v[i]);
    return;
  }
  await checkValue(label, field, v);
}

async function checkValue(label, field, v) {
  const t = field.type;
  if (field.required && (v === "" || v == null)) errors.push(`${label}: required, but empty`);
  if (t === "string" || t === "text") {
    if (typeof v !== "string") errors.push(`${label}: must be text (got ${typeName(v)})`);
    else if (/link|url/i.test(field.name)) checkLink(label, v);
  } else if (t === "number") {
    if (v !== "" && v != null && (typeof v !== "number" || !Number.isFinite(v))) errors.push(`${label}: must be a number without quotes (got ${JSON.stringify(v)})`);
  } else if (t === "boolean") {
    if (typeof v !== "boolean") errors.push(`${label}: must be true or false without quotes (got ${JSON.stringify(v)})`);
  } else if (t === "date") {
    if (v === "" || v == null) return;
    const withTime = field.options && field.options.time;
    const re = withTime ? /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/;
    if (typeof v !== "string" || !re.test(v) || isNaN(new Date(v.length === 10 ? v + "T12:00" : v))) {
      errors.push(`${label}: date must look like ${withTime ? "2027-05-20T15:30 (Amman time)" : "2027-05-20"} (got ${JSON.stringify(v)})`);
    }
  } else if (t === "image") {
    await checkImage(label, v);
  } else if (t === "select") {
    const opts = field.options || {};
    const values = (opts.values || []).map((x) => (typeof x === "object" ? x.value : x));
    const vals = opts.multiple ? (Array.isArray(v) ? v : null) : [v];
    if (!vals) { errors.push(`${label}: must be a list of choices`); return; }
    for (const x of vals) {
      if (x === "" || x == null) continue;
      if (!values.includes(x)) errors.push(`${label}: "${x}" is not one of the editor's choices: ${values.join(", ")}`);
    }
  } else if (t === "object") {
    if (typeName(v) !== "object") { errors.push(`${label}: must be a group of fields (got ${typeName(v)})`); return; }
    await checkEntry(label, field.fields || [], v);
  }
}

async function checkEntry(where, fields, data) {
  const known = new Set(fields.map((f) => f.name));
  for (const k of Object.keys(data)) {
    if (!known.has(k)) warnings.push(`${where}: "${k}" isn't a field in the editor (.pages.yml), so the editor can't show or change it`);
  }
  for (const f of fields) await checkField(where, f, data[f.name]);
}

async function readJSON(file) {
  const raw = await fs.readFile(file, "utf8");
  try { return JSON.parse(raw); }
  catch (err) { errors.push(`${rel(file)}: not valid JSON (${err.message}). The site would skip this file.`); return null; }
}

function expectedName(pattern, data) {
  const primary = slugify(data.__primary || "");
  if (pattern.includes("{year}")) {
    const date = String(data.date || "");
    const [y, m, d] = date.split("-");
    if (!y || !m || !d) return null;
    return pattern.replace("{year}", y).replace("{month}", m).replace("{day}", d).replace("{primary}", primary);
  }
  return pattern.replace("{primary}", primary);
}

const config = YAML.parse(await fs.readFile(path.join(ROOT, ".pages.yml"), "utf8"));
let files = 0;

for (const c of config.content || []) {
  if (c.type === "file") {
    const file = path.join(ROOT, c.path);
    if (!(await exists(file))) { errors.push(`${c.path}: missing`); continue; }
    const data = await readJSON(file); files++;
    if (data) await checkEntry(c.path, c.fields || [], data);
    continue;
  }
  const dir = path.join(ROOT, c.path);
  if (!(await exists(dir))) continue;
  const names = (await fs.readdir(dir)).filter((f) => f.endsWith(".json")).sort();
  const featured = [];
  const entries = [];
  const orders = new Map();
  const primaryField = (c.view && c.view.primary) || "title";
  for (const name of names) {
    const file = path.join(dir, name);
    const data = await readJSON(file); files++;
    if (!data) continue;
    const where = rel(file);
    if (typeName(data) !== "object") { errors.push(`${where}: must be one { ... } entry`); continue; }
    entries.push({ where, data });
    await checkEntry(where, c.fields || [], data);
    if (data.featured === true) featured.push(name);
    if (typeof data.order === "number") {
      if (orders.has(data.order)) warnings.push(`${where}: same order number (${data.order}) as ${orders.get(data.order)}`);
      else orders.set(data.order, name);
    }
    if (c.filename && data[primaryField]) {
      const want = expectedName(c.filename, { ...data, __primary: data[primaryField] });
      if (want && want !== name) warnings.push(`${where}: a new file for this entry would be named ${want}. Fine for an existing entry (renaming breaks links), but a NEW file should use that name.`);
    }
  }
  if (featured.length > 1) errors.push(`${c.path}: ${featured.length} entries are ticked as featured (${featured.join(", ")}). Only ONE may be.`);

  // Events: sanity checks that catch the common tournament-day mistakes
  if (c.name === "events") {
    for (const { where, data } of entries) {
      if (data.start && data.end && data.end < data.start) errors.push(`${where}: end is before start`);
      if (data.status === "auto" && !data.start) warnings.push(`${where}: status is Auto but there's no start time, so it will always show as Upcoming`);
      if (data.status === "live") warnings.push(`${where}: status is LIVE now. A LIVE banner shows on every page until it's changed to Finished (or Auto).`);
    }
  }
}

// Media: size limit and hidden camera data (GPS) that must not go public
const mediaDir = path.join(ROOT, "media");
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { /* checked below */ }
async function walkMedia(dir) {
  let entries = [];
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { await walkMedia(p); continue; }
    const st = await fs.stat(p);
    if (st.size > MAX_MEDIA) errors.push(`${rel(p)}: ${(st.size / 1048576).toFixed(1)} MB is over the 8 MB limit. Run npm run clean-photos.`);
    if (/[^a-z0-9._-]/.test(e.name)) warnings.push(`${rel(p)}: file name has capitals, spaces or symbols; use lowercase-with-dashes.jpg`);
    if (sharp && /\.(jpe?g|png|webp)$/i.test(e.name)) {
      try {
        const m = await sharp(p).metadata();
        if (m.exif || m.xmp || m.iptc) errors.push(`${rel(p)}: still has hidden camera data (maybe GPS location). Run npm run clean-photos before committing.`);
      } catch (err) { warnings.push(`${rel(p)}: couldn't read the photo (${err.message})`); }
    }
  }
}
await walkMedia(mediaDir);
if (!sharp) warnings.push("sharp isn't installed (run npm ci), so photos weren't checked for hidden GPS data");

console.log(`Checked ${files} content files against .pages.yml.`);
for (const w of warnings) console.log("WARNING: " + w);
for (const e of errors) console.log("ERROR: " + e);
if (errors.length) { console.log(`\n${errors.length} error(s). Fix these before publishing.`); process.exit(1); }
console.log(errors.length || warnings.length ? "No errors." : "All good.");
