/*
 * Download the images embedded inside Alibaba product rich-text descriptions.
 * Source: data/backup/alibaba-product-descriptions.json
 * Output: data/backup/description-images/<index>-<hash>.<ext>
 *         data/backup/description-images-manifest.json
 *
 * Run: node scripts/backup-description-images.js
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data", "backup", "alibaba-product-descriptions.json");
const OUT = path.join(ROOT, "data", "backup", "description-images");
const MANIFEST = path.join(ROOT, "data", "backup", "description-images-manifest.json");

function ext(u) { const m = String(u).match(/\.(png|jpe?g|webp|gif)(?:_|$)/i); return m ? "." + m[1].toLowerCase() : ".jpg"; }
async function main() {
  const d = JSON.parse(fs.readFileSync(SRC, "utf8"));
  const products = d.products || {};
  const urls = new Map();
  Object.values(products).forEach((p) => {
    (p.description && p.description.details || []).forEach((b) => {
      if (b.type === "image" && b.url) {
        const key = b.url.split("_")[0]; // strip Alibaba size suffix
        if (!urls.has(key)) urls.set(key, []);
        urls.get(key).push(p.id);
      }
    });
  });
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = {};
  const queue = [...urls.entries()];
  let done = 0, bytes = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const [url, ids] = queue.shift();
      const hash = crypto.createHash("md5").update(url).digest("hex").slice(0, 10);
      const name = hash + ext(url);
      const file = path.join(OUT, name);
      let rec = { url, products: ids, file: "", status: "" };
      try {
        if (!fs.existsSync(file)) {
          const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60000) });
          if (!res.ok) throw new Error("HTTP " + res.status);
          const buf = Buffer.from(await res.arrayBuffer());
          fs.writeFileSync(file, buf);
          bytes += buf.length;
        }
        rec.file = name; rec.status = "ok";
      } catch (e) { rec.status = "failed: " + e.message; }
      manifest[hash] = rec;
      done++;
      if (done % 200 === 0) console.log(`  ${done}/${urls.size}`);
    }
  }));
  fs.writeFileSync(MANIFEST, JSON.stringify({ generatedAt: new Date().toISOString(), count: urls.size, images: manifest }, null, 2), "utf8");
  const ok = Object.values(manifest).filter(m => m.status === "ok").length;
  console.log(`Backed up ${ok}/${urls.size} description images (${(bytes / 1048576).toFixed(1)} MB)`);
}
main().catch(e => { console.error(e); process.exit(1); });
