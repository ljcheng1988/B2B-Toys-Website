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

1. **Company/contact details** — update `src/components/SiteFooter.tsx` and `src/app/contact/page.tsx` with real email, WhatsApp, address, and business hours.
2. **Products** — edit `src/data/products.ts` with real products, images, MOQs, certifications, and descriptions. Replace placeholder SVGs in `public/images/`.
3. **Quote form delivery** — `src/components/QuoteForm.tsx` currently logs submissions and shows a success message. Connect it to an API route, email service, CRM, or form backend.
4. **Branding** — update colors/fonts in `src/app/globals.css`, and add real logo/favicon assets.
5. **SEO/domain** — add Open Graph metadata, favicon, sitemap, robots, and configure `thrivingelephant.xyz` in your hosting provider.
6. **Legal/compliance** — add privacy policy, terms, and any required compliance statements for target markets.

## Deployment

Deploy to Vercel, Netlify, or any Node-compatible host:

- **Vercel**: import the `thrivingelephant-site` directory, set framework to Next.js, deploy.
- **Domain**: point `thrivingelephant.xyz` DNS to your host and configure HTTPS.
