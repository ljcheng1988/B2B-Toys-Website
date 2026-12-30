/**
 * Generate entity, pricing, comparison, guide and hub pages for the
 * Thriving Elephant static site, and rebuild policy pages inside the current
 * site chrome.
 */
const fs = require("fs");
const path = require("path");
const {
  SITE_DIR,
  ORIGIN,
  LAST_MODIFIED,
  CONTACT,
  SCALE_ORDER,
  SCALE_INFO,
  CATEGORY_HUB_COPY,
  SCALE_HUB_COPY,
  getAllProducts,
  getStats,
  categoryHubPath,
  scaleToSlug,
  slugify,
  formatUsd,
  esc,
  organizationJsonLd,
  websiteJsonLd,
  breadcrumbJsonLd,
  webpageJsonLd,
  collectionJsonLd,
  articleJsonLd,
  pageHtml,
} = require("./site-data");
const {
  productCardHtml,
  tableHtml,
  breadcrumbNav,
} = require("./build-product-pages");

function write(relPath, html) {
  const file = path.join(SITE_DIR, relPath);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, "utf8");
}

function cardsGrid(items) {
  return `<div class="grid grid-3">\n${items.map(productCardHtml).join("\n")}\n        </div>`;
}

function hubStatsCard(items) {
  const scales = [...new Set(items.map((p) => p.scale))];
  const prices = items.map((p) => p.priceUsd).filter((n) => Number.isFinite(n));
  const minPrice = prices.length ? Math.min(...prices) : null;
  const maxPrice = prices.length ? Math.max(...prices) : null;
  const priceLine =
    minPrice == null
      ? "Quote on request"
      : minPrice === maxPrice
      ? `${formatUsd(minPrice)} / piece (reference)`
      : `${formatUsd(minPrice)} – ${formatUsd(maxPrice)} / piece (reference)`;
  const rows = [
    ["Models listed", `${items.length}`],
    ["Scales covered", scales.join(", ")],
    ["Reference unit prices", priceLine],
    ["Order model", "Reference MOQ per listing; mix SKUs to build an assortment"],
  ];
  return `<div class="card value-card">
          <h2 style="margin-top:0;">Range at a Glance</h2>
${tableHtml(rows, "Range summary").replace(/^ {6}/gm, "          ")}
        </div>`;
}

/* -------------------------------------------------------------------- About */

function buildAbout(all, stats) {
  const pathUrl = "/about";
  const title = "About Thriving Elephant | Factory-Direct Diecast Model Supplier in China";
  const description =
    "Factory-direct B2B supplier of diecast and alloy toy models in Chenghai, Shantou, China. Founded in 2015, serving US, European, and independent wholesalers.";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: pathUrl },
  ];
  const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">About Thriving Elephant</span>
        <h1>Factory-Direct Diecast &amp; Alloy Toy Models for B2B Buyers</h1>
        <p>Thriving Elephant is a China-based, factory-direct supplier of diecast and alloy toy models for US toy &amp; gift wholesalers, European importers, and independent retailers. Founded in 2015, we work from Chenghai, Shantou — one of China's established toy manufacturing hubs — and coordinate production, quality checks, packaging, and export support for wholesale buyers.</p>
      </div>
    </section>

    <section class="section">
      <div class="container grid grid-2">
        <div>
          <span class="eyebrow">Our Story</span>
          <h2>Who we are</h2>
          <p>Thriving Elephant was founded in 2015. Our team brings more than 10 years of hands-on experience serving wholesale buyers, combining access to local diecast and alloy factories with practical product development, quality control, and export coordination.</p>
          <p>Chenghai is one of China's most established toy manufacturing hubs and home to many diecast model manufacturers, with a local ecosystem covering mold making, diecast and alloy parts, plastic injection, painting, printing, packaging, and export logistics. Working inside this supply chain lets us quote realistic prices, confirm packing details, and follow orders from sample to shipment.</p>
          <h2>How we work</h2>
          <p>We keep the buying process straightforward: browse the <a href="/categories">${stats.total} listed products</a>, check <a href="/pricing">reference prices and MOQs</a>, and request a quote for the models, scales, and quantities you need. Curated lines are offered from 1 carton per item so buyers can mix SKUs and test demand without overcommitting inventory.</p>
          <p>For custom work, we support OEM and ODM projects — from adapting existing molds and colours to private-label packaging. Read more on our <a href="/oem-odm">OEM/ODM page</a>.</p>
        </div>
        <div class="card about-card">
          <h3>Company at a Glance</h3>
