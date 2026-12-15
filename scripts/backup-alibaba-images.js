/*
 * Backup every Alibaba product photo locally before the account lapses.
 *
 * Source: data/backup/alibaba-all-products-2026-12-15.json
 * Output:
 *   data/backup/images/<productId>.<ext>   one local copy per product photo
 *   data/backup/images-manifest.json       id -> local file / source url / status
 *
 * Run: node scripts/backup-alibaba-images.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "data", "backup", "alibaba-all-products-2026-12-15.json");
const IMG_DIR = path.join(ROOT, "data", "backup", "images");
const MANIFEST_FILE = path.join(ROOT, "data", "backup", "images-manifest.json");

function extensionFor(contentType, url) {
  const ct = String(contentType || "").toLowerCase();
  if (ct.includes("png")) return ".png";
  if (ct.includes("webp")) return ".webp";
  if (ct.includes("jpeg") || ct.includes("jpg")) return ".jpg";
  const m = String(url).match(/\.(jpg|jpeg|png|webp)(?:_|$|\?)/i);
  return m ? `.${m[1].toLowerCase()}` : ".jpg";
}

async function download(p) {
  const base = String(p.id);
  const existing = fs.readdirSync(IMG_DIR).find((f) => f.startsWith(base + "."));
  if (existing) {
    return { file: existing, status: "local", bytes: fs.statSync(path.join(IMG_DIR, existing)).size };
  }
  const source = p.image || p.image100;
  if (!source) return { file: "", status: "no-source", bytes: 0 };

  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(source, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ThrivingElephantBackup/1.0)" },
        signal: AbortSignal.timeout(30000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (!buf.length) throw new Error("empty body");
      const name = base + extensionFor(res.headers.get("content-type"), source);
      fs.writeFileSync(path.join(IMG_DIR, name), buf);
      return { file: name, status: "downloaded", bytes: buf.length, source };
    } catch (err) {
      lastError = err;
    }
  }
  return { file: "", status: "failed", error: lastError && lastError.message, source };
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const products = data.products || [];
  fs.mkdirSync(IMG_DIR, { recursive: true });

  const manifest = {};
  const queue = products.slice();
  let done = 0;
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const p = queue.shift();
      const result = await download(p);
      manifest[p.id] = { subject: p.subject, ...result };
      done++;
      if (done % 100 === 0) console.log(`  ${done}/${products.length}`);
    }
  });
  await Promise.all(workers);

  fs.writeFileSync(MANIFEST_FILE, JSON.stringify({
    generatedAt: new Date().toISOString(),
    count: products.length,
    images: manifest
  }, null, 2), "utf8");

  const tally = {};
  let bytes = 0;
  Object.values(manifest).forEach((m) => {
    tally[m.status] = (tally[m.status] || 0) + 1;
    bytes += m.bytes || 0;
  });
  console.log(`Backed up ${products.length} images (${(bytes / 1048576).toFixed(1)} MB):`, tally);
}

main().catch((err) => { console.error(err); process.exit(1); });
