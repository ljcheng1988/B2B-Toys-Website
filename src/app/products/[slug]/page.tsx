import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, products } from "@/data/products";
import { QuoteForm } from "@/components/QuoteForm";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const product = getProductBySlug(params.slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default function ProductDetailPage({ params }: Props) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{product.category}</span>
          <h1 className="section-title">{product.name}</h1>
          <p>{product.shortDescription}</p>
        </div>
      </section>

      <section className="section">
        <div className="container detail-grid">
          <div className="card detail-image">
            <img src={product.image} alt={product.name} />
            {product.images && product.images.length > 1 && (
              <div className="detail-thumbs">
                {product.images.map((src) => (
                  <img key={src} src={src} alt={`${product.name} view`} loading="lazy" />
                ))}
              </div>
            )}
          </div>
          <div>
            <span className="eyebrow">Product Details</span>
            <h2 style={{ marginTop: 0 }}>Built for B2B programs</h2>
            <p style={{ color: "var(--muted)" }}>{product.description}</p>
            <ul className="spec-list">
              <li><strong>MOQ:</strong> {product.moq}</li>
              <li><strong>Scale:</strong> {product.scale}</li>
              <li><strong>Lead Time:</strong> {product.leadTime}</li>
              <li><strong>Age Range:</strong> {product.ageRange}</li>
              <li>
                <strong>Materials:</strong>
                <div className="tag-list" style={{ marginTop: "0.5rem" }}>
                  {product.materials.map((m) => <span key={m} className="tag">{m}</span>)}
                </div>
              </li>
              {product.specs?.map((spec) => (
                <li key={spec.label}><strong>{spec.label}:</strong> {spec.value}</li>
              ))}
              <li>
                <strong>Certifications:</strong>
                <div className="tag-list" style={{ marginTop: "0.5rem" }}>
                  {product.certifications.map((c) => <span key={c} className="tag">{c}</span>)}
                </div>
              </li>
              <li>
                <strong>Customization:</strong>
                <div className="tag-list" style={{ marginTop: "0.5rem" }}>
                  {product.customization.map((c) => <span key={c} className="tag">{c}</span>)}
                </div>
              </li>
            </ul>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <Link href="#inquiry" className="btn btn-primary">Request Quote</Link>
              <Link href="/products" className="btn btn-secondary">Back to Catalog</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="inquiry">
        <div className="container grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Inquiry</span>
            <h2 className="section-title">Request pricing for {product.name}</h2>
            <p className="section-subtitle">
              Tell us your target quantity, market, and customization needs. We'll respond with a
              tailored quote and next steps.
            </p>
          </div>
          <QuoteForm initialProduct={product.name} />
        </div>
      </section>
    </>
  );
}
