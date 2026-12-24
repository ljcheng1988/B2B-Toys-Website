/**
 * Thriving Elephant – Cloudflare Worker front door for the static site.
 *
 * The static files live in ./site and are served through the ASSETS binding.
 * This Worker only applies the permanent redirects that keep one canonical
 * URL per page, then hands everything else to ASSETS.
 *
 *  1. /products/alibaba[.html]?id=<number> -> 301 /products/alibaba-<number>
 *     (legacy dynamic product URL; missing/invalid id -> 301 /categories).
 *     Note: site/products/alibaba.html is a generic noindex redirect stub,
 *     NOT a duplicate of any single product page (e.g. alibaba-1600388457374).
 *     Never map no-id requests to one arbitrary SKU.
 *  2. /<path>.html                   -> 301 /<path> (clean URL, query kept)
 *  3. /<path>/                       -> 301 /<path> (no trailing slash)
 *  4. thrivingelephant.xyz/* and www.thrivingelephant.com/* -> 301 apex
 *  5. http://...                     -> 301 https://...
 *  6. everything else                -> static assets in ./site
 */
const APEX = "https://thrivingelephant.com";
const LEGACY_HOSTS = new Set(["thrivingelephant.xyz", "www.thrivingelephant.xyz"]);

function redirect(target) {
  return new Response(null, {
    status: 301,
    headers: {
      Location: target,
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export default {
  async fetch(request, env) {
    const requestUrl = new URL(request.url);
    const host = requestUrl.hostname.toLowerCase();
    const path = requestUrl.pathname;
    const search = requestUrl.search;

    // 1. Legacy Alibaba catalog detail page (also covers /products/alibaba.html?id=)
    //    Keep ?id= routing intact; no-id / bare .html is a generic stub -> /categories.
    if (/^\/products\/alibaba(?:\.html)?\/?$/i.test(path)) {
      const id = requestUrl.searchParams.get("id") || "";
      if (/^\d+$/.test(id)) return redirect(`${APEX}/products/alibaba-${id}`);
      return redirect(`${APEX}/categories`);
    }

    // 2. Legacy .html URLs -> clean URLs
    if (/\.html$/i.test(path)) {
      let clean = path.replace(/\/index\.html$/i, "").replace(/\.html$/i, "");
      if (clean.length > 1) clean = clean.replace(/\/+$/, "");
      if (!clean || clean === "/index") clean = "/";
      return redirect(APEX + clean + search);
    }

    // 3. Trailing slash on content pages -> no trailing slash
    if (path.length > 1 && path.endsWith("/")) {
      const clean = path.replace(/\/+$/, "") || "/";
      return redirect(APEX + clean + search);
    }

    // 4. Old .xyz domain (apex or www) and www of the new domain -> apex
    if (LEGACY_HOSTS.has(host) || host === "www.thrivingelephant.com") {
      return redirect(APEX + path + search);
    }

    // 5. Plain http -> https (Cloudflare may not enforce it on every hostname)
    if (requestUrl.protocol !== "https:") {
      return redirect("https://" + requestUrl.host + path + search);
    }

    // 6. Static assets in ./site (also serves workers.dev previews)
    const response = await env.ASSETS.fetch(request);

    // Long browser cache for media (images, fonts). HTML and CSS/JS keep the
    // default revalidation so a deploy is visible immediately. Cloudflare's
    // edge cache is unaffected; this only saves repeat visitors round-trips.
    if (response.status === 200 && request.method === "GET" && /^\/(images|fonts)\//.test(path)) {
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
      return new Response(response.body, { status: 200, statusText: response.statusText, headers });
    }

    return response;
  },
};
