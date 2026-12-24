/**
 * Submit the site to IndexNow (Bing, Yandex, Naver, Seznam share the endpoint).
 * The key lives only in site/<32-hex>.txt; URLs come from site/sitemap.xml.
 * Usage: node scripts/indexnow.js
 */
const fs = require("fs");
const path = require("path");

const SITE = path.join(__dirname, "..", "site");
const HOST = "thrivingelephant.com";
const ENDPOINT = "https://api.indexnow.org/indexnow";

const keyFile = fs.readdirSync(SITE).find((n) => /^[a-f0-9]{32}\.txt$/.test(n));
if (!keyFile) {
  console.error("No IndexNow key file (32-hex .txt) in site/");
  process.exit(1);
}
const key = keyFile.replace(/\.txt$/, "");
if (fs.readFileSync(path.join(SITE, keyFile), "utf8").trim() !== key) {
  console.error("Key file content does not match its name");
  process.exit(1);
}

const sitemap = fs.readFileSync(path.join(SITE, "sitemap.xml"), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) {
  console.error("No URLs in sitemap.xml");
  process.exit(1);
}

(async () => {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
  });
  console.log("IndexNow:", res.status, "urls:", urlList.length);
  process.exit(res.ok ? 0 : 1);
})();
