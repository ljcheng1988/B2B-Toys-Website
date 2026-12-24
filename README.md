# Thriving Elephant - Diecast & Alloy Toy Website

A B2B website for `thrivingelephant.com`, focused on diecast and alloy toy models for US toy & gift wholesalers, European importers, and independent retailers.

## Live deployment

The live site is the static build in `site/`, deployed as a Cloudflare Worker with static assets (`wrangler.jsonc`, `assets.directory: "./site"`).

- Worker URL: `https://b2b-toys-website.ljforever1314.workers.dev`
- Custom domain: `thrivingelephant.com`

Deploy with:

```bash
npx wrangler deploy
```

`npm run build` is a no-op so Cloudflare never runs a Next.js/OpenNext build. The Next.js source in `src/` is kept for future development (`npm run build:next`).

## Deploy verification & RUM hygiene

Post-deploy browser checks **must** run against the Worker preview host, not the production domain:

- Preview (RUM-safe): `https://b2b-toys-website.ljforever1314.workers.dev` — different host, so pageviews are not counted under the `thrivingelephant.xyz` / `thrivingelephant.com` Cloudflare Web Analytics `siteTag`.
- Do **not** browse `thrivingelephant.xyz` or `thrivingelephant.com` in a browser from the TW/HK VPN; those self-visits inflate daily RUM baselines (12-23 deploy verification produced HK 7 PV / 0 visits and TW 8 PV / 8 visits).
- Production domain checks are limited to HTTP-level `fetch` / `curl` (301 targets, canonical, sitemap, `llms.txt`), which do not execute RUM JavaScript and therefore do not generate pageviews.
- Run `node scripts/verify-deploy.js` after a deploy: it checks the preview host and performs HTTP-only checks on production.
## Catalog structure

- **40 model categories**: Aircraft, Ambulance, ATV, Bicycle, Bus, Car, Cold Planer, Combine, Concrete Mixer, Dozer, Excavator, Fire Department, Forklift, Funny Car & Dragster, Grader, Grain Cart, Helicopter, Limousine, Loader, Military, Mobile Crane, Motorcycle, Muscle & Hot Rod, Pace & Safety Cars, Police Department, Road Roller, RV, Scooter, Scraper, Ships & Boats, Spacecraft, Submarine, Tanks And AFV's, Taxi, Tractor, Trailer, Truck, UTV & SUV, Van, Wagon
- **6 scales**: 1:6, 1:12, 1:16, 1:18, 1:24, 1:32
- **Order model**: 1-carton minimum per item, small-batch and multi-SKU purchasing
- **Services**: factory-direct supply, supply chain coordination, OEM/ODM and private label

## Site features

- Hero and positioning for the diecast B2B offer
- Searchable grid of all 40 categories; clicking a category pre-fills the inquiry form
- Scale section (1:6 to 1:32); clicking a scale pre-fills the inquiry form
- Featured model cards with scale, category, and 1-carton MOQ
- Capabilities, buyer segments, about/quality, contact details
- Quote form that opens a pre-filled email to `thrivingelephant@gmail.com` (no backend required)

## Static site files

- `site/index.html` - all page content (sections, 40 category cards, scales, products, form)
- `site/styles.css` - layout and component styles
- `site/script.js` - category search, category/scale prefill, quote form mailto
- `site/favicon.svg` - site icon

## Important compliance note

- **No product licenses/authorizations:** All products currently listed on this website are **not licensed/authorized** (no brand/IP authorization). Do not present them as licensed products. Before using branded names, likenesses, logos, or packaging in marketing or sales, confirm licensing/authorization status and obtain written permission where required.

## Contact details

- Email: `thrivingelephant@gmail.com`
- US phone: `+1 (650) 695-1997`
- Address: Lian Dong Road, Chenghai District, Shantou City, Guangdong, China 515800
- Hours: Mon-Fri, 9:00-18:00 (GMT+8)

## Next.js source (not currently deployed)

- `src/app/page.tsx` - home page
- `src/app/products/` and `src/components/ProductsCatalog.tsx` - catalog and filters
- `src/data/products.ts` - product data, 40 categories, 6 scales
- `src/app/about/page.tsx`, `src/app/contact/page.tsx` - company and contact pages
- `src/components/QuoteForm.tsx` - inquiry form (logs submissions; connect to an API/CRM for production use)

## Customization checklist

1. Replace placeholder product images in `public/images/` with real product photography.
2. Adjust the featured model cards and product data with real SKUs, MOQs, and lead times.
3. Connect the quote form to an API route, form backend, or CRM if email-only inquiries are not enough.
4. Add privacy policy and terms pages for target markets.
