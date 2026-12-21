/**
 * Thriving Elephant – Cloudflare Worker front door for the static site.
 *
 * The static files live in ./site and are served through the ASSETS binding.
 * This Worker only applies the permanent redirects that keep one canonical
 * URL per page, then hands everything else to ASSETS.
 *
 *  1. /products/alibaba?id=<number>  -> 301 /products/alibaba-<number>
 *     (legacy dynamic product URL; missing/invalid id -> 301 /categories)
 *  2. /<path>.html                   -> 301 /<path> (clean URL, query kept)
 *  3. /<path>/                       -> 301 /<path> (no trailing slash)
 *  4. www.thrivingelephant.xyz/*     -> 301 https://thrivingelephant.xyz/*
 *  5. everything else                -> static assets in ./site
 */
const APEX = "https://thrivingelephant.xyz";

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

    // 1. Legacy Alibaba catalog detail page: /products/alibaba?id=<number>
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

    // 4. www -> apex (path + query preserved)
    if (host === "www.thrivingelephant.xyz") {
      return redirect(APEX + path + search);
    }

    // 5. Static assets in ./site
    return env.ASSETS.fetch(request);
  },
};
