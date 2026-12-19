/*
 * Import the die-cast products exported from Alibaba seller central into the
 * static Thriving Elephant site.
 *
 * Source: data/alibaba-die-cast-products.json
 * Output:
 *   site/alibaba-products.js          shared product data for the browser
 *   site/images/products/alibaba-*    locally cached product photos
 *   site/products/alibaba.html        template-driven product detail page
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
const DETAIL_FILE = path.join(SITE_DIR, "products", "alibaba.html");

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
      href: `/products/alibaba.html?id=${p.id}`,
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

  const detailHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Diecast Model | Thriving Elephant</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <div class="topbar">
    <div class="container topbar-inner">
      <div class="topbar-info">
        <span class="topbar-item topbar-support"><span class="topbar-dot" aria-hidden="true"></span><strong>24/7</strong> <span class="topbar-support-label">Customer Service</span></span>
        <a class="topbar-item" href="tel:+16506951997"><strong>Phone:</strong> +1 (650) 695-1997</a>
        <a class="topbar-item topbar-email" href="mailto:thrivingelephant@gmail.com"><strong>Email:</strong> thrivingelephant@gmail.com</a>
      </div>
      <div class="topbar-actions">
        <a class="topbar-icon" href="/account.html" data-auth-open aria-label="My account">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span class="topbar-icon-label" data-auth-label>Login</span>
        </a>
        <button class="topbar-icon topbar-cart" type="button" data-cart-open aria-haspopup="dialog" aria-label="Shopping cart">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          <span class="topbar-icon-label">Cart</span>
          <span class="cart-badge" data-cart-count hidden>0</span>
        </button>
      </div>
    </div>
  </div>
  <header class="site-header">
    <div class="container nav">
      <a class="brand" href="/"><img class="brand-logo" src="/images/logo-mark.png" alt="" /><span>Thriving Elephant</span></a>
      <nav class="nav-links" aria-label="Primary navigation">
        <a href="/">Home</a><a href="/categories.html">Model Categories</a><a href="/#scales">Scales</a><a href="/#about">About</a><a href="/oem-odm.html">OEM/ODM</a><a href="/#contact">Contact</a>
      </nav>
      <a class="btn btn-primary" href="/#quote">Request a Quote</a>
    </div>
  </header>
  <main>
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow" id="alibaba-eyebrow">Diecast / Alloy Model</span>
        <h1 id="alibaba-title">Loading product...</h1>
        <p id="alibaba-summary">Wholesale diecast and alloy model, factory-direct from China.</p>
      </div>
    </section>
    <section class="section">
      <div class="container product-detail">
        <div class="product-gallery card">
          <div class="gallery-main"><img id="main-image" src="/images/hero-diecast.svg" alt="Product image" /></div>
        </div>
        <div class="product-info">
          <span class="badge" id="alibaba-badge">Diecast</span>
          <h2 style="margin: .75rem 0 .5rem; font-size: 1.6rem;">Product Details</h2>
          <ul class="spec-list" id="alibaba-specs"></ul>
          <div class="hero-actions">
            <button class="btn btn-primary" type="button" data-add-to-cart id="alibaba-add">Add to Cart</button>
            <a class="btn btn-secondary" id="alibaba-quote" href="/#quote">Request a Quote</a>
            <a class="btn btn-secondary" href="/categories.html">All Models</a>
          </div>
          <p class="form-note">Prices shown are indicative unit prices. Add to cart or request a quote for final wholesale pricing, packing, and shipping.</p>
        </div>
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div><h3>Thriving Elephant</h3><p>Factory-direct diecast &amp; alloy toy models for US wholesalers, European importers, and independent retailers.</p></div>
      <div><h4>Explore</h4><ul><li><a href="/categories.html">Model Categories</a></li><li><a href="/oem-odm.html">OEM/ODM</a></li><li><a href="/#scales">Scales</a></li><li><a href="/#showcase">Showcase</a></li><li><a href="/#quote">Request a Quote</a></li></ul></div>
      <div><h4>Contact</h4><ul><li><a href="mailto:thrivingelephant@gmail.com">thrivingelephant@gmail.com</a></li><li><a href="tel:+16506951997">+1 (650) 695-1997</a></li></ul></div>
    </div>
    <div class="container footer-bottom"><span>&copy; 2026 Thriving Elephant. All rights reserved.</span><span class="footer-policies"><a href="/privacy-policy.html">Privacy Policy</a><a href="/terms-of-service.html">Terms of Service</a><a href="/refund-policy.html">Refund Policy</a><a href="/shipping-policy.html">Shipping Policy</a></span></div>
  </footer>
  <script src="/alibaba-products.js"></script>
  <script>
    (function () {
      var id = new URLSearchParams(window.location.search).get("id") || "";
      var list = window.TE_ALIBABA_PRODUCTS || [];
      var p = null;
      for (var i = 0; i < list.length; i++) { if (String(list[i].id) === String(id)) { p = list[i]; break; } }
      if (!p) {
        document.title = "Product not found | Thriving Elephant";
        document.getElementById("alibaba-title").textContent = "Product not found";
        document.getElementById("alibaba-summary").textContent = "This product link may be incomplete or the model is no longer listed. Browse the full catalog to find a similar diecast or alloy model.";
        document.querySelector(".product-detail").classList.add("is-not-found");
        var robots = document.createElement("meta");
        robots.name = "robots";
        robots.content = "noindex, follow";
        document.head.appendChild(robots);
        return;
      }
      document.title = p.name + " | Thriving Elephant";
      var canon = document.getElementById("alibaba-canonical");
      if (canon) canon.href = "https://thrivingelephant.xyz/products/alibaba?id=" + encodeURIComponent(p.id);
      document.getElementById("alibaba-eyebrow").textContent = p.category + " · " + p.scale;
      document.getElementById("alibaba-title").textContent = p.name;
      document.getElementById("alibaba-summary").textContent = p.note || "Wholesale diecast and alloy model.";
      document.getElementById("alibaba-badge").textContent = p.scale + " · " + p.category;
      var img = document.getElementById("main-image");
      if (p.image) { img.src = p.image; img.alt = p.name; }
      var specs = [
        ["Model", p.model || "-"],
        ["Scale", p.scale],
        ["Category", p.category],
        ["Series", p.group || "-"],
        ["Indicative price", p.price || "Quote on request"],
        ["MOQ", p.moq ? p.moq + " pcs" : "On request"],
        ["Availability", p.status || "On request"]
      ];
      var ul = document.getElementById("alibaba-specs");
      specs.forEach(function (row) {
        var li = document.createElement("li");
        li.innerHTML = "<strong>" + row[0] + ":</strong> ";
        li.appendChild(document.createTextNode(row[1] || "-"));
        ul.appendChild(li);
      });
      var btn = document.getElementById("alibaba-add");
      btn.setAttribute("data-slug", p.slug);
      btn.setAttribute("data-name", p.name);
      btn.setAttribute("data-image", p.image || "");
      btn.setAttribute("data-scale", p.scale);
      btn.setAttribute("data-category", p.category);
      var quote = document.getElementById("alibaba-quote");
      quote.href = "/?product=" + encodeURIComponent(p.name) + "&category=" + encodeURIComponent(p.category) + "&scale=" + encodeURIComponent(p.scale) + "#quote";
    })();
  </script>
  <script src="/store.js"></script>
  <script src="/script.js"></script>
</body>
</html>
`;
  fs.writeFileSync(DETAIL_FILE, detailHtml, "utf8");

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
}

main().catch((err) => { console.error(err); process.exit(1); });
