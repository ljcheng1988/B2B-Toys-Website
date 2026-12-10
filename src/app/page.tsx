import Link from "next/link";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { QuoteForm } from "@/components/QuoteForm";

const features = [
  {
    title: "Factory-Direct Diecast",
    text: "Access diecast and alloy model production from vetted Chinese manufacturers without building a local sourcing team.",
  },
  {
    title: "1 Carton MOQ",
    text: "Every model starts at one carton, making it practical to test categories, scales, and SKUs.",
  },
  {
    title: "Small-Batch, Multi-SKU",
    text: "Mix categories and scales in smaller quantities to refresh your catalog with lower inventory risk.",
  },
  {
    title: "OEM / ODM Services",
    text: "Develop custom castings, livery, private-label packaging, and branded lines with our manufacturing partners.",
  },
];

const scales = [
  { value: "1:64", label: "Pocket / Collectible" },
  { value: "1:43", label: "Classic Collector" },
  { value: "1:32", label: "Mid-Size Favorite" },
  { value: "1:24", label: "Display Favorite" },
  { value: "1:18", label: "Premium Collector" },
  { value: "1:16", label: "Large Format" },
];

const showcase = [
  {
    image: "/images/hero-diecast.svg",
    title: "Alloy Car Models",
    text: "Collector-grade paint, rubber tires, and display-ready packaging.",
  },
  {
    image: "/images/construction-series.svg",
    title: "Construction Series",
    text: "Excavators, loaders, dozers, and more for equipment assortments.",
  },
  {
    image: "/images/emergency-fleet.svg",
    title: "Emergency & City Fleet",
    text: "Fire, police, ambulance, bus, and taxi models with custom livery options.",
  },
];

export default function HomePage() {
  const featured = products.slice(0, 3);

  return (
    <>
      <section className="hero hero-home">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Diecast &amp; Alloy Toy Models - B2B Factory Direct</span>
            <h1>
              Factory-direct diecast models that{' '}
              <span className="slogan-motion">
                <span>move</span> <span>your</span> <span>shelves</span>
              </span>
              .
            </h1>
            <p>
              Thriving Elephant supplies diecast and alloy toy models across 40 model types and 6
              popular scales - 1:64, 1:43, 1:32, 1:24, 1:18, and 1:16. Buy from 1 carton per item,
              mix multiple SKUs, and use our supply chain and OEM/ODM services to build your
              assortment.
            </p>
            <div className="hero-actions">
              <Link href="/products" className="btn btn-primary">Browse 40 Model Types</Link>
              <Link href="/contact#quote" className="btn btn-secondary">Request a Quote</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><strong>40</strong><span>Model types</span></div>
              <div className="stat"><strong>6</strong><span>Scales, 1:64 to 1:16</span></div>
              <div className="stat"><strong>1 Carton</strong><span>Minimum per item</span></div>
            </div>
          </div>
          <aside className="card hero-panel">
            <span className="eyebrow">Why Buyers Choose Us</span>
            <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.8rem", lineHeight: 1.2 }}>
              Built for diecast wholesale buyers
            </h2>
            <p style={{ color: "var(--muted)", margin: 0 }}>
              We combine factory access, product development, quality control, and export
              coordination for B2B buyers of diecast and alloy models.
            </p>
            <ul>
              <li>40 model types, from cars and trucks to excavators and aircraft</li>
              <li>Six popular scales: 1:64, 1:43, 1:32, 1:24, 1:18, 1:16</li>
              <li>1-carton minimum per item and multi-SKU purchasing</li>
              <li>OEM/ODM, private label, and custom packaging support</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="section section-alt" id="models">
        <div className="container">
          <span className="eyebrow">Featured Models</span>
          <h2 className="section-title">Sample models across categories and scales</h2>
          <p className="section-subtitle">
            A snapshot of what we supply. Every item starts at 1 carton, and each model type can be
            quoted in multiple scales. Need something custom? We also develop OEM/ODM models around
            your market needs.
          </p>
          <div className="grid grid-3">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link href="/products" className="btn btn-secondary">View All 40 Model Types</Link>
          </div>
        </div>
      </section>

      <section className="section" id="showcase">
        <div className="container">
          <span className="eyebrow">Product Showcase</span>
          <h2 className="section-title">Diecast &amp; alloy models for every collection</h2>
          <p className="section-subtitle">
            A look at the kinds of diecast and alloy models we source and produce. From street
            vehicles to construction machinery and emergency fleets, we can match your market with
            the right models, scales, and packaging.
          </p>
          <div className="grid grid-3">
            {showcase.map((item) => (
              <figure key={item.title} className="card gallery-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={`${item.title} illustration`} loading="lazy" />
                <figcaption>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link href="/products" className="btn btn-secondary">View All 40 Model Types</Link>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="eyebrow">Scales</span>
          <h2 className="section-title">Six popular scales, from 1:64 to 1:16</h2>
          <p className="section-subtitle">
            We focus on the most in-demand diecast scales for retail and wholesale. Scale
            availability varies by model - tell us the model type and scale you need and we will
            confirm options.
          </p>
          <div className="grid grid-3">
            {scales.map((s) => (
              <div key={s.value} className="card value-card">
                <span className="eyebrow" style={{ marginBottom: 0 }}>{s.value}</span>
                <h3 style={{ marginTop: "0.5rem" }}>{s.label}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="eyebrow">Capabilities</span>
          <h2 className="section-title">A sourcing partner you can grow with</h2>
          <p className="section-subtitle">
            We support the full B2B buying journey - from product selection and sampling to
            production, packaging, and delivery.
          </p>
          <div className="grid grid-4">
            {features.map((f, i) => (
              <div key={f.title} className="card feature-card">
                <div className="feature-icon">{i + 1}</div>
                <h3 style={{ marginTop: 0 }}>{f.title}</h3>
                <p style={{ color: "var(--muted)", marginBottom: 0 }}>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Quick Quote</span>
            <h2 className="section-title">Tell us what you need</h2>
            <p className="section-subtitle">
              Share your target category, scale, quantity, and market. Our team will follow up with
              pricing, sampling options, and lead-time details.
            </p>
            <div className="card value-card">
              <h3 style={{ marginTop: 0 }}>What happens next?</h3>
              <ul style={{ color: "var(--muted)", paddingLeft: "1.2rem" }}>
                <li>We review your requirements within 1-2 business days.</li>
                <li>We recommend suitable categories, scales, or customization options.</li>
                <li>You receive a quote, MOQ, lead time, and sampling plan.</li>
              </ul>
            </div>
          </div>
          <QuoteForm />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <span className="eyebrow" style={{ color: "rgba(255,255,255,0.8)" }}>Ready to source?</span>
              <h2 style={{ margin: 0, fontSize: "2rem", lineHeight: 1.2 }}>Let's build your next diecast line.</h2>
              <p>Partner with Thriving Elephant for dependable diecast supply and custom OEM/ODM programs.</p>
            </div>
            <Link href="/contact#quote" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </section>
    </>
  );
}
