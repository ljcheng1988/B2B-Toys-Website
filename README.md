# Thriving Elephant — B2B Toy Website

A Next.js B2B toy website for `thrivingelephant.xyz`, designed for wholesale buyers, distributors, retailers, and OEM/ODM partners.

## What's included

- **Home page** — B2B value proposition, capabilities, featured products, and quick quote CTA
- **Product catalog** — filterable product grid with B2B details (MOQ, lead time, certifications)
- **Product detail pages** — per-product specs and inquiry form
- **About page** — company overview, values, quality/compliance, OEM/ODM capabilities
- **Contact / quote page** — contact details and B2B inquiry form
- **Responsive styling** — clean, mobile-friendly layout with custom CSS

## Tech stack

- Next.js 14 (App Router)
- React 18
- TypeScript

## Project structure

```text
thrivingelephant-site/
  public/
    images/           # Product placeholder SVGs
  src/
    app/
      about/
      contact/
      products/
        [slug]/
      globals.css
      layout.tsx
      page.tsx
    components/
      ProductCard.tsx
      ProductsCatalog.tsx
      QuoteForm.tsx
      SiteFooter.tsx
      SiteHeader.tsx
    data/
      products.ts     # Product catalog data
```

## Local development

> This environment did not have Node.js/npm available during generation. Install Node.js 18+ first.

```bash
cd thrivingelephant-site
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm start
```

## Customize before launch

1. **Company/contact details** — configured in `site/index.html`, `src/components/SiteFooter.tsx`, and `src/app/contact/page.tsx` for `thrivingelephant@gmail.com`, US phone `+1 (650) 695-1997`, and the Chenghai, Shantou address.
2. **Products** — edit `src/data/products.ts` with real products, images, MOQs, certifications, and descriptions. Replace placeholder SVGs in `public/images/`.
3. **Quote form delivery** — `src/components/QuoteForm.tsx` currently logs submissions and shows a success message. Connect it to an API route, email service, CRM, or form backend.
4. **Branding** — update colors/fonts in `src/app/globals.css`, and add real logo/favicon assets.
5. **SEO/domain** — add Open Graph metadata, favicon, sitemap, robots, and configure `thrivingelephant.xyz` in your hosting provider.
6. **Legal/compliance** — add privacy policy, terms, and any required compliance statements for target markets.

## Deployment

### Recommended for Cloudflare Pages (static, no framework build)

A plain static version is available in `site/`. It is intentionally kept separate from the Next.js source so Cloudflare Pages can deploy it with **no framework preset / no build command**.

Use these Cloudflare Pages settings:

- **Framework preset**: `None`
- **Build command**: leave blank
- **Build output directory**: `site`
- **Root directory**: leave blank
- **Production branch**: `main`

This avoids Cloudflare running the Next.js/OpenNext build. After deployment, bind `thrivingelephant.xyz` to this Pages project.

### Cloudflare Workers static assets

If your Cloudflare deployment URL ends in `workers.dev`, your project is a Worker, not a Pages site. `wrangler.jsonc` is configured to serve the static `site/` directory as Worker assets:

```jsonc
{
  "name": "b2b-toys-website",
  "assets": {
    "directory": "./site"
  }
}
```

For Workers Builds, use:

- **Build command**: `npm run build` (now a no-op; it no longer runs Next.js)
- **Deploy command**: `npx wrangler deploy`

The Next.js build is still available as `npm run build:next` for future development.

### Next.js source

The Next.js App Router source remains in `src/app/` for future development. If you later want full Next.js features on Cloudflare, use a Cloudflare-supported Next.js setup such as Workers/Vinext rather than the static Pages build.

### Other hosts

Deploy to Vercel, Netlify, or any Node-compatible host:

- **Vercel**: import the `thrivingelephant-site` directory, set framework to Next.js, deploy.
- **Domain**: point `thrivingelephant.xyz` DNS to your host and configure HTTPS.
