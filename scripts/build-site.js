#!/usr/bin/env node
/**
 * Rebuild all generated SEO/GEO pages and metadata from the catalog:
 *   - 83 static product detail pages (4 curated + 79 Alibaba listings)
 *   - about, pricing, compare/scales, 2 guides, 8 category hubs, 2 scale hubs
 *   - refreshed policy pages in the shared site layout
 *   - Homepage Organization + WebSite JSON-LD
 *   - Categories CollectionPage + ItemList JSON-LD
 *   - legacy /products/alibaba?id= fallback redirect page (noindex)
 *   - sitemap.xml, robots.txt, llms.txt
 *
 * Run after editing scripts/site-data.js or site/alibaba-products.js.
 */
const fs = require("fs");
const path = require("path");
const {
  SITE_DIR,
  ORIGIN,
  LAST_MODIFIED,
  CATEGORY_HUB_COPY,
  getAllProducts,
  getStats,
  slugify,
  esc,
  jsonLdScript,
  organizationJsonLd,
  websiteJsonLd,
  collectionJsonLd,
} = require("./site-data");
const { buildProductPages } = require("./build-product-pages");
const { buildContentPages } = require("./build-content-pages");
const { generateSitemap } = require("./generate-sitemap");
const { generateLlmsTxt } = require("./generate-llms");
const { ga4HeadSnippet } = require("./ga4");
const { imgAttrs } = require("./image-dims");

function injectBetweenMarkers(file, html) {
  const target = path.join(SITE_DIR, file);
  const source = fs.readFileSync(target, "utf8");
  const re = /<!-- JSONLD:START -->[\s\S]*?<!-- JSONLD:END -->/;
  if (!re.test(source)) throw new Error(`JSONLD markers not found in ${file}`);
  const next = source.replace(re, () => `<!-- JSONLD:START -->\n  ${html}\n  <!-- JSONLD:END -->`);
  fs.writeFileSync(target, next, "utf8");
}

/**
 * Homepage first-screen category shortcuts. Five most-stocked categories,
 * each linking to its hub page (or the filtered catalog), plus a quote CTA.
 */
function buildQuickCats(all) {
  const stats = getStats(all);
  const top = Object.entries(stats.byCategory)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);
  const cards = top
    .map(([name, count]) => {
      const href = CATEGORY_HUB_COPY[name]
        ? `/categories/${slugify(name)}`
        : `/categories?category=${encodeURIComponent(name)}`;
      return `      <a class="quick-cat" href="${href}">${esc(name)}<span class="qc-count">${count}</span></a>`;
    })
    .join("\n");
  return `  <nav class="quick-cats" aria-label="Popular model categories">
    <div class="container quick-cats-inner">
      <span class="quick-cats-label">Popular</span>
${cards}
      <a class="quick-cat quick-cat-cta" href="/#quote">Request a Quote</a>
    </div>
  </nav>`;
}

function injectQuickCats(file, all) {
  const target = path.join(SITE_DIR, file);
  const source = fs.readFileSync(target, "utf8");
  const re = /<!-- QUICKCATS:START -->[\s\S]*?<!-- QUICKCATS:END -->/;
  if (!re.test(source)) throw new Error(`QUICKCATS markers not found in ${file}`);
  const next = source.replace(re, () => `<!-- QUICKCATS:START -->\n${buildQuickCats(all)}\n  <!-- QUICKCATS:END -->`);
  fs.writeFileSync(target, next, "utf8");
}

/**
 * Homepage hero category cards: the three most-stocked categories as image
 * tiles under the hero CTAs. Counts come from the catalog at build time.
 */
const HERO_CAT_IMAGES = {
  Aircraft: "/images/products/alibaba-1600644930137.jpg",
  Car: "/images/products/alibaba-1600101720452.jpg",
  Motorcycle: "/images/products/ducati-pullback-motorcycle-1.jpg",
};

function buildHeroCats(all) {
  const stats = getStats(all);
  const cards = Object.keys(HERO_CAT_IMAGES)
    .map((name) => {
      const count = stats.byCategory[name] || 0;
      const href = CATEGORY_HUB_COPY[name]
        ? `/categories/${slugify(name)}`
        : `/categories?category=${encodeURIComponent(name)}`;
      const img = HERO_CAT_IMAGES[name];
      return `      <a class="hero-cat-card" href="${href}">
        <img src="${img}" alt="${esc(name)} diecast models"${imgAttrs(img)} loading="lazy" decoding="async" />
        <span class="hero-cat-text"><span class="hero-cat-name">${esc(name)}</span><span class="hero-cat-count">${count} models</span></span>
      </a>`;
    })
    .join("\n");
  return `  <div class="container hero-cat-cards" aria-label="Top model categories">
${cards}
  </div>`;
}