${tableHtml(
  [
    ["Founded", "2015"],
    ["Location", "Chenghai, Shantou, Guangdong, China"],
    ["Business", "Factory-direct B2B wholesale of diecast & alloy toy models"],
    ["Catalog", `${stats.total} products across ${stats.scaleCount} scales`],
    ["Core buyer groups", "US toy & gift wholesalers; European toy & gift importers; independent gift shops & online retailers"],
    ["Order model", "1-carton minimum per item on curated lines; listing MOQs shown per product; multi-SKU mixing supported"],
    ["Services", "Ready-made wholesale supply, OEM/ODM, private label, export coordination"],
    ["Business hours", CONTACT.hours],
  ],
  "Thriving Elephant company facts"
).replace(/^ {6}/gm, "          ")}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <span class="eyebrow">Who We Serve</span>
        <h2>Built for three types of B2B buyers</h2>
        <p class="section-subtitle">We focus on the buying patterns of diecast and gift businesses that need flexible quantities, clear communication, and factory-direct pricing.</p>
        <div class="grid grid-3">
          <div class="card feature">
            <div class="icon">US</div>
            <h3>US Toy &amp; Gift Wholesalers</h3>
            <p>Broad diecast assortments for wholesale catalogs, seasonal programs, and retail-ready model lines, with US DDP shipping estimates available in the cart.</p>
          </div>
          <div class="card feature">
            <div class="icon">EU</div>
            <h3>European Toy &amp; Gift Importers</h3>
            <p>Factory-direct supply and support with testing documentation where required for European retail channels, including EN71 documentation coordination.</p>
          </div>
          <div class="card feature">
            <div class="icon">SHOP</div>
            <h3>Independent Gift Shops &amp; Online Retailers</h3>
            <p>Small-batch, multi-SKU ordering with a 1-carton minimum per item on curated lines, so smaller buyers can test model types and scales without overstocking.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container grid grid-2">
        <div>
          <span class="eyebrow">Quality &amp; Compliance</span>
          <h2>Inspected before shipment, documented where required</h2>
          <p>Quality starts before mass production. We review materials and samples, monitor casting, painting, and assembly stages, and carry out final inspections before shipment.</p>
          <p>Where required for your destination market, we coordinate testing documentation with our manufacturing partners — for example EN71, ASTM F963, and CPSIA documentation. Testing scope and documentation needs are confirmed per product and per market before production.</p>
          <p>All third-party vehicle names, designs, and trademarks belong to their respective owners. Listings on this site do not imply licensing or endorsement; any branded, character, or vehicle-program work requires written authorization from the rights holder.</p>
        </div>
        <div class="card value-card">
          <h2 style="margin-top:0;">Explore Thriving Elephant</h2>
          <ul class="plain-list">
            <li><a href="/categories">Browse ${stats.total} diecast &amp; alloy models</a></li>
            <li><a href="/pricing">Wholesale pricing and MOQ details</a></li>
            <li><a href="/compare/scales">Compare diecast model scales</a></li>
            <li><a href="/guides/diecast-model-scales-guide">Read the diecast model scales guide</a></li>
            <li><a href="/guides/wholesale-diecast-toys-sourcing-guide">Read the wholesale sourcing guide</a></li>
            <li><a href="/oem-odm">OEM/ODM and private-label support</a></li>
          </ul>
          <h3 style="margin-top:1.5rem;">Contact</h3>
          <ul class="plain-list">
            <li>Email: <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
            <li>WhatsApp: <a href="${CONTACT.whatsapp}" target="_blank" rel="noopener">${CONTACT.whatsappDisplay}</a></li>
            <li>US Phone: <a href="tel:${CONTACT.phoneHref}">${esc(CONTACT.phoneDisplay)}</a></li>
            <li>Address: ${esc(CONTACT.address)}</li>
            <li>Hours: ${esc(CONTACT.hours)}</li>
          </ul>
        </div>
      </div>
    </section>`;

  const jsonLd = [
    organizationJsonLd(),
    {
      ...webpageJsonLd({
        type: "AboutPage",
        path: pathUrl,
        name: "About Thriving Elephant",
        description,
      }),
      about: { "@id": `${ORIGIN}/#organization` },
    },
    breadcrumbJsonLd(crumbs),
  ];
  write("about.html", pageHtml({ title, description, canonicalPath: pathUrl, jsonLd, activeNav: "about", main, stats }));
}

/* ------------------------------------------------------------------ Pricing */

