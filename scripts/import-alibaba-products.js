/*
 * Import the die-cast products exported from Alibaba seller central into the
 * static Thriving Elephant site.
 *
 * Source: data/alibaba-die-cast-products.json
 * Output:
 *   site/alibaba-products.js          shared product data for the browser
 *   site/images/products/alibaba-*    locally cached product photos
 *   site/products/alibaba-<id>.html   generated later by scripts/build-site.js
 *
 * Run: node scripts/import-alibaba-products.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA_FILE = path.join(ROOT, "data", "alibaba-die-cast-products.json");
const TITLES_FILE = path.join(ROOT, "data", "alibaba-title-overrides.json");
const TITLE_OVERRIDES = JSON.parse(fs.readFileSync(TITLES_FILE, "utf8"));
const SITE_DIR = path.join(ROOT, "site");
const IMG_DIR = path.join(SITE_DIR, "images", "products");
const PRODUCTS_FILE = path.join(SITE_DIR, "alibaba-products.js");

// Products that are mis-filed in the Alibaba "Diecast Set" group but are not
// die-cast scale models (fans, lamps, robots, dinosaurs, clocks, etc.).
const EXCLUDE = /(\bfan\b|night light|night led|desk lamp|table lamp|table light|book lamp|clip light|\blamp\b|alarm clock|\bclock\b|dinosaur|gorilla|\brobot\b|\bbear\b|music alarm)/i;

function categoryFor(p) {
  const s = `${p.subject || ""} ${p.group || ""}`;
  if (/\brocket\b|spacecraft/i.test(s)) return "Spacecraft";
  if (/helicopter|osprey/i.test(s)) return "Helicopter";
  if (/\btank\b|afv/i.test(s)) return "Tanks And AFV's";
  if (/airplane|aircraft|fighter|\bjet\b|\bplane\b|bomber|apache|\bf-?\d{1,3}\b|su-35|sr-?71|\bb-2\b|\bj-?\d{1,3}\b|uav/i.test(s)) return "Aircraft";
  if (/motorcycle|motorbike/i.test(s)) return "Motorcycle";
  if (/bicycle|\bbike\b/i.test(s)) return "Bicycle";
  if (/excavator/i.test(s)) return "Excavator";
  if (/bulldozer|dozer/i.test(s)) return "Dozer";
  if (/\bloader\b/i.test(s)) return "Loader";
  if (/\bcrane\b/i.test(s)) return "Mobile Crane";
  if (/\bgrader\b/i.test(s)) return "Grader";
  if (/\bscraper\b/i.test(s)) return "Scraper";
  if (/road roller/i.test(s)) return "Road Roller";
  if (/concrete mixer/i.test(s)) return "Concrete Mixer";
  if (/cold planer/i.test(s)) return "Cold Planer";
  if (/tractor/i.test(s)) return "Tractor";
  if (/\bcombine\b/i.test(s)) return "Combine";
  if (/grain cart/i.test(s)) return "Grain Cart";
  if (/forklift/i.test(s)) return "Forklift";
  if (/ambulance/i.test(s)) return "Ambulance";
  if (/fire (department|rescue|truck)/i.test(s)) return "Fire Department";
  if (/police/i.test(s)) return "Police Department";
  if (/trailer|container truck/i.test(s)) return "Trailer";
  if (/\btruck\b/i.test(s)) return "Truck";
  if (/\bbus\b/i.test(s)) return "Bus";
  if (/\bcar\b|vehicle|racing|sedan|coupe/i.test(s)) return "Car";
  if (/diecast plane/i.test(s)) return "Aircraft";
  if (/diecast bike/i.test(s)) return "Bicycle";
  return "Car";
}

function scaleFor(p) {
  const s = p.subject || "";
  let m = s.match(/1\s*[:：\/]\s*(\d{1,3})\b/);
  if (!m) m = s.match(/1\s+(\d{1,3})\s*(?:scale)?\b/i);
  if (!m) m = s.match(/\b(\d{1,3})\s*scale\b/i);
  return m ? `1:${m[1]}` : "Assorted";
}

function priceInfo(p) {
  // List products at the original HIGHEST price from the Alibaba range.
  const raw = String(p.price || "").trim();
  const nums = raw.match(/\d+(?:\.\d+)?/g) || [];
  const fmt = (n) => `$${Number(n).toFixed(2)}`;
  const top = nums.length ? Math.max(...nums.map(Number)) : null;
  let label = top == null ? raw : fmt(top);
  const unit = raw.match(/\/\s*([A-Za-z]+)/);
  if (unit && top != null) label += ` / ${unit[1]}`;
  return {
    label,
    minUsd: top // kept for compatibility; now holds the highest price
  };
}

function noteFor(p, price) {
  const parts = [];
  if (price.label) parts.push(price.label);
  if (p.minOrder) parts.push(`MOQ ${p.minOrder} pcs`);
  if (p.model) parts.push(`Model ${p.model}`);
  if (p.displayStatus === "y") parts.push("Available");
  return parts.join(" · ");
}

function extensionFor(contentType, url) {
  const ct = String(contentType || "").toLowerCase();
  if (ct.includes("png")) return ".png";
  if (ct.includes("webp")) return ".webp";
  if (ct.includes("jpeg") || ct.includes("jpg")) return ".jpg";
  const m = String(url).match(/\.(jpg|jpeg|png|webp)(?:_|$|\?)/i);
  return m ? `.${m[1].toLowerCase()}` : ".jpg";
}

async function downloadImage(p) {
  const fileBase = `alibaba-${p.id}`;
  const existing = fs.readdirSync(IMG_DIR).find((f) => f.startsWith(fileBase + "."));
  if (existing) return `/images/products/${existing}`;
  const source = p.sourceImage || p.sourceImage100;
  if (!source) return "";

  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(source, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ThrivingElephantCatalog/1.0)" },
        signal: AbortSignal.timeout(30000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (!buf.length) throw new Error("empty body");
      const ext = extensionFor(res.headers.get("content-type"), source);
      const name = fileBase + ext;
      fs.writeFileSync(path.join(IMG_DIR, name), buf);
      return `/images/products/${name}`;
    } catch (err) {
      lastError = err;
    }
  }
  console.warn(`  image failed for ${p.id}: ${lastError && lastError.message}`);
  return "";
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const raw = (data.products || []).filter((p) => {
    if (EXCLUDE.test(p.subject || "")) return false;
    return p.inDiecastGroup || p.inKeyword;
  });

  const products = [];
  for (const p of raw) {
    const price = priceInfo(p);
    const slug = `alibaba-${p.id}`;
    const id = String(p.id);
    // Use the curated B2B title when available; never carry the "Waxsam" brand.
    const subject = String(p.subject || "").replace(/\s+/g, " ").trim();
    const cleanSubject = subject.replace(/\bwaxsam\b/gi, "").replace(/\s+/g, " ").trim();
    const category = id === "1600685624876" ? "Motorcycle" : categoryFor(p);
    const scale = scaleFor(p);
    products.push({
      slug,
      id: p.id,
      name: TITLE_OVERRIDES[id] || cleanSubject,
      category,
      scale,
      image: "", // filled after download
      sourceImage: p.image || "",
      sourceImage100: p.image100 || "",
      href: `/products/${slug}`,
      note: noteFor(p, price),
      price: price.label,
      minUsd: price.minUsd,
      moq: p.minOrder || "",
      model: p.model || "",
      group: p.group || "",
      status: p.displayStatus === "y" ? "Available" : "On request",
      alibabaUrl: ""
    });
  }

  fs.mkdirSync(IMG_DIR, { recursive: true });
  console.log(`Downloading ${products.length} product images...`);
  const queue = products.slice();
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const p = queue.shift();
      p.image = await downloadImage(p);
    }
  });
  await Promise.all(workers);
  products.forEach((p) => { delete p.sourceImage; delete p.sourceImage100; });

  const catalog = {};
  products.forEach((p) => {
    catalog[p.slug] = {
      name: p.name,
      image: p.image,
      scale: p.scale,
      category: p.category,
      unitUsd: p.minUsd == null ? undefined : p.minUsd,
      alibabaPrice: p.price,
      alibabaMoq: p.moq,
      alibabaUrl: p.alibabaUrl
    };
  });

  const js = `/* Generated by scripts/import-alibaba-products.js - do not edit by hand. */\nwindow.TE_ALIBABA_PRODUCTS = ${JSON.stringify(products, null, 2)};\nwindow.TE_ALIBABA_CATALOG = ${JSON.stringify(catalog, null, 2)};\n`;
  fs.writeFileSync(PRODUCTS_FILE, js, "utf8");

  // Product detail pages are generated as static clean-URL pages by
  // scripts/build-site.js (which also writes the noindex legacy fallback).

  // Make the shared data available on every page that uses the catalog/cart.
  const htmlFiles = fs.readdirSync(SITE_DIR).filter((f) => f.endsWith(".html"));
  const productHtmlFiles = fs.readdirSync(path.join(SITE_DIR, "products")).filter((f) => f.endsWith(".html"));
  productHtmlFiles.forEach((f) => htmlFiles.push(`products/${f}`));
  htmlFiles.forEach((rel) => {
    const file = path.join(SITE_DIR, rel);
    let html = fs.readFileSync(file, "utf8");
    if (html.includes("/alibaba-products.js")) return;
    const marker = html.includes('<script src="/store.js">')
      ? '<script src="/store.js">'
      : '<script src="/script.js">';
    if (!html.includes(marker)) return;
    html = html.replace(marker, `<script src="/alibaba-products.js"></script>\n  ${marker}`);
    fs.writeFileSync(file, html, "utf8");
  });

  const counts = {};
  products.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
  console.log(`Imported ${products.length} products into ${Object.keys(counts).length} categories.`);
  console.log(counts);

  // Keep static product pages, hubs, sitemap and llms.txt in sync.
  require("./build-site").buildSite();
}

main().catch((err) => { console.error(err); process.exit(1); });
