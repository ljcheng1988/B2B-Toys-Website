/**
 * Generate static product detail pages for all 83 catalog products (4 curated
 * + 79 Alibaba listings) so every product URL is server-rendered HTML with
 * unique title/meta, native tables, related product links and JSON-LD.
 */
const fs = require("fs");
const path = require("path");
const {
  SITE_DIR,
  ORIGIN,
  CONTACT,
  getCuratedProducts,
  getAlibabaProducts,
  getAllProducts,
  getStats,
  productHubFor,
  SCALE_HUB_COPY,
  metaDescriptionFor,
  formatUsd,
  formatNumber,
  esc,
  jsonLdScript,
  organizationJsonLd,
  productJsonLd,
  breadcrumbJsonLd,
  pageHtml,
} = require("./site-data");
const { imgAttrs } = require("./image-dims");

const CURATED_NOTES = {
  "gulf-toyota-pickup":
    "Alloy + ABS, pullback action, lights & music, opening doors. Window box packaging.",
  "ducati-pullback-motorcycle":
    "Alloy + ABS, pullback forward drive, lights and sound, window box packaging.",
  "kawasaki-inertia-motorcycle":
    "Alloy + ABS, inertia forward drive, LED lights, 3 colours mixed per carton.",
  "water-bird-inertia-motorcycle":
    "Alloy + ABS, inertia forward drive, LED lights, green / red / blue mixed per carton.",
};

const PRODUCTS_DIR = path.join(SITE_DIR, "products");

function productNote(p) {
  return p.note || CURATED_NOTES[p.slug] || "";
}

function scaleDisplay(p) {
  return p.scale === "Assorted" ? "Assorted" : p.scale;
}

