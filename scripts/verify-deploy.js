/**
 * RUM-safe post-deploy verification for Thriving Elephant.
 *
 * Browser/visual checks must target the Worker preview host so they are NOT
 * counted in Cloudflare Web Analytics (RUM) under the production siteTag.
 * Production domain checks are HTTP-only (fetch, no JS execution -> no RUM PV).
 *
 * Usage: node scripts/verify-deploy.js
 */
const PREVIEW = process.env.TE_PREVIEW || "https://b2b-toys-website.ljforever1314.workers.dev";
const APEX = "https://thrivingelephant.com";

const checks = [];
const check = (name, ok, extra = "") => checks.push({ name, ok, extra });

async function get(url, redirect = "follow") {
  try {
    const r = await fetch(url, { redirect, cache: "no-store" });
    let body = "";
    try { body = await r.text(); } catch (_) {}
    return { status: r.status, loc: r.headers.get("location"), body };
  } catch (e) {
    return { status: 0, loc: "", body: "", error: e.message };
  }
}

(async () => {
  console.log(`RUM-safe verification | preview=${PREVIEW} | production=${APEX} (HTTP only)\n`);

  // 1. Preview host: same deployed assets, different host -> excluded from RUM siteTag
  const previewHome = await get(PREVIEW + "/");
  check("preview home 200", previewHome.status === 200, String(previewHome.status));
  check("preview H1 keyword", /<h1>Factory-Direct Diecast &amp; Alloy Models for US Toy Wholesalers &amp; Retailers<\/h1>/.test(previewHome.body));
  check("preview quick cats", /class="quick-cats"/.test(previewHome.body));
  check("preview canonical .com", previewHome.body.includes('<link rel="canonical" href="' + APEX + '/"'));

  const previewProduct = await get(PREVIEW + "/products/alibaba-1600388457374");
  check("preview product 200", previewProduct.status === 200, String(previewProduct.status));
  check("preview product canonical .com", previewProduct.body.includes('rel="canonical" href="' + APEX + '/products/alibaba-1600388457374"'));

  const previewSm = await get(PREVIEW + "/sitemap.xml");
  const locs = [...previewSm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  check("preview sitemap 106 .com", previewSm.status === 200 && locs.length === 106 && locs.every((l) => l.startsWith(APEX)), String(locs.length));

  // 2. Production host: HTTP-level redirects and canonical metadata only (no browser JS)
  const prodHome = await get(APEX + "/");
  check("prod home 200 + canonical", prodHome.status === 200 && prodHome.body.includes('<link rel="canonical" href="' + APEX + '/"'));

  const redirects = [
    ["https://thrivingelephant.xyz/about", APEX + "/about"],
    ["https://www.thrivingelephant.xyz/", APEX + "/"],
    ["https://www.thrivingelephant.com/about", APEX + "/about"],
    [APEX + "/about.html", APEX + "/about"],
    [APEX + "/products/alibaba?id=1600388457374", APEX + "/products/alibaba-1600388457374"],
    [APEX + "/products/alibaba.html?id=1600388457374", APEX + "/products/alibaba-1600388457374"],
    [APEX + "/products/alibaba.html", APEX + "/categories"],
    [APEX + "/products/alibaba", APEX + "/categories"],
  ];
  for (const [from, to] of redirects) {
    const r = await get(from, "manual");
    check(`301 ${from.replace("https://", "")}`, r.status === 301 && r.loc === to, `${r.status} ${r.loc}`);
  }

  let bad = 0;
  for (const c of checks) {
    if (!c.ok) bad++;
    console.log(`${c.ok ? "OK " : "BAD"} ${c.name}${c.extra ? " | " + c.extra : ""}`);
  }
  console.log(`\nBAD: ${bad}`);
  process.exit(bad ? 1 : 0);
})();
