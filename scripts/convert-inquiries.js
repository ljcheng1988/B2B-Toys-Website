/*
 * Convert the Alibaba inquiry-export .xlsx (inlineStr format) to CSV so the
 * customer data is readable without Excel and can be imported into any CRM.
 *
 * Input:  data/backup/alibaba-inquiries-2025-12-16_to_2026-12-15.xlsx
 * Output: data/backup/alibaba-inquiries-2025-12-16_to_2026-12-15.csv
 *
 * Run: node scripts/convert-inquiries.js
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const XLSX = path.join(ROOT, "data", "backup", "alibaba-inquiries-2025-12-16_to_2026-12-15.xlsx");
const CSV = path.join(ROOT, "data", "backup", "alibaba-inquiries-2025-12-16_to_2026-12-15.csv");

// Minimal ZIP reader via the central directory (handles data descriptors).
function readZipEntry(buf, name) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) break;
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOff = buf.readUInt32LE(pos + 42);
    const entryName = buf.slice(pos + 46, pos + 46 + nameLen).toString("utf8");
    if (entryName === name) {
      const lNameLen = buf.readUInt16LE(localOff + 26);
      const lExtraLen = buf.readUInt16LE(localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const raw = buf.slice(dataStart, dataStart + compSize);
      return method === 8 ? zlib.inflateRawSync(raw) : raw;
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function cellValue(xml) {
  const m = xml.match(/<t[^>]*>([\s\S]*?)<\/t>/);
  if (!m) return "";
  return m[1]
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}

function rowsFromSheet(xml) {
  const rows = [];
  const rowRe = /<row[^>]*>([\s\S]*?)<\/row>/g;
  let rm;
  while ((rm = rowRe.exec(xml))) {
    const cells = [];
    const cellRe = /<c[^>]*>([\s\S]*?)<\/c>/g;
    let cm;
    while ((cm = cellRe.exec(rm[1]))) cells.push(cellValue(cm[1]));
    rows.push(cells);
  }
  return rows;
}

function csvField(v) {
  const s = String(v == null ? "" : v).replace(/\r?\n/g, " ");
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function main() {
  const buf = fs.readFileSync(XLSX);
  const sheet = readZipEntry(buf, "xl/worksheets/sheet1.xml");
  if (!sheet) throw new Error("sheet1.xml not found in xlsx");
  const rows = rowsFromSheet(sheet.toString("utf8"));
  const csv = "\ufeff" + rows.map((r) => r.map(csvField).join(",")).join("\r\n") + "\r\n";
  fs.writeFileSync(CSV, csv, "utf8");
  console.log(`Wrote ${rows.length} rows (${rows.length - 1} inquiries) to ${path.basename(CSV)}`);
  console.log("Columns:", rows[0].join(", "));
}

try { main(); } catch (e) { console.error(e); process.exit(1); }
