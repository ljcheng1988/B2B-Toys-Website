#!/usr/bin/env node
/**
 * Generate site/sitemap.xml and site/robots.txt from the catalog and the
 * canonical clean URLs used across the site.
 *
 * Only canonical, indexable pages are listed: every static content page, the
 * category/scale hubs, all 83 product detail pages, and the policy pages.
 * Legacy `.html` and `?id=` URLs, plus /account and /products/alibaba, are
 * intentionally excluded and handled by redirects.
 */
const fs = require("fs");
const path = require("path");
const {
  SITE_DIR,
  ORIGIN,
  TODAY,
  CATEGORY_HUB_COPY,
  SCALE_HUB_COPY,
  getAllProducts,
  getStats,
  slugify,
} = require("./site-data");

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function canonicalPaths() {
  const all = getAllProducts();
  const stats = getStats(all);
  const paths = [
    "/",
    "/about",
    "/pricing",
    "/compare/scales",
    "/categories",
    "/oem-odm",
    "/guides/diecast-model-scales-guide",
    "/guides/wholesale-diecast-toys-sourcing-guide",
  ];
  for (const category of stats.hubCategories) {
    if (CATEGORY_HUB_COPY[category]) paths.push(`/categories/${slugify(category)}`);
  }
  for (const [scale, copy] of Object.entries(SCALE_HUB_COPY)) {
    if (stats.byScale[scale]) paths.push(`/scales/${copy.slug}`);
  }
  paths.push("/privacy-policy", "/terms-of-service", "/refund-policy", "/shipping-policy");
  for (const p of all) paths.push(`/products/${p.slug}`);
  return [...new Set(paths)];
}

function generateSitemap() {
  const paths = canonicalPaths();
  const body = paths
    .map((p) => `  <url>\n    <loc>${escapeXml(ORIGIN + p)}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`)
    .join("\n");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${body}\n` +
    `</urlset>\n`;
  fs.writeFileSync(path.join(SITE_DIR, "sitemap.xml"), xml, "utf8");

  // /account carries a noindex meta tag. Do not disallow it in robots.txt:
  // a blocked page cannot be crawled, so Google never sees the noindex and it
  // can stay in the index as a bare URL. Crawlable + noindex is the fix.
  const robots = [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n");
  fs.writeFileSync(path.join(SITE_DIR, "robots.txt"), robots, "utf8");
  return { count: paths.length, paths };
}

module.exports = { canonicalPaths, generateSitemap };

if (require.main === module) {
  const result = generateSitemap();
  console.log(`Wrote site/sitemap.xml (${result.count} canonical URLs) and site/robots.txt`);
}