function injectHeroCats(file, all) {
  const target = path.join(SITE_DIR, file);
  const source = fs.readFileSync(target, "utf8");
  const re = /<!-- HERO_CATS:START -->[\s\S]*?<!-- HERO_CATS:END -->/;
  if (!re.test(source)) throw new Error(`HERO_CATS markers not found in ${file}`);
  const next = source.replace(re, () => `<!-- HERO_CATS:START -->\n${buildHeroCats(all)}\n  <!-- HERO_CATS:END -->`);
  fs.writeFileSync(target, next, "utf8");
}

function buildHomeJsonLd() {
  return [organizationJsonLd(), websiteJsonLd()].map(jsonLdScript).join("\n  ");
}

function buildCategoriesJsonLd(all) {
  const schemas = [
    organizationJsonLd(),
    ...collectionJsonLd({
      path: "/categories",
      name: "Wholesale Diecast & Alloy Model Catalog",
      description: `Browse ${all.length} diecast and alloy toy models across ${getStats(all).scaleCount} named scales, filterable by model category and scale.`,
      items: all,
      crumbs: [
        { name: "Home", path: "/" },
        { name: "Model Categories", path: "/categories" },
      ],
    }),
  ];
  return schemas.map(jsonLdScript).join("\n  ");
}

function writeLegacyAlibabaFallback() {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Product link updated | Thriving Elephant</title>
  <meta name="robots" content="noindex, follow" />
  <meta name="description" content="This product link has moved to a dedicated Thriving Elephant product page." />
  <link rel="canonical" id="legacy-canonical" href="${ORIGIN}/categories" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
  <script>
    (function () {
      var id = new URLSearchParams(window.location.search).get("id") || "";
      var valid = /^[0-9]+$/.test(id);
      var canonical = document.getElementById("legacy-canonical");
      if (canonical && valid) canonical.href = "${ORIGIN}/products/alibaba-" + id;
      window.location.replace(valid ? "/products/alibaba-" + id : "/categories");
    })();
  </script>
${ga4HeadSnippet() ? "  " + ga4HeadSnippet() + "\n" : ""}</head>
<body>
  <main class="section">
    <div class="container">
      <div class="card value-card" style="max-width: 680px; margin: 4rem auto;">
        <span class="eyebrow">Product Link Updated</span>
        <h1 style="font-size: clamp(1.8rem, 4vw, 2.6rem);">This model now has its own product page</h1>
        <p>If you are not redirected automatically, use the links below to find the model or browse the full catalog.</p>
        <div class="hero-actions" style="margin-bottom:0;">
          <a class="btn btn-primary" href="/categories">Browse All Models</a>
          <a class="btn btn-secondary" href="/">Home</a>
        </div>
      </div>
    </div>
  </main>
</body>
</html>
`;
  fs.writeFileSync(path.join(SITE_DIR, "products", "alibaba.html"), html, "utf8");
}

function verifyBuiltSite(all) {
  const missing = [];
  for (const p of all) {
    const file = path.join(SITE_DIR, "products", `${p.slug}.html`);
    if (!fs.existsSync(file)) missing.push(`products/${p.slug}.html`);
  }
  const required = [
    "index.html",
    "about.html",
    "pricing.html",
    "categories.html",
    "oem-odm.html",
    "compare/scales.html",
    "guides/diecast-model-scales-guide.html",
    "guides/wholesale-diecast-toys-sourcing-guide.html",
    "privacy-policy.html",
    "terms-of-service.html",
    "refund-policy.html",
    "shipping-policy.html",
    "sitemap.xml",
    "robots.txt",
    "llms.txt",
    "products/alibaba.html",
  ];
  for (const rel of required) {
    if (!fs.existsSync(path.join(SITE_DIR, rel))) missing.push(rel);
  }
  if (missing.length) throw new Error(`Build incomplete; missing:\n${missing.join("\n")}`);
}

function buildSite() {
  const { all } = buildProductPages();
  buildContentPages();
  writeLegacyAlibabaFallback();
  injectBetweenMarkers("index.html", buildHomeJsonLd());
  injectQuickCats("index.html", all);
  injectHeroCats("index.html", all);
  injectBetweenMarkers("categories.html", buildCategoriesJsonLd(all));
  const sitemap = generateSitemap();
  generateLlmsTxt();
  verifyBuiltSite(all);
  const stats = getStats(all);
  console.log(
    `Built site (${LAST_MODIFIED}): ${stats.total} products, ${stats.scaleCount} named scales, ${sitemap.count} sitemap URLs, llms.txt ready`
  );
  return { stats, sitemap };
}

module.exports = { buildSite };

if (require.main === module) {
  try {
    buildSite();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}
