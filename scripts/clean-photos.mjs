// =====================================================================
//  CLEAN PHOTOS — runs on GitHub Actions whenever photos are uploaded.
//  Removes hidden camera data (including GPS location) and shrinks
//  very large photos, then saves them back to the repository.
// =====================================================================
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "media");
const IMG = /\.(jpe?g|png|webp)$/i;
const MAX = 2000;
let cleaned = 0;

async function walk(dir) {
  let entries = [];
  try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { await walk(p); continue; }
    if (!IMG.test(e.name)) continue;
    try {
      const meta = await sharp(p).metadata();
      const tooBig = (meta.width || 0) > MAX || (meta.height || 0) > MAX;
      if (!meta.exif && !meta.xmp && !meta.iptc && !tooBig) continue;
      const buf = await sharp(p).rotate()
        .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 85, mozjpeg: true, force: false })
        .png({ compressionLevel: 9, force: false })
        .webp({ quality: 85, force: false })
        .toBuffer();
      await fs.writeFile(p, buf);
      cleaned++;
      console.log("Cleaned", path.relative(process.cwd(), p));
    } catch (err) {
      console.warn("Skipped", e.name, err.message);
    }
  }
}
await walk(DIR);
console.log(`${cleaned} photo(s) cleaned.`);
