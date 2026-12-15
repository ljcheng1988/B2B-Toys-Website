/*
 * Download every Alibaba video-bank MP4 locally before the account lapses.
 * Source: data/backup/alibaba-videos.json (videoId + play URL)
 * Output: data/backup/videos/<videoId>.mp4
 *
 * Run: node scripts/backup-alibaba-videos.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data", "backup", "alibaba-videos.json");
const OUT_DIR = path.join(ROOT, "data", "backup", "videos");

async function download(v) {
  const name = v.videoId + ".mp4";
  const file = path.join(OUT_DIR, name);
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return { status: "local", bytes: fs.statSync(file).size };
  let last = null;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(v.url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ThrivingElephantBackup/1.0)" },
        signal: AbortSignal.timeout(120000)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) throw new Error("too small");
      fs.writeFileSync(file, buf);
      return { status: "downloaded", bytes: buf.length };
    } catch (e) { last = e; }
  }
  return { status: "failed", error: last && last.message };
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
  const videos = data.videos || [];
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const status = {};
  let done = 0, bytes = 0;
  const queue = videos.slice();
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const v = queue.shift();
      const r = await download(v);
      status[v.videoId] = { name: v.name, ...r };
      bytes += r.bytes || 0;
      done++;
      if (done % 25 === 0) console.log(`  ${done}/${videos.length}`);
    }
  }));
  const tally = {};
  Object.values(status).forEach(s => { tally[s.status] = (tally[s.status] || 0) + 1; });
  fs.writeFileSync(path.join(ROOT, "data", "backup", "videos-status.json"), JSON.stringify({ generatedAt: new Date().toISOString(), status }, null, 2), "utf8");
  console.log(`Backed up ${videos.length} videos (${(bytes / 1073741824).toFixed(2)} GB):`, tally);
}

main().catch(e => { console.error(e); process.exit(1); });
