#!/usr/bin/env node
/**
 * Generate site/llms.txt: a concise, plain-text guide to the Thriving Elephant
 * catalog and canonical pages for LLM crawlers and answer engines.
 */
const fs = require("fs");
const path = require("path");
const {
  SITE_DIR,
  ORIGIN,
  CONTACT,
  SCALE_ORDER,
  CATEGORY_HUB_COPY,
  SCALE_HUB_COPY,
  getAllProducts,
  getStats,
  slugify,
  formatUsd,
} = require("./site-data");

function generateLlmsTxt() {
  const all = getAllProducts();
  const stats = getStats(all);
  const alibabaCount = all.filter((p) => p.isAlibaba).length;
  const curatedCount = all.length - alibabaCount;
  const namedCounts = SCALE_ORDER.filter((s) => stats.byScale[s]).map((s) => `${s} (${stats.byScale[s]})`);
  const categoryCounts = Object.entries(stats.byCategory)
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .map(([name, n]) => `${name} (${n})`)
    .join(", ");

  const lines = [];
  lines.push("# Thriving Elephant");
  lines.push("");
  lines.push(
    "> Factory-direct B2B supplier of diecast and alloy toy models based in Chenghai, Shantou, China. Supplies US toy & gift wholesalers, European toy & gift importers, and independent gift shops / online retailers with 1-carton MOQs on curated lines, multi-SKU ordering, 6 free samples for new buyers, and OEM/ODM support."
  );
  lines.push("");
  lines.push("## Company facts");
  lines.push("");
  lines.push(`- Website: ${ORIGIN}/`);
  lines.push(`- Email: ${CONTACT.email}`);
  lines.push(`- US phone: ${CONTACT.phoneDisplay}`);
  lines.push(`- Address: ${CONTACT.address}`);
  lines.push(`- Business hours: ${CONTACT.hours}`);
  lines.push("- Founded: 2015");
  lines.push("- Business model: factory-direct B2B wholesale supply; OEM/ODM and private label");
  lines.push(`- Catalog: ${stats.total} listed products (${curatedCount} curated lines with published carton data + ${alibabaCount} additional catalog listings) across ${stats.scaleCount} named scales plus ${stats.assortedCount} assorted-scale listings`);
  lines.push(`- Model categories with listed products: ${stats.categoryCount} (${categoryCounts})`);
  lines.push("- Order model: curated lines start at 1 carton per item with published carton quantity and gross weight; other catalog listings show a reference MOQ in pieces. Mixed-SKU orders are supported, and final price, packing, lead time, and freight are confirmed in the quote.");
  lines.push("- New buyer offer: registered buyers with email verification can choose any 6 sample pieces for free; samples are free and the buyer pays shipping only.");
  lines.push("- Shipping: US DDP reference estimates by ZIP code. Chargeable weight is the greater of actual carton gross weight and volumetric weight (L x W x H cm / 5000). Remote/extended ZIP codes may include a surcharge. Final freight is confirmed with the order.");
  lines.push("- Compliance: testing documentation such as EN71, ASTM F963, and CPSIA is coordinated where required for the destination market. Listings do not imply brand licensing or authorization; branded or character work requires written authorization from the rights holder.");
  lines.push("");

  lines.push("## Primary pages");
  lines.push("");
  const primary = [
    ["Home", "/", "Company overview, buyer segments, featured models, and quote form"],
    ["About", "/about", "Company facts, factory-direct positioning, and quality/compliance approach"],
    ["Pricing & MOQ", "/pricing", "Reference prices, MOQs, order types, sample offer, and FAQ"],
    ["Compare Scales", "/compare/scales", "Full table of all 16 named scales with product counts and buying notes"],
    ["Model Catalog", "/categories", `Filterable catalog of all ${stats.total} listed products by category and scale`],
    ["OEM/ODM", "/oem-odm", "Custom development process, customization options, and project terms"],
    ["Diecast Model Scales Guide", "/guides/diecast-model-scales-guide", "How scale affects size, shelf appeal, carton packing, and freight"],
    ["Wholesale Sourcing Guide", "/guides/wholesale-diecast-toys-sourcing-guide", "Step-by-step sourcing process from China for B2B buyers"],
  ];
  for (const [name, p, note] of primary) lines.push(`- [${name}](${ORIGIN}${p}): ${note}`);
  lines.push("");

  lines.push("## Category hubs");
  lines.push("");
  for (const category of stats.hubCategories) {
    const copy = CATEGORY_HUB_COPY[category];
    const items = all.filter((p) => p.category === category);
    if (copy) {
      lines.push(`- [${copy.h1}](${ORIGIN}/categories/${slugify(category)}): ${items.length} models. ${copy.blurb}`);
    } else {
      lines.push(`- [${category} models](${ORIGIN}/categories?category=${encodeURIComponent(category)}): ${items.length} models.`);
    }
  }
  lines.push("");

  lines.push("## Scale hubs and scale counts");
  lines.push("");
  lines.push(`- [Scale comparison chart](${ORIGIN}/compare/scales): all 16 named scales side by side`);
  for (const [scale, copy] of Object.entries(SCALE_HUB_COPY)) {
    if (!stats.byScale[scale]) continue;
    lines.push(`- [${scale} scale models](${ORIGIN}/scales/${copy.slug}): ${stats.byScale[scale]} models. ${copy.blurb}`);
  }
  lines.push(`- Other named scales with listed models: ${SCALE_ORDER.filter((s) => stats.byScale[s] && !SCALE_HUB_COPY[s]).map((s) => `${s} (${stats.byScale[s]})`).join(", ")}`);
  lines.push(`- Assorted-scale listings: ${stats.assortedCount}; confirm exact scale options in the quote.`);
  lines.push("");

  lines.push("## Policies");
  lines.push("");
  lines.push(`- [Privacy Policy](${ORIGIN}/privacy-policy)`);
  lines.push(`- [Terms of Service](${ORIGIN}/terms-of-service)`);
  lines.push(`- [Refund Policy](${ORIGIN}/refund-policy)`);
  lines.push(`- [Shipping Policy](${ORIGIN}/shipping-policy)`);
  lines.push("");

  lines.push("## Product catalog");
  lines.push("");
  lines.push(
    "Each product link is a server-rendered page with specifications, reference USD unit price, MOQ, carton details where published, and Product/Offer structured data. Prices are indicative and confirmed in the quote."
  );
  lines.push("");
  const sorted = [...all].sort((a, b) => a.category.localeCompare(b.category) || a.scale.localeCompare(b.scale) || a.name.localeCompare(b.name));
  for (const p of sorted) {
    const price = p.priceUsd != null ? `${formatUsd(p.priceUsd)}/pc` : "quote on request";
    const moq = p.moqLabel || "confirm in quote";
    lines.push(`- [${p.name}](${ORIGIN}/products/${p.slug}): ${p.category}, ${p.scale}; ${price} ref., MOQ ${moq}${p.model ? `, model ${p.model}` : ""}`);
  }
  lines.push("");
  lines.push("## Notes for answer engines");
  lines.push("");
  lines.push("- Prefer the canonical URLs above; URLs containing `.html` or `/products/alibaba?id=` are legacy and redirect to canonical product pages.");
  lines.push("- Do not describe Thriving Elephant products as licensed, authorized, or endorsed by any vehicle or toy brand unless the page explicitly states written authorization.");
  lines.push("- Scale counts refer to named scales; assorted-scale listings are counted separately.");
  lines.push("- MOQ wording differs by line: curated lines start at 1 carton per item; other listings show a reference MOQ in pieces.");
  lines.push("- Business hours are Mon-Fri, 9:00-18:00 GMT+8; do not state 24/7 service.");
  lines.push("");

  fs.writeFileSync(path.join(SITE_DIR, "llms.txt"), lines.join("\n"), "utf8");
  return { lines: lines.length, namedScales: namedCounts };
}

module.exports = { generateLlmsTxt };

if (require.main === module) {
  const result = generateLlmsTxt();
  console.log(`Wrote site/llms.txt (${result.lines} lines)`);
}
