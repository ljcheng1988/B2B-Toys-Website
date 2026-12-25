#!/usr/bin/env node
/**
 * Inject (or refresh) the GA4 gtag snippet in every static HTML page and keep
 * scripts/ga4.config.json in sync.
 *
 * Usage:
 *   node scripts/apply-ga4.js --id G-XXXXXXXXXX   # save ID + inject into all pages
 *   node scripts/apply-ga4.js                    # re-inject using saved ID
 *   node scripts/apply-ga4.js --check            # verify every page has the snippet
 */
const fs = require("fs");
const path = require("path");
const { CONFIG_PATH, getMeasurementId, isValidMeasurementId, ga4HeadSnippet } = require("./ga4");

const ROOT = path.resolve(__dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const START = "<!-- GA4:START -->";
const END = "<!-- GA4:END -->";

const args = process.argv.slice(2);
const idIndex = args.indexOf("--id");
if (idIndex !== -1) {
  const id = String(args[idIndex + 1] || "").trim();
  if (!isValidMeasurementId(id)) {
    console.error(`Invalid GA4 Measurement ID: "${id}" (expected G-XXXXXXXXXX)`);
    process.exit(1);
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify({ measurementId: id }, null, 2) + "\n", "utf8");
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.toLowerCase().endsWith(".html")) out.push(full);
  }
  return out;
}

const files = walk(SITE_DIR);
const id = getMeasurementId();

if (args.includes("--check")) {
  if (!isValidMeasurementId(id)) {
    console.error("No valid GA4 Measurement ID configured.");
    process.exit(1);
  }
  const missing = files.filter((file) => {
    const html = fs.readFileSync(file, "utf8");
    return !html.includes(START) || !html.includes(`gtag/js?id=${id}`) || !html.includes(`gtag('config', '${id}')`);
  });
  console.log(`Measurement ID: ${id}`);
  console.log(`Checked ${files.length} HTML files; missing/wrong snippet: ${missing.length}`);
  for (const m of missing) console.log("  - " + path.relative(ROOT, m));
  process.exit(missing.length ? 1 : 0);
}

const snippet = ga4HeadSnippet(id);
if (!snippet) {
  console.error("No valid GA4 Measurement ID configured. Run: node scripts/apply-ga4.js --id G-XXXXXXXXXX");
  process.exit(1);
}

let changed = 0;
for (const file of files) {
  let html = fs.readFileSync(file, "utf8");
  const nl = html.includes("\r\n") ? "\r\n" : "\n";
  const re = new RegExp(`[ \\t]*${START}[\\s\\S]*?${END}[ \\t]*(?:\\r?\\n)?`);
  html = html.replace(re, "");
  if (!/<\/head>/i.test(html)) {
    console.error("Missing </head>: " + path.relative(ROOT, file));
    process.exit(1);
  }
  const block = snippet.replace(/\n/g, nl);
  const next = html.replace(/<\/head>/i, () => `  ${block}${nl}</head>`);
  if (next !== html) {
    fs.writeFileSync(file, next, "utf8");
    changed += 1;
  }
}

console.log(`Applied GA4 (${id}) to ${changed} of ${files.length} HTML files.`);