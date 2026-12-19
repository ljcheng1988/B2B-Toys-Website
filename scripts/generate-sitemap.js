#!/usr/bin/env node
/**
 * Generate site/sitemap.xml and site/robots.txt from the static routes and
 * the Alibaba product catalog in site/alibaba-products.js.
 *
 * URLs use the final clean URLs served by Cloudflare Workers static assets
 * (e.g. /categories, /products/alibaba?id=...), not the .html redirects.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const ORIGIN = "https://thrivingelephant.xyz";
const LASTMOD = new Date().toISOString().slice(0, 10);

const STATIC_PATHS = [
  "/",
  "/categories",
  "/oem-odm",
  "/privacy-policy",
  "/terms-of-service",
  "/refund-policy",
  "/shipping-policy",
  "/products/gulf-toyota-pickup",
  "/products/kawasaki-inertia-motorcycle",
  "/products/water-bird-inertia-motorcycle",
  "/products/ducati-pullback-motorcycle",
];

function loadAlibabaProducts() {
  const file = path.join(SITE_DIR, "alibaba-products.js");
  const code = fs.readFileSync(file, "utf8");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: file });
  const list = sandbox.window.TE_ALIBABA_PRODUCTS;
  if (!Array.isArray(list) || !list.length) {
    throw new Error("No TE_ALIBABA_PRODUCTS found in site/alibaba-products.js");
  }
  return list;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function main() {
  const alibaba = loadAlibabaProducts();
  const urls = [];
  for (const p of STATIC_PATHS) urls.push(ORIGIN + p);
  for (const p of alibaba) {
    urls.push(`${ORIGIN}/products/alibaba?id=${encodeURIComponent(p.id)}`);
  }

  // de-duplicate while preserving order
  const seen = new Set();
  const unique = urls.filter((u) => (seen.has(u) ? false : (seen.add(u), true)));

  const body = unique
    .map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n  </url>`)
    .join("\n");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${body}\n` +
    `</urlset>\n`;
  fs.writeFileSync(path.join(SITE_DIR, "sitemap.xml"), xml, "utf8");

  const robots = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /account",
    "Disallow: /account.html",
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
  fs.writeFileSync(path.join(SITE_DIR, "robots.txt"), robots, "utf8");

  console.log(`Wrote site/sitemap.xml (${unique.length} URLs: ${STATIC_PATHS.length} pages + ${alibaba.length} Alibaba products)`);
  console.log("Wrote site/robots.txt");
}

main();