function buildPricing(all, stats) {
  const pathUrl = "/pricing";
  const title = "Wholesale Diecast Model Pricing & MOQ | Thriving Elephant";
  const description =
    "Reference USD prices & MOQs for wholesale diecast models: 1-carton MOQ on curated lines, 6 free samples for new buyers, and US DDP freight estimates.";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pricing & MOQ", path: pathUrl },
  ];
  const bySlug = Object.fromEntries(all.map((p) => [p.slug, p]));
  const curated = all.filter((p) => !p.isAlibaba);
  const pick = (category, re) => all.find((p) => p.isAlibaba && p.category === category && re.test(p.name)) || all.find((p) => p.isAlibaba && p.category === category);
  const samples = [
    ...curated,
    pick("Aircraft", /B-2 Stealth/i),
    pick("Car", /1:36 Mini Diecast Pull-Back Car/i),
    pick("Bicycle", /1:10 Vintage Alloy Diecast Finger Bike/i),
    pick("Excavator", /Mini Alloy Diecast Excavator/i),
  ].filter(Boolean);

  // Real HTML table with linked product names.
  const pricingRowsHtml = samples
    .map(
      (p) => `            <tr>
              <td><a href="${p.href}">${esc(p.name)}</a></td>
              <td>${esc(p.category)}</td>
              <td>${esc(p.scale)}</td>
              <td>${esc(p.priceLabel)}</td>
              <td>${esc(p.moqLabel)}</td>
              <td>${p.isAlibaba ? "Carton packing confirmed in quote" : `${p.cartonQty} pcs / carton · ${formatUsd(p.cartonPriceUsd)} reference`}</td>
            </tr>`
    )
    .join("\n");

  const optionRows = [
    ["Curated catalog lines", "1 carton per item (e.g., 120 or 168 pcs depending on model)", "Fixed reference unit and carton price", "Cart supports Stripe checkout and US DDP freight estimate"],
    ["Other catalog listings", "Reference MOQ in pieces shown on each product page", "Reference USD unit price; confirmed in quote", "Quote confirms carton packing, lead time, and freight"],
    ["Mixed-SKU orders", "Mix items to build an assortment", "Quoted line by line", "One consolidated shipping estimate where possible"],
    ["New buyer samples", "6 free sample pieces for registered new buyers", "Sample products are free; buyer pays shipping", "Email verification required at registration"],
    ["OEM / ODM projects", "Project-dependent", "Quoted after brief and specifications", "Sampling and production milestones confirmed in writing"],
  ];

  const faqs = [
    {
      q: "What is the minimum order quantity?",
      a: "Curated catalog lines start at 1 carton per item (for example 120 or 168 pieces depending on the model). Other catalog listings show a reference MOQ in pieces on each product page. You can mix multiple SKUs to build an assortment, and the final MOQ is confirmed with your quote.",
    },
    {
      q: "Are the prices shown final?",
      a: "Prices on the website are indicative wholesale reference prices in USD per piece. A quote confirms the final unit price, available scale or colour options, carton packing, lead time, and shipping for your destination.",
    },
    {
      q: "How is shipping calculated for US orders?",
      a: "The cart provides a US DDP reference shipping estimate by ZIP code. Chargeable weight is the greater of actual carton gross weight and volumetric weight (L × W × H cm ÷ 5000). Remote or extended ZIP codes may include a surcharge. Final freight is confirmed with your order.",
    },
    {
      q: "How do the 6 free samples work?",
      a: "New wholesale buyers who register an account with email verification can choose any 6 sample pieces for free. Samples are free; the buyer only pays shipping. Sample availability and model selection are confirmed by our team.",
    },
    {
      q: "Do you offer custom OEM/ODM pricing?",
      a: "Yes. Custom colours, logo placement, livery, and packaging are quoted per project after we review your brief, reference materials, quantity plan, and target market. Visit the OEM/ODM page or send your requirements for a proposal.",
    },
    {
      q: "Can I mix products with different MOQs in one order?",
      a: "Yes, mixed-SKU orders are supported subject to each item's MOQ and availability. Share your target assortment and we will confirm quantities, carton counts, and freight in one consolidated quote.",
    },
  ];

  const faqHtml = faqs
    .map(
      (f) => `          <div class="card faq-card">
            <h3>${esc(f.q)}</h3>
            <p>${esc(f.a)}</p>
          </div>`
    )
    .join("\n");

  const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Pricing &amp; MOQ</span>
        <h1>Wholesale Diecast Model Pricing &amp; Minimum Order Quantities</h1>
        <p>Reference prices are shown in USD per piece. Curated catalog lines start at 1 carton per item; other listings show a reference MOQ on each product page. Final pricing, carton packing, lead time, and freight are confirmed with your quote.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow">How Pricing Works</span>
        <h2>Reference prices, carton pricing, and freight</h2>
        <div class="grid grid-3">
          <div class="card feature">
            <h3>USD reference unit prices</h3>
            <p>Product pages show a reference unit price in USD per piece. Curated lines also show a reference carton price. Treat website prices as indicative until confirmed in your quote.</p>
          </div>
          <div class="card feature">
            <h3>1-carton minimum on curated lines</h3>
            <p>Our four curated lines (1:32 pickup, 1:12 sport motorcycle, and two 1:16 inertia motorcycles) are sold from 1 carton per item with known carton quantities and weights.</p>
          </div>
          <div class="card feature">
            <h3>Listing MOQs on other models</h3>
            <p>Other catalog listings show a reference MOQ in pieces and a reference unit price. Carton quantity, dimensions, and gross weight are confirmed in the quotation for those items.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <span class="eyebrow">Order Options</span>
        <h2>Minimums and pricing by order type</h2>
        <div class="table-wrap">
          <table class="spec-table compare-table">
            <caption class="visually-hidden">Order types, minimum quantities, pricing basis, and shipping</caption>
            <thead>
              <tr><th scope="col">Order type</th><th scope="col">Minimum</th><th scope="col">Pricing basis</th><th scope="col">Shipping &amp; checkout</th></tr>
            </thead>
            <tbody>
${optionRows
  .map(
    (r) =>
      `              <tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`
  )
  .join("\n")}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow">Selected Catalog Pricing</span>
        <h2>Example reference prices</h2>
        <p class="section-subtitle">A snapshot across curated lines and Alibaba catalog listings. Browse the full <a href="/categories">${stats.total}-product catalog</a> for all models and current reference prices.</p>
        <div class="table-wrap">
          <table class="spec-table compare-table">
            <caption class="visually-hidden">Selected Thriving Elephant catalog reference prices</caption>
            <thead>
              <tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Scale</th><th scope="col">Reference unit price</th><th scope="col">MOQ</th><th scope="col">Carton</th></tr>
            </thead>
            <tbody>
${pricingRowsHtml}
            </tbody>
          </table>
        </div>
        <p class="form-note">Reference prices are shown in USD and may change without notice. A quote confirms final price, availability, packing, and freight.</p>
      </div>
    </section>

    <section class="section section-alt" id="samples">
      <div class="container grid grid-2" style="align-items:start;">
        <div>
          <span class="eyebrow">New Buyer Offer</span>
          <h2>6 free samples — you only pay shipping</h2>
          <p>New wholesale buyers can register a free account and choose any 6 sample pieces. Product samples are free; the buyer pays shipping only. Email verification is required at registration.</p>
          <p>Use samples to check scale, finish, lights and sound, and window-box packaging before placing a bulk order. Sample availability and model selection are confirmed by our team.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/account?tab=register">Register for Samples</a>
            <a class="btn btn-secondary" href="/shipping-policy">Read Shipping Policy</a>
          </div>
        </div>
        <div class="card value-card">
          <h2 style="margin-top:0;">US Freight Estimate</h2>
          <p>Add items to the cart and enter a US ZIP code to see an estimated DDP freight charge. The estimate uses:</p>
          <ul class="plain-list">
            <li>Chargeable weight = greater of actual carton gross weight and volumetric weight (L × W × H cm ÷ 5000).</li>
            <li>Destination zone by ZIP code, with a remote/extended-area surcharge where applicable.</li>
            <li>Final freight confirmed with your order for the exact address and shipment details.</li>
          </ul>
          <p class="form-note">See the <a href="/shipping-policy">Shipping Policy</a> for delivery areas, customs, and inspection terms.</p>
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container">
        <span class="eyebrow">FAQ</span>
        <h2>Pricing and ordering questions</h2>
        <p class="section-subtitle">Still have a question? Email <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> or <a href="/#quote">request a quote</a> with the models and quantities you have in mind.</p>
        <div class="grid grid-2">