function tableHtml(rows, caption) {
  const body = rows
    .map(([k, v]) => `        <tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join("\n");
  return `      <table class="spec-table">
        <caption class="visually-hidden">${esc(caption)}</caption>
        <tbody>
${body}
        </tbody>
      </table>`;
}

function specRows(p) {
  const rows = [];
  rows.push(["Scale", p.scale === "Assorted" ? "Assorted (confirm scale options in quote)" : p.scale]);
  rows.push(["Category", p.category]);
  if (p.group) rows.push(["Series", String(p.group).replace(/\s*>\s*/g, " / ")]);
  if (p.model) rows.push(["Model", p.model]);
  if (p.specs && p.specs.length) {
    for (const [k, v] of p.specs) rows.push([k, v]);
  }
  rows.push(["Reference Unit Price", p.priceLabel]);
  if (!p.isAlibaba && p.cartonPriceLabel) rows.push(["Carton Reference Price", p.cartonPriceLabel]);
  rows.push(["MOQ", p.moqLabel]);
  rows.push(["Availability", p.status]);
  return rows;
}

function packingRows(p) {
  if (!p.isAlibaba && p.packing && p.packing.length) return p.packing;
  return [
    ["Carton Qty", "Confirmed in quote"],
    ["Outer Carton Size", "Confirmed in quote"],
    ["Gross Weight", "Confirmed in quote"],
    ["Reference MOQ", p.moqLabel],
  ];
}

function packingNote(p) {
  if (!p.isAlibaba && p.packing && p.packing.length) {
    return "Carton data is provided for shipping planning. Final packing can be adjusted for custom/OEM programs.";
  }
  return "Carton quantity, dimensions, and gross weight for this listing are confirmed with your quotation. Request a quote or add this model to your cart to start an inquiry.";
}

function productCardHtml(p) {
  const note = productNote(p);
  const moqShort = p.isAlibaba ? p.moqLabel : "1 carton";
  return `        <article class="card product">
          <a class="product-visual product-visual-photo" href="${p.href}">
            <span class="scale-tag">${esc(scaleDisplay(p))}</span>
            <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"${imgAttrs(p.image)} decoding="async" />
          </a>
          <span class="badge">${esc(p.category)}</span>
          <h3><a class="product-title-link" href="${p.href}">${esc(p.name)}</a></h3>
          <p>${esc(note)}</p>
          <div class="product-meta"><span>MOQ: ${esc(moqShort)}</span><a href="${p.href}">View Details</a></div>
          <button class="btn-add" type="button" data-add-to-cart data-slug="${esc(p.slug)}" data-name="${esc(p.name)}" data-image="${esc(p.image)}" data-scale="${esc(p.scale)}" data-category="${esc(p.category)}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Add to cart</button>
        </article>`;
}

function relatedProducts(p, all) {
  const others = all.filter((x) => x.slug !== p.slug);
  const sameCatSameScale = others.filter((x) => x.category === p.category && x.scale === p.scale);
  const sameCat = others.filter((x) => x.category === p.category && x.scale !== p.scale);
  const sameScale = others.filter((x) => x.category !== p.category && x.scale === p.scale);
  const rest = others.filter((x) => x.category !== p.category && x.scale !== p.scale);
  return [...sameCatSameScale, ...sameCat, ...sameScale, ...rest].slice(0, 4);
}

function breadcrumbNav(crumbs) {
  const parts = crumbs.map((c, i) => {
    if (i === crumbs.length - 1) {
      return `<span aria-current="page">${esc(c.name)}</span>`;
    }
    return `<a href="${esc(c.path)}">${esc(c.name)}</a>`;
  });
  return `<nav class="breadcrumb" aria-label="Breadcrumb">${parts.join('<span class="sep" aria-hidden="true">/</span>')}</nav>`;
}

function buildProductHtml(p, all, stats) {
  const hubPath = productHubFor(p.category, stats);
  const scaleHub = SCALE_HUB_COPY[p.scale];
  const scaleAction = scaleHub
    ? `\n            <a class="btn btn-secondary" href="/scales/${scaleHub.slug}">${esc(p.scale)} Scale Models</a>`
    : "";
  const categoryPath = hubPath || `/categories?category=${encodeURIComponent(p.category)}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Model Categories", path: "/categories" },
    { name: p.category, path: categoryPath },
    { name: p.name, path: `/products/${p.slug}` },
  ];
  // Duplicate listing names (different SKUs) get the model number in the title tag.
  const sharedName = p.model && all.some((x) => x.slug !== p.slug && x.name === p.name);
  const titleName = sharedName ? `${p.name} (${p.model})` : p.name;
  const brandedTitle = `${titleName} | Thriving Elephant`;
  const title = brandedTitle.length <= 75 ? brandedTitle : titleName;
  const description = metaDescriptionFor(p);
  const scaleText =
    p.scale === "Assorted" ? "Assorted scale" : `${p.scale} scale`;
  const summary = p.isAlibaba
    ? `Wholesale reference: ${p.priceLabel} · MOQ ${p.moqLabel}${p.model ? ` · Model ${p.model}` : ""}. ${scaleText} ${p.category.toLowerCase()} model supplied factory-direct from Chenghai, Shantou, China by Thriving Elephant.`
    : p.summary;

  const overview = p.isAlibaba
    ? p.overview
    : [
        ...p.overview,
      ];
  // Curated hero summary is already shown in the page hero; for Alibaba the
  // overview holds the generated narrative.
  const overviewHtml = overview.map((t) => `          <p>${esc(t)}</p>`).join("\n");

  const gallery = p.images && p.images.length > 1
    ? `        <div class="product-gallery card">
          <div class="gallery-main">
            <img id="main-image" src="${esc(p.image)}" alt="${esc(p.name)} - front view"${imgAttrs(p.image)} />
          </div>
          <div class="gallery-thumbs" aria-label="Product images">
${p.images
  .map(
    (img, i) =>
      `            <button class="thumb${i === 0 ? " active" : ""}" type="button" data-src="${esc(img)}" data-alt="${esc(p.name)} - view ${i + 1}">
              <img src="${esc(img)}" alt="${esc(p.name)} - thumbnail ${i + 1}" loading="lazy"${imgAttrs(img)} decoding="async" />
            </button>`
  )
  .join("\n")}
          </div>
        </div>`
    : `        <div class="product-gallery card">
          <div class="gallery-main">
            <img id="main-image" src="${esc(p.image)}" alt="${esc(p.name)} by Thriving Elephant"${imgAttrs(p.image)} />
          </div>
        </div>`;

  const quoteHref = `/?product=${encodeURIComponent(p.name)}&category=${encodeURIComponent(p.category)}&scale=${encodeURIComponent(p.scale)}#quote`;
  const emailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Inquiry - ${p.name}`)}`;
  const addAttrs = `data-add-to-cart data-slug="${esc(p.slug)}" data-name="${esc(p.name)}" data-image="${esc(p.image)}" data-scale="${esc(p.scale)}" data-category="${esc(p.category)}"`;

  const related = relatedProducts(p, all);
  const relatedHtml = related.map(productCardHtml).join("\n");
  const hubLink = hubPath
    ? `<a class="btn btn-secondary" href="${hubPath}">View all ${esc(p.category)} models</a>`
    : `<a class="btn btn-secondary" href="/categories?category=${encodeURIComponent(p.category)}">View all ${esc(p.category)} models</a>`;

  const main = `    <section class="page-hero">
      <div class="container">
        ${breadcrumbNav(crumbs)}
        <span class="eyebrow">${esc(p.category)} · ${esc(scaleText)}</span>
        <h1>${esc(p.name)}</h1>
        <p class="h1-brand">Wholesale Diecast &amp; Alloy Model by Thriving Elephant</p>
        <p>${esc(summary)}</p>
      </div>
    </section>

    <section class="section">
      <div class="container product-detail">
${gallery}

        <div class="product-info">
          <span class="badge">${esc(scaleDisplay(p))} · ${esc(p.category)}</span>
          <h2 class="subsection-title">Product Overview</h2>
${overviewHtml}

          <h2 class="subsection-title">Specifications &amp; Pricing</h2>
${tableHtml(specRows(p), `${p.name} specifications and reference pricing`)}

          <div class="hero-actions">
            <button class="btn btn-primary" type="button" ${addAttrs}>Add to Cart</button>
            <a class="btn btn-secondary" href="${quoteHref}">Request a Quote</a>
            <a class="btn btn-secondary" href="/categories">All Models</a>${scaleAction}
          </div>
          <p class="form-note">Prices shown are indicative USD unit prices. Add to cart or request a quote for final wholesale pricing, packing, and shipping.</p>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container grid grid-2" style="align-items: start;">
        <div class="card value-card">
          <h2 style="margin-top:0;">Packing &amp; Carton Details</h2>
${tableHtml(packingRows(p), `${p.name} packing and carton details`)}
          <p class="form-note" style="margin-top:1rem;">${esc(packingNote(p))}</p>
        </div>
        <div class="card value-card">
          <h2 style="margin-top:0;">B2B Supply Notes</h2>
          <ul class="plain-list">
            ${(p.isAlibaba
              ? [
                  "Factory-direct supply from Chenghai, Shantou, China with export coordination.",
                  "Reference unit price and MOQ are shown in USD and pieces; carton packing and lead time are confirmed in your quote.",
                  "Mix this SKU with other models and scales to build a multi-SKU assortment.",
                  "Custom colours, logo, and packaging can be quoted for OEM/ODM orders (subject to any required brand authorization).",
                ]
              : p.supplyNotes
            )
              .map((t) => `<li>${esc(t)}</li>`)
              .join("\n            ")}
          </ul>
          <div style="margin-top: 1.5rem;">
            <a class="btn btn-secondary" href="${esc(emailHref)}">Email This Product</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <span class="eyebrow">Related Models</span>
        <h2>Similar wholesale diecast &amp; alloy models</h2>
        <p class="section-subtitle">Explore more ${esc(p.category.toLowerCase())} models and complementary scales from the Thriving Elephant catalog.</p>
        <div class="grid grid-3">
${relatedHtml}
        </div>
        <div class="section-cta">
          ${hubLink}
          <a class="btn btn-secondary" href="/compare/scales">Compare Model Scales</a>
        </div>
      </div>
    </section>`;

  const jsonLd = [
    organizationJsonLd(),
    productJsonLd(p),
    breadcrumbJsonLd(crumbs),
  ];

  return pageHtml({
    title,
    description,
    canonicalPath: `/products/${p.slug}`,
    ogType: "product",
    ogImage: p.image,
    jsonLd,
    activeNav: "categories",
    main,
    stats,
  });
}

function buildProductPages() {
  const curated = getCuratedProducts();
  const alibaba = getAlibabaProducts();
  const all = [...curated, ...alibaba];
  const stats = getStats(all);
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });

  // site/products/alibaba.html is kept as a noindex legacy fallback for the
  // old ?id= URLs (and is rewritten by scripts/build-site.js).
  for (const p of all) {
    const page = buildProductHtml(p, all, stats);
    fs.writeFileSync(path.join(PRODUCTS_DIR, `${p.slug}.html`), page, "utf8");
  }
  console.log(`Generated ${all.length} static product pages in site/products/`);
  return { all, stats };
}

module.exports = { productCardHtml, productNote, buildProductPages, specRows, tableHtml, breadcrumbNav };

if (require.main === module) {
  buildProductPages();
}
