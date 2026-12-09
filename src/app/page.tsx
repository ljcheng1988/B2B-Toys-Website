import Link from "next/link";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { QuoteForm } from "@/components/QuoteForm";

const features = [
  {
    title: "Direct Factory Products",
    text: "Access quality toys and gifts from vetted Chinese manufacturers without building a local sourcing team.",
  },
  {
    title: "1 Carton MOQ",
    text: "Every product starts at one carton, making it practical to test a wider range of SKUs.",
  },
  {
    title: "Small-Batch, Multi-SKU",
    text: "Mix products and categories in smaller quantities to refresh your catalog with lower inventory risk.",
  },
  {
    title: "OEM / ODM Services",
    text: "Develop custom products, private-label packaging, and branded lines with our manufacturing partners.",
  },
];

export default function HomePage() {
  const featured = products.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">B2B Toys &amp; Gifts Sourcing Partner</span>
            <h1>Source quality toys &amp; gifts directly from China.</h1>
            <p>
              Thriving Elephant serves US toy &amp; gift wholesalers, European importers, and
              independent gift shops. Customers can source directly from China factories with a
              1-carton minimum per item, small-batch, and multi-SKU purchasing. We also provide
              professional supply chain and OEM/ODM services.
            </p>
            <div className="hero-actions">
              <Link href="/products" className="btn btn-primary">Explore Products</Link>
              <Link href="/contact#quote" className="btn btn-secondary">Request a Quote</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><strong>1 Carton</strong><span>Minimum order per item</span></div>
              <div className="stat"><strong>Multi-SKU</strong><span>Small-batch sourcing</span></div>
              <div className="stat"><strong>OEM/ODM</strong><span>Custom manufacturing support</span></div>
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
              <li>Direct access to China factory products</li>
              <li>1-carton minimum per item</li>
              <li>Small-batch, multi-SKU purchasing</li>
              <li>Supply chain and OEM/ODM support</li>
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
