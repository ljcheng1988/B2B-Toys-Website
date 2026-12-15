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
const files = [
  "alibaba-descriptions-partial.json",
  "alibaba-descriptions-rest.json",
  "alibaba-descriptions-final.json",
  "alibaba-descriptions-checkpoint.json",
  "alibaba-descriptions-verified.json"
];
const out = {};
for (const f of files) {
  const p = path.join(DIR, f);
  if (!fs.existsSync(p)) continue;
  const d = JSON.parse(fs.readFileSync(p, "utf8"));
  for (const [id, rec] of Object.entries(d.products || {})) {
    // prefer a record with a description
    if (!out[id] || (rec.description && !out[id].description)) out[id] = rec;
  }
}
let ok = 0, noBlock = 0, noDesc = 0, otherErr = 0;
Object.values(out).forEach((rec) => {
  if (rec.description) ok++;
  else if (rec.status === "no description" || rec.error === "empty productDescription" || rec.error === "no block" || rec.status === "blocked") noDesc++;
  else otherErr++;
});
const all = JSON.parse(fs.readFileSync(path.join(DIR, "alibaba-all-products-2026-12-15.json"), "utf8"));
const missing = all.products.filter(p => !out[String(p.id)]).map(p => String(p.id));
const final = {
  generatedAt: new Date().toISOString(),
  totalProducts: all.products.length,
  withDescription: ok,
  noDescription: noDesc,
  noDescriptionBlock: noBlock,
  otherErrors: otherErr,
  stillMissing: missing.length,
  note: "Description text and image URLs from public Alibaba product detail pages. 'no block' means the product page had no rich-text productDescription section.",
  products: out
};
fs.writeFileSync(path.join(DIR, "alibaba-product-descriptions.json"), JSON.stringify(final, null, 2), "utf8");
console.log(`Merged ${Object.keys(out).length} records: ${ok} with descriptions, ${noDesc} without, ${otherErr} errors, ${missing.length} missing`);
