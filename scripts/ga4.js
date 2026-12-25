/**
 * Shared GA4 (Google Analytics 4) configuration + <head> snippet.
 *
 * The Measurement ID lives in scripts/ga4.config.json so that every build
 * script and scripts/apply-ga4.js read the same value. Set it with:
 *
 *   node scripts/apply-ga4.js --id G-XXXXXXXXXX
 *
 * The snippet also exposes window.teTrack(name, params) which store.js and
 * script.js use for the key events (generate_lead, sign_up, purchase).
 */
const fs = require("fs");
const path = require("path");

const CONFIG_PATH = path.join(__dirname, "ga4.config.json");

function getMeasurementId() {
  if (process.env.GA4_MEASUREMENT_ID) return process.env.GA4_MEASUREMENT_ID.trim();
  try {
    return String(JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")).measurementId || "").trim();
  } catch (err) {
    return "";
  }
}

function isValidMeasurementId(id) {
  return /^G-[A-Z0-9]{6,}$/.test(String(id || ""));
}

function ga4HeadSnippet(id = getMeasurementId()) {
  if (!isValidMeasurementId(id)) return "";
  return `<!-- GA4:START -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${id}');
  window.teTrack = function (name, params) { if (typeof gtag === 'function') gtag('event', name, params || {}); };
</script>
<!-- GA4:END -->`;
}

module.exports = {
  CONFIG_PATH,
  getMeasurementId,
  isValidMeasurementId,
  ga4HeadSnippet,
};