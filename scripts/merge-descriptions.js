/*
 * Merge the partial and remaining description exports into one file.
 * Input:  data/backup/alibaba-descriptions-partial.json
 *         data/backup/alibaba-descriptions-rest.json
 * Output: data/backup/alibaba-product-descriptions.json
 * Run: node scripts/merge-descriptions.js
 */
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "data", "backup");
const files = ["alibaba-descriptions-partial.json", "alibaba-descriptions-rest.json"];
const out = {};
let ok = 0, noBlock = 0, otherErr = 0;
for (const f of files) {
  const p = path.join(DIR, f);
  if (!fs.existsSync(p)) continue;
  const d = JSON.parse(fs.readFileSync(p, "utf8"));
  for (const [id, rec] of Object.entries(d.products || {})) {
    if (rec.description) ok++;
    else if (rec.error === "no block") noBlock++;
    else otherErr++;
    // prefer a record with a description
    if (!out[id] || (rec.description && !out[id].description)) out[id] = rec;
  }
}
const all = JSON.parse(fs.readFileSync(path.join(DIR, "alibaba-all-products-2026-12-15.json"), "utf8"));
const missing = all.products.filter(p => !out[String(p.id)]).map(p => String(p.id));
const final = {
  generatedAt: new Date().toISOString(),
  totalProducts: all.products.length,
  withDescription: ok,
  noDescriptionBlock: noBlock,
  otherErrors: otherErr,
  stillMissing: missing.length,
  note: "Description text and image URLs from public Alibaba product detail pages. 'no block' means the product page had no rich-text productDescription section.",
  products: out
};
fs.writeFileSync(path.join(DIR, "alibaba-product-descriptions.json"), JSON.stringify(final, null, 2), "utf8");
console.log(`Merged ${Object.keys(out).length} records: ${ok} with descriptions, ${noBlock} without, ${otherErr} errors, ${missing.length} missing`);