${faqHtml}
        </div>
      </div>
    </section>`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${ORIGIN}/pricing#faq`,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const jsonLd = [
    organizationJsonLd(),
    webpageJsonLd({ type: "WebPage", path: pathUrl, name: "Wholesale Diecast Model Pricing & MOQ", description }),
    faqSchema,
    breadcrumbJsonLd(crumbs),
  ];
  write("pricing.html", pageHtml({ title, description, canonicalPath: pathUrl, jsonLd, activeNav: "pricing", main, stats }));
}

/* ------------------------------------------------------------ Compare scales */

function sizeClass(scale) {
  if (["1:10", "1:12", "1:14", "1:16"].includes(scale)) return "Large format";
  if (["1:30", "1:32", "1:34", "1:36", "1:38", "1:46"].includes(scale)) return "Mid-size";
  if (["1:60", "1:62", "1:64", "1:70", "1:72"].includes(scale)) return "Compact";
  if (scale === "1:400") return "Mini";
  return "Assorted";
}

function typicalForScale(all, scale) {
  const counts = {};
  for (const p of all) {
    if (p.scale !== scale) continue;
    counts[p.category] = (counts[p.category] || 0) + 1;
  }
  const parts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([cat, n]) => (n > 1 ? `${cat} (${n})` : cat));
  return parts.join(", ");
}

function buildCompareScales(all, stats) {
  const pathUrl = "/compare/scales";
  const title = "Diecast Model Scale Comparison Chart | Thriving Elephant";
  const description = "Compare all 16 diecast model scales from 1:400 to 1:10: product counts, typical models, and buying notes for mixed-scale wholesale assortments.";
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Compare Model Scales", path: pathUrl },
  ];
  const rows = SCALE_ORDER.filter((s) => stats.byScale[s]).map((scale) => {
    const info = SCALE_INFO[scale] || { label: sizeClass(scale), use: "" };
    const hub = SCALE_HUB_COPY[scale];
    const scaleCell = hub
      ? `<a href="/scales/${hub.slug}">${esc(scale)}</a>`
      : `<a href="/categories?scale=${encodeURIComponent(scale)}">${esc(scale)}</a>`;
    return `<tr>
              <td><strong>${scaleCell}</strong></td>
              <td>${esc(info.label)}</td>
              <td>${stats.byScale[scale]}</td>
              <td>${esc(typicalForScale(all, scale))}</td>
              <td>${esc(info.use)}</td>
            </tr>`;
  });
  if (stats.assortedCount) {
    const assortedTypical = typicalForScale(all, "Assorted");
    rows.push(`<tr>
              <td><strong>Assorted</strong></td>
              <td>Varies</td>
              <td>${stats.assortedCount}</td>
              <td>${esc(assortedTypical)}</td>
              <td>Exact scale options confirmed per model in your quote</td>
            </tr>`);
  }

  const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Scale Comparison</span>
        <h1>Diecast Model Scales Compared: 1:400 to 1:10</h1>
        <p>Scale controls the size, shelf impact, and freight profile of a diecast model. Our catalog spans ${stats.scaleCount} named scales — plus listings marked assorted scale — across ${stats.total} products. Use this chart to plan a mixed-scale wholesale assortment.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow">Full Comparison Table</span>
        <h2>All ${stats.scaleCount} named scales and assorted listings</h2>
        <div class="table-wrap">
          <table class="spec-table compare-table">
            <caption class="visually-hidden">Diecast model scale comparison with product counts and typical models</caption>
            <thead>
              <tr><th scope="col">Scale</th><th scope="col">Size class</th><th scope="col">Models listed</th><th scope="col">Typical models in this scale</th><th scope="col">Best for</th></tr>
            </thead>
            <tbody>
