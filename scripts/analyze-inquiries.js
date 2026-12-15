const fs = require("fs");
const path = require("path");
const file = path.resolve(__dirname, "..", "data", "backup", "alibaba-inquiries-2025-12-16_to_2026-12-15.csv");
const raw = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
const lines = raw.split(/\r?\n/).filter((l) => l.length);
const header = lines[0].split(",");
function parse(line) {
  const vals = []; let cur = ""; let quoted = false;
  for (const c of line) {
    if (c === '"') { quoted = !quoted; continue; }
    if (c === "," && !quoted) { vals.push(cur); cur = ""; } else cur += c;
  }
  vals.push(cur);
  return vals;
}
const rows = lines.slice(1).map(parse);
const nonNull = (k) => rows.filter((r) => {
  const v = r[header.indexOf(k)];
  return v && v !== "null" && v.trim();
}).length;
const countries = {};
rows.forEach((r) => { const c = r[header.indexOf("sender_country_id")] || "?"; countries[c] = (countries[c] || 0) + 1; });
console.log("total inquiries:", rows.length);
console.log("with email:", nonNull("sender_email"));
console.log("with company:", nonNull("sender_company"));
console.log("with phone:", nonNull("sender_phone_number"));
console.log("with first name:", nonNull("sender_first_name"));
console.log("top countries:", Object.entries(countries).sort((a, b) => b[1] - a[1]).slice(0, 12));
