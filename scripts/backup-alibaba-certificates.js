/*
 * Download all certificate images listed in data/backup/alibaba-certificates.json.
 * Output: data/backup/certificates/<certId>-<index>.<ext>
 * Run: node scripts/backup-alibaba-certificates.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "data", "backup", "alibaba-certificates.json");
const OUT = path.join(ROOT, "data", "backup", "certificates");

function ext(u) { const m = String(u).match(/\.(png|jpe?g)(?:_|$)/i); return m ? "." + m[1].toLowerCase() : ".jpg"; }
async function main() {
  const d = JSON.parse(fs.readFileSync(SRC, "utf8"));
  fs.mkdirSync(OUT, { recursive: true });
  let n = 0, bytes = 0;
  for (const c of d.certificates) {
    for (let i = 0; i < c.images.length; i++) {
      const u = c.images[i];
      const name = `${c.certId}-${i + 1}${ext(u)}`;
      const file = path.join(OUT, name);
      try {
        if (!fs.existsSync(file)) {
          const res = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60000) });
          if (!res.ok) throw new Error("HTTP " + res.status);
          const buf = Buffer.from(await res.arrayBuffer());
          fs.writeFileSync(file, buf);
          bytes += buf.length;
        }
        n++;
      } catch (e) { console.warn("FAILED", name, e.message); }
    }
  }
  console.log(`Backed up ${n} certificate images (${(bytes / 1048576).toFixed(1)} MB)`);
}
main().catch(e => { console.error(e); process.exit(1); });
