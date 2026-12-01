import Link from "next/link";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { QuoteForm } from "@/components/QuoteForm";

const features = [
  {
    title: "OEM / ODM Ready",
    text: "From concept to packaged product, we support private label, custom designs, and branded packaging.",
  },
  {
    title: "Quality & Compliance",
    text: "Production follows strict QC processes with support for major toy safety standards and testing documentation.",
  },
  {
    title: "Reliable B2B Supply",
    text: "Clear MOQs, dependable lead times, and export-ready logistics for retailers, distributors, and importers.",
  },
  {
    title: "Responsive Partnership",
    text: "Fast communication, practical sampling, and a team that understands wholesale buying cycles.",
  },
];

export default function HomePage() {
  const featured = products.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">B2B Toy Manufacturing & Wholesale</span>
            <h1>Playful products. Professional partnership.</h1>
            <p>
              Thriving Elephant helps retailers, distributors, and brands source quality toys with
              confidence. From educational and wooden toys to custom OEM/ODM programs, we make
              wholesale procurement simple, reliable, and scalable.
            </p>
            <div className="hero-actions">
              <Link href="/products" className="btn btn-primary">Explore Products</Link>
              <Link href="/contact#quote" className="btn btn-secondary">Request a Quote</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><strong>500+</strong><span>MOQ-friendly programs</span></div>
              <div className="stat"><strong>OEM/ODM</strong><span>Custom manufacturing support</span></div>
              <div className="stat"><strong>Global</strong><span>Export-ready fulfillment</span></div>
            </div>
          </div>
          <aside className="card hero-panel">
            <span className="eyebrow">Why Buyers Choose Us</span>
            <h2 style={{ margin: "0 0 0.5rem", fontSize: "1.8rem", lineHeight: 1.2 }}>
              Built for wholesale toy buyers
            </h2>
            <p style={{ color: "var(--muted)", margin: 0 }}>
              We combine product development, manufacturing coordination, and quality control into a
              sourcing experience designed for B2B teams.
            </p>
            <ul>
              <li>Product catalogs tailored for retail and distribution</li>
              <li>Private label and custom packaging options</li>
              <li>Compliance support for international markets</li>
              <li>Dedicated support from inquiry to delivery</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="eyebrow">Capabilities</span>
          <h2 className="section-title">A sourcing partner you can grow with</h2>
          <p className="section-subtitle">
            We support the full B2B buying journey — from product selection and sampling to bulk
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
        <div className="container">
          <span className="eyebrow">Featured Products</span>
          <h2 className="section-title">Products designed for retail success</h2>
          <p className="section-subtitle">
            Explore a selection of our wholesale-ready toy lines. Need something custom? We also
            develop OEM/ODM products around your market needs.
          </p>
          <div className="grid grid-3">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link href="/products" className="btn btn-secondary">View All Products</Link>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Quick Quote</span>
            <h2 className="section-title">Tell us what you need</h2>
            <p className="section-subtitle">
              Share your target product, quantity, and market. Our team will follow up with pricing,
              sampling options, and lead-time details.
            </p>
            <div className="card value-card">
              <h3 style={{ marginTop: 0 }}>What happens next?</h3>
              <ul style={{ color: "var(--muted)", paddingLeft: "1.2rem" }}>
                <li>We review your requirements within 1-2 business days.</li>
                <li>We recommend suitable products or customization options.</li>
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
              <h2 style={{ margin: 0, fontSize: "2rem", lineHeight: 1.2 }}>Let's build your next toy lineup.</h2>
              <p>Partner with Thriving Elephant for dependable wholesale supply and custom toy programs.</p>
            </div>
            <Link href="/contact#quote" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </section>
    </>
  );
}