${rows.join("\n")}
            </tbody>
          </table>
        </div>
        <p class="form-note">Product counts reflect the live catalog at build time (${LAST_MODIFIED}). “Assorted” listings are models whose exact scale options are confirmed during quotation. See the guide for <a href="/guides/diecast-model-scales-guide">how diecast scales work</a>.</p>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container grid grid-2">
        <div>
          <span class="eyebrow">Choosing Scales</span>
          <h2>How to plan a mixed-scale assortment</h2>
          <ul class="plain-list">
            <li><strong>Lead with compact scales for volume:</strong> 1:64, 1:36, and 1:72 models give strong shelf coverage at lower freight per unit.</li>
            <li><strong>Add mid-size feature models:</strong> 1:30–1:38 trucks, pickups, and construction models add play value and visual variety.</li>
            <li><strong>Use large-format models as hero lines:</strong> 1:12 and 1:16 motorcycles and RC-style models create standout displays and gift appeal.</li>
            <li><strong>Check carton data before mixing:</strong> larger scales usually mean fewer pieces per carton; confirm carton quantity and gross weight in your quote.</li>
          </ul>
          <p>Ready to explore? Start with the <a href="/categories">model catalog</a>, compare <a href="/scales/1-64">1:64 scale models</a>, <a href="/scales/1-72">1:72 scale models</a>, or <a href="/scales/1-16">1:16 scale models</a>, or review <a href="/pricing">wholesale pricing and MOQs</a>.</p>
        </div>
        <div class="card value-card">
          <h2 style="margin-top:0;">Freight &amp; Packing Notes</h2>
          <p>Scale is not the same as shipping weight. For US DDP estimates, the cart uses the greater of actual carton gross weight and volumetric weight (L × W × H cm ÷ 5000).</p>
          <p>Curated 1:16 and 1:12 motorcycle lines ship in cartons of 168 and 120 pieces respectively, with confirmed carton dimensions and gross weights. Other listings have packing confirmed with your quote.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/categories">Browse Models</a>
            <a class="btn btn-secondary" href="/guides/diecast-model-scales-guide">Read Scales Guide</a>
          </div>
        </div>
      </div>
    </section>`;

  const jsonLd = [
    organizationJsonLd(),
    webpageJsonLd({
      type: "WebPage",
      path: pathUrl,
      name: title,
      description,
    }),
    breadcrumbJsonLd(crumbs),
  ];
  write("compare/scales.html", pageHtml({ title, description, canonicalPath: pathUrl, jsonLd, activeNav: "categories", main, stats }));
}

/* ------------------------------------------------------------------- Guides */

function buildGuides(all, stats) {
  /* Guide 1: scales */
  {
    const pathUrl = "/guides/diecast-model-scales-guide";
    const title = "Diecast Model Scales Guide: 1:64, 1:32, 1:16 & More | Thriving Elephant";
    const description =
      "Learn how diecast model scales work and how 1:64, 1:32, 1:16, and 1:72 compare, plus how scale affects shelf appeal, carton packing, and freight.";
    const crumbs = [
      { name: "Home", path: "/" },
      { name: "Diecast Model Scales Guide", path: pathUrl },
    ];
    const scaleTableRows = [
      ["1:64", "Compact", "Mini diecast cars and rescue vehicles", "High-volume shelves, impulse and gift assortments"],
      ["1:72", "Compact", "Detailed aircraft and military models", "Hobby shops, aviation displays, efficient cartons"],
      ["1:36", "Mid-size", "Pull-back cars, buses, trucks", "Value gift lines and mixed vehicle shelves"],
      ["1:32", "Mid-size", "Pickups, DIY construction models", "Feature-led mid-size ranges"],
      ["1:16", "Large format", "Inertia motorcycles, farm and RC-style models", "Hero displays, gift programs, motorcycle ranges"],
      ["1:12", "Large format", "Pullback sport motorcycles", "Display-focused shelves and collector gifts"],
      ["1:400", "Mini", "Small aircraft models", "Specialist displays and add-on gifts"],
    ];
    const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Buyer Guide</span>
        <h1>Diecast Model Scales Explained for Wholesale Buyers</h1>
        <p>Scale is one of the first decisions in any diecast assortment: it shapes the size of the model, how much shelf space a display needs, and how many pieces fit in a carton. This guide explains the scales in the Thriving Elephant catalog and how to combine them.</p>
      </div>
    </section>

    <section class="section">
      <div class="container guide-content">
        <h2>What does the scale number mean?</h2>
        <p>A scale such as 1:64 means the model is approximately 1/64th the length of the real vehicle. A 1:32 model is about twice the linear size of a 1:64 model of the same vehicle, and a 1:16 model is roughly four times as large. Because real vehicles differ in size, two models marked with the same scale can still have different finished dimensions.</p>
        <p>For wholesale buyers, scale is a practical sorting tool: it helps you plan shelf height, build consistent collections, and estimate how many units fit in a carton. It is not the only factor in freight — carton dimensions and gross weight matter just as much.</p>

        <h2>Common diecast scales at a glance</h2>
        <div class="table-wrap">
          <table class="spec-table compare-table">
            <caption class="visually-hidden">Common diecast model scales and typical use</caption>
            <thead><tr><th scope="col">Scale</th><th scope="col">Size class</th><th scope="col">Typical models</th><th scope="col">Best for</th></tr></thead>
            <tbody>
${scaleTableRows.map((r) => `              <tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <p>See the full list of ${stats.scaleCount} named scales and current product counts on the <a href="/compare/scales">scale comparison page</a>.</p>

        <h2>Large, mid-size, and compact scales</h2>
        <p><strong>Large-format scales (1:10–1:16)</strong> deliver shelf presence and are often used for feature models with lights, sound, or friction motors. Our <a href="/scales/1-16">1:16 scale range</a> is a good example: inertia motorcycles with lights and mixed colours in every carton. Larger models usually mean fewer pieces per carton, so freight per unit is higher.</p>
        <p><strong>Mid-size scales (1:30–1:46)</strong> balance detail and shelf space. Trucks, pickups, and construction models in 1:32 and 1:36 are easy add-ons for gift and vehicle assortments.</p>
        <p><strong>Compact scales (1:60–1:72 and 1:400)</strong> suit high-volume programs, impulse shelves, and space-saving displays. Our <a href="/scales/1-72">1:72 scale range</a> focuses on diecast aircraft, while 1:64 covers mini cars and rescue vehicles.</p>

        <h2>How scale affects carton planning and freight</h2>
        <ul class="plain-list">
          <li><strong>Pieces per carton:</strong> larger scales usually reduce the number of units per carton. Curated 1:16 and 1:12 motorcycles ship 168 and 120 pieces per carton; compact models can ship in much higher quantities.</li>
          <li><strong>Volumetric weight:</strong> US DDP freight estimates use the greater of actual gross weight and volumetric weight (L × W × H cm ÷ 5000). Light but bulky cartons are charged on volume.</li>
          <li><strong>Carton data:</strong> confirm carton quantity, dimensions, and gross weight before finalising an order. Our curated lines publish carton data on each product page; other listings are confirmed in your quote.</li>
        </ul>

        <h2>What about “Assorted” scale listings?</h2>
        <p>Some catalog listings are marked assorted scale because the supplier offers multiple scales or colour/scale mixes under one listing. The exact scale options, carton packing, and price are confirmed during quotation. If scale consistency matters for your shelf plan, ask for the specific scale before ordering.</p>

        <h2>How to build a mixed-scale assortment</h2>
        <ol class="plain-list">
          <li><strong>Anchor the range with compact, high-volume models</strong> such as 1:64 cars, 1:36 trucks, or 1:72 aircraft.</li>
          <li><strong>Add mid-size models</strong> like 1:32 pickups and construction models for variety and higher perceived value.</li>
          <li><strong>Finish with hero models</strong> such as 1:12 or 1:16 motorcycles to create a focal point.</li>
          <li><strong>Mix categories</strong> that tell a story: aircraft with helicopters, or trucks with excavators and trailers.</li>
        </ol>
        <p>Explore category hubs such as <a href="/categories/aircraft">diecast aircraft</a>, <a href="/categories/car">diecast cars</a>, <a href="/categories/motorcycle">diecast motorcycles</a>, and <a href="/categories/truck">diecast trucks</a>. For quantities, MOQs, and sample details, see <a href="/pricing">pricing and MOQ</a> and the <a href="/guides/wholesale-diecast-toys-sourcing-guide">wholesale sourcing guide</a>.</p>

        <div class="card value-card" style="margin-top:2rem;">
          <h3 style="margin-top:0;">Next step</h3>
          <p>Tell us your target scales, categories, and approximate quantities. We will recommend a mixed-SKU assortment and confirm carton and freight details.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/#quote">Request a Quote</a>
            <a class="btn btn-secondary" href="/categories">Browse ${stats.total} Models</a>
          </div>
        </div>
      </div>
    </section>`;
    const jsonLd = [
      organizationJsonLd(),
      articleJsonLd({
        path: pathUrl,
        headline: "Diecast Model Scales Explained for Wholesale Buyers",
        description,
        image: "/images/hk-toys-fair-2027.jpg",
        datePublished: "2026-12-21",
        dateModified: "2026-12-21",
      }),
      breadcrumbJsonLd(crumbs),
    ];
    write(
      "guides/diecast-model-scales-guide.html",
      pageHtml({ title, description, canonicalPath: pathUrl, ogType: "article", jsonLd, activeNav: "categories", main, stats })
    );
  }

  /* Guide 2: sourcing */
  {
    const pathUrl = "/guides/wholesale-diecast-toys-sourcing-guide";
    const title = "How to Source Wholesale Diecast & Alloy Toys from China | Thriving Elephant";
    const description =
      "A practical guide to sourcing wholesale diecast & alloy toys from China: assortment planning, MOQs, carton packing, samples, compliance, OEM/ODM, transport.";
    const crumbs = [
      { name: "Home", path: "/" },
      { name: "Wholesale Sourcing Guide", path: pathUrl },
    ];
    const checklistRows = [
      ["Define the assortment", "Target buyers, categories, scales, retail price points", "Model catalog and category hubs"],
      ["Confirm MOQ and pricing", "Reference unit price, MOQ, carton quantity and price", "Pricing &amp; MOQ"],
      ["Order samples", "Check scale, finish, functions, packaging", "Pricing samples section"],
      ["Prepare compliance documents", "EN71, ASTM F963, CPSIA or other market requirements", "OEM/ODM page and quote"],
      ["Confirm packaging", "Window box, display box, barcode, custom print", "OEM/ODM page"],
      ["Plan freight", "Carton weight, volume weight, DDP terms, remote ZIPs", "Shipping Policy"],
      ["Order and inspect", "Check cartons on arrival and report issues promptly", "Refund Policy"],
    ];
    const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Buyer Guide</span>
        <h1>How to Source Wholesale Diecast &amp; Alloy Toys from China</h1>
        <p>Sourcing diecast models from China is straightforward when the commercial and compliance details are clear from the start. This guide walks through a practical process for wholesalers, importers, and independent retailers, using the way we work at Thriving Elephant as a reference.</p>
      </div>
    </section>

    <section class="section">
      <div class="container guide-content">
        <h2>1. Define your assortment and buyer</h2>
        <p>Start with who will buy the models and where they will sit on the shelf. A gift-shop assortment usually looks different from a hobby-shop range: gift shops often need broad appeal, competitive price points, and mixed categories, while hobby and collector buyers look for specific scales and subject matter such as 1:72 aircraft or 1:10 alloy bicycles.</p>
        <p>Choose a few categories and scales rather than a long list of unrelated items. Our <a href="/categories">model catalog</a> and <a href="/compare/scales">scale comparison chart</a> can help you shortlist. For example, combine <a href="/categories/aircraft">aircraft</a> with <a href="/categories/helicopter">helicopters</a>, or build a construction theme with <a href="/categories/truck">trucks</a> and <a href="/categories/excavator">excavators</a>.</p>

        <h2>2. Confirm MOQ, carton packing, and pricing</h2>
        <p>Wholesale prices only make sense alongside minimum order quantities and carton data. On Thriving Elephant, curated lines start at 1 carton per item with published carton quantities and weights. Other catalog listings show a reference MOQ in pieces and a reference USD unit price; carton packing is confirmed in the quote.</p>
        <p>Always ask for the carton quantity, carton dimensions, gross weight, and net weight before finalising an order. These figures drive freight cost and warehouse planning. Review our <a href="/pricing">pricing and MOQ page</a> for worked examples.</p>

        <h2>3. Order samples and check quality</h2>
        <p>Samples are the cheapest way to catch problems before bulk production. Check the model's scale, paint and decal finish, moving parts, lights and sound functions, and retail packaging. For new wholesale buyers, we offer 6 free sample pieces — samples are free and the buyer pays shipping only, after registering an account with email verification.</p>
        <p>Compare the sample against the product page and your buyer requirements. If something needs to change for a custom order, raise it before approving production.</p>

        <h2>4. Prepare compliance documentation</h2>
        <p>Toy requirements vary by destination market. Depending on the product and market, buyers may need documentation for standards such as EN71 (Europe), ASTM F963 (US), and CPSIA (US). We coordinate testing documentation with our manufacturing partners where required for your target market. Confirm the exact standards and documentation scope for your products before production or shipment.</p>
        <p>For branded or licensed designs, obtain written authorization from the rights holder before production. Our <a href="/oem-odm">OEM/ODM page</a> explains how custom branding and packaging are handled.</p>

        <h2>5. Plan packaging and cartons</h2>
        <p>Packaging affects both shelf appeal and freight. Window boxes show the model and suit retail displays; closed boxes and display boxes can reduce damage in transit or support gift programs. Even when using standard packaging, confirm the inner-box quantity per carton and whether assortments are mixed by colour or model.</p>
        <p>For private-label or custom programs, discuss logo placement, barcode labels, insert cards, and carton marks early so they are included in the quotation and sample.</p>

        <h2>6. Estimate freight and choose shipping terms</h2>
        <p>For US deliveries, our cart shows a DDP reference estimate by ZIP code. Chargeable weight is the greater of actual carton gross weight and volumetric weight (L × W × H cm ÷ 5000). Remote or extended ZIP codes can carry an additional surcharge, and non-standard destinations may need a separate quote.</p>
        <p>For destinations outside the quoted service, confirm Incoterms, duties, and customs responsibility before ordering. See the <a href="/shipping-policy">Shipping Policy</a> for details.</p>

        <h2>7. Place the order and inspect on arrival</h2>
        <p>After confirming the proforma details — models, quantities, prices, packing, lead time, and shipping — production or picking begins. Inspect cartons on arrival when possible. If there is visible damage, a shortage, or incorrect goods, keep the packaging and contact the supplier within 7 days with photos so the issue can be reviewed. Our <a href="/refund-policy">Refund Policy</a> explains the process.</p>

        <h2>Ready-made or OEM/ODM?</h2>
        <p>Ready-made models are the fastest way to start: choose from the existing catalog, order from 1 carton on curated lines, and mix SKUs. OEM/ODM is better when you need custom colours, livery, logo, or packaging that is not available off the shelf. Many buyers start with a small ready-made assortment and move to a custom program once a model type proves popular.</p>

        <h2>Sourcing checklist</h2>
        <div class="table-wrap">
          <table class="spec-table compare-table">
            <caption class="visually-hidden">Wholesale diecast toy sourcing checklist</caption>
            <thead><tr><th scope="col">Step</th><th scope="col">What to confirm</th><th scope="col">Thriving Elephant resource</th></tr></thead>
            <tbody>
${checklistRows.map((r) => `              <tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("\n")}
            </tbody>
          </table>
        </div>

        <div class="card value-card" style="margin-top:2rem;">
          <h3 style="margin-top:0;">Get a tailored quote</h3>
          <p>Send us your target models, quantities, destination country, and packaging needs. We will reply with pricing, MOQ, packing, and next steps.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/#quote">Request a Quote</a>
            <a class="btn btn-secondary" href="/pricing">See Pricing &amp; MOQ</a>
            <a class="btn btn-secondary" href="/about">About Thriving Elephant</a>
          </div>
        </div>
      </div>
    </section>`;
    const jsonLd = [
      organizationJsonLd(),
      articleJsonLd({
        path: pathUrl,
        headline: "How to Source Wholesale Diecast & Alloy Toys from China",
        description,
        image: "/images/hk-toys-fair-2027.jpg",
        datePublished: "2026-12-21",
        dateModified: "2026-12-21",
      }),
      breadcrumbJsonLd(crumbs),
    ];
    write(
      "guides/wholesale-diecast-toys-sourcing-guide.html",
      pageHtml({ title, description, canonicalPath: pathUrl, ogType: "article", jsonLd, activeNav: "categories", main, stats })
    );
  }
}

/* --------------------------------------------------------------------- Hubs */

function buildHubs(all, stats) {
  for (const category of stats.hubCategories) {
    const copy = CATEGORY_HUB_COPY[category];
    if (!copy) continue;
    const slug = slugify(category);
    const pathUrl = `/categories/${slug}`;
    const items = all.filter((p) => p.category === category);
    const title = `${copy.title} – Wholesale Diecast & Alloy | Thriving Elephant`;
    const description = `Wholesale ${category.toLowerCase()} diecast & alloy models by Thriving Elephant: ${items.length} models listed, plus reference prices, MOQs, and OEM/ODM options.`;
    const crumbs = [
      { name: "Home", path: "/" },
      { name: "Model Categories", path: "/categories" },
      { name: copy.title, path: pathUrl },
    ];
    const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Category Hub · ${esc(category)}</span>
        <h1>${esc(copy.h1)}</h1>
        <p>${esc(copy.blurb)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/categories?category=${encodeURIComponent(category)}">Filter in Full Catalog</a>
          <a class="btn btn-secondary" href="/#quote">Request a Quote</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="align-items:start;">
          ${hubStatsCard(items)}
          <div class="card value-card">
            <h2 style="margin-top:0;">Buying Notes for ${esc(category)} Models</h2>
            <ul class="plain-list">
              ${copy.notes.map((n) => `<li>${esc(n)}</li>`).join("\n              ")}
            </ul>
            <p class="form-note">Reference prices and MOQs are shown on each product page. Confirm carton packing, lead time, and freight in your quote. See <a href="/pricing">pricing &amp; MOQ</a> or <a href="/compare/scales">compare scales</a>.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <span class="eyebrow">${items.length} ${esc(category)} Models</span>
        <h2>Browse wholesale ${esc(category.toLowerCase())} models</h2>
        <p class="section-subtitle">Every product links to a static detail page with reference price, MOQ, specifications, and related models. Add items to the cart or request a combined quote.</p>
        ${cardsGrid(items)}
      </div>
    </section>`;

    const jsonLd = [
      organizationJsonLd(),
      ...collectionJsonLd({
        path: pathUrl,
        name: copy.h1,
        description: copy.blurb,
        items,
        crumbs,
      }),
    ];
    write(
      `categories/${slug}.html`,
      pageHtml({ title, description, canonicalPath: pathUrl, jsonLd, activeNav: "categories", main, stats })
    );
  }

  for (const [scale, copy] of Object.entries(SCALE_HUB_COPY)) {
    const pathUrl = `/scales/${copy.slug}`;
    const items = all.filter((p) => p.scale === scale);
    if (!items.length) continue;
    const title = copy.title;
    const description = `Wholesale ${scale} scale diecast & alloy models by Thriving Elephant: ${items.length} models listed, with reference prices, MOQs, and factory-direct quotes.`;
    const crumbs = [
      { name: "Home", path: "/" },
      { name: "Compare Model Scales", path: "/compare/scales" },
      { name: `${scale} Scale Models`, path: pathUrl },
    ];
    const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Scale Hub · ${esc(scale)}</span>
        <h1>${esc(copy.h1)}</h1>
        <p>${esc(copy.blurb)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/categories?scale=${encodeURIComponent(scale)}">Filter in Full Catalog</a>
          <a class="btn btn-secondary" href="/compare/scales">Compare All Scales</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="align-items:start;">
          ${hubStatsCard(items)}
          <div class="card value-card">
            <h2 style="margin-top:0;">Buying Notes for ${esc(scale)} Models</h2>
            <ul class="plain-list">
              ${copy.notes.map((n) => `<li>${esc(n)}</li>`).join("\n              ")}
            </ul>
            <p class="form-note">Reference prices and MOQs are shown on each product page. Confirm carton packing, lead time, and freight in your quote. Read the <a href="/guides/diecast-model-scales-guide">diecast scales guide</a> for help mixing scales.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <span class="eyebrow">${items.length} Models in ${esc(scale)} Scale</span>
        <h2>Browse ${esc(scale)} scale diecast &amp; alloy models</h2>
        <p class="section-subtitle">Each listing links to a static product page with reference price, MOQ, specifications, and related models. Mix SKUs or request a combined quote.</p>
        ${cardsGrid(items)}
      </div>
    </section>`;

    const jsonLd = [
      organizationJsonLd(),
      ...collectionJsonLd({
        path: pathUrl,
        name: copy.h1,
        description: copy.blurb,
        items,
        crumbs,
      }),
    ];
    write(
      `scales/${copy.slug}.html`,
      pageHtml({ title, description, canonicalPath: pathUrl, jsonLd, activeNav: "categories", main, stats })
    );
  }
}

/* ---------------------------------------------------------------- Policies */

const POLICY_FILES = [
  { file: "privacy-policy.html", slug: "privacy-policy" },
  { file: "terms-of-service.html", slug: "terms-of-service" },
  { file: "refund-policy.html", slug: "refund-policy" },
  { file: "shipping-policy.html", slug: "shipping-policy" },
];

function buildPolicies(stats) {
  for (const item of POLICY_FILES) {
    const file = path.join(SITE_DIR, item.file);
    if (!fs.existsSync(file)) continue;
    const old = fs.readFileSync(file, "utf8");
    const h1 = (old.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
    const updated = (old.match(/<p>Last updated:\s*([\s\S]*?)<\/p>/) || [])[1];
    const title = (old.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || `${item.slug} | Thriving Elephant`;
    const description =
      (old.match(/<meta name="description" content="([\s\S]*?)"\s*\/?>/) || [])[1] ||
      `Thriving Elephant ${item.slug.replace(/-/g, " ")}.`;
    const contentMatch = old.match(/<div class="container policy-content">([\s\S]*?)<\/div>\s*<\/section>/);
    const content = contentMatch ? contentMatch[1].trim() : "";
    if (!content) {
      console.warn(`Policy content not found in ${item.file}; skipping.`);
      continue;
    }
    const pathUrl = `/${item.slug}`;
    const crumbs = [
      { name: "Home", path: "/" },
      { name: h1 || item.slug, path: pathUrl },
    ];
    const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">Legal &amp; Policies</span>
        <h1>${h1 || item.slug}</h1>
        <p>Last updated: ${updated || "April 9, 2026"}</p>
      </div>
    </section>
    <section class="section">
      <div class="container policy-content">
${content}
      </div>
    </section>`;
    const jsonLd = [
      webpageJsonLd({
        type: "WebPage",
        path: pathUrl,
        name: h1 || item.slug,
        description,
      }),
      breadcrumbJsonLd(crumbs),
    ];
    write(
      item.file,
      pageHtml({
        title,
        description,
        canonicalPath: pathUrl,
        jsonLd,
        activeNav: undefined,
        main,
        stats,
      })
    );
  }
}

function buildContentPages() {
  const all = getAllProducts();
  const stats = getStats(all);
  buildAbout(all, stats);
  buildPricing(all, stats);
  buildCompareScales(all, stats);
  buildGuides(all, stats);
  buildHubs(all, stats);
  buildPolicies(stats);
  console.log(
    `Generated content pages: about, pricing, compare/scales, 2 guides, ${stats.hubCategories.length} category hubs, ${Object.keys(SCALE_HUB_COPY).length} scale hubs, ${POLICY_FILES.length} policy pages`
  );
}

module.exports = { buildContentPages };

if (require.main === module) {
  buildContentPages();
}
