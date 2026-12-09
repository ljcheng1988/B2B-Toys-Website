import Link from "next/link";
import type { Product } from "@/data/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
      </div>
      <span className="badge">{product.scale} &middot; {product.category}</span>
      <h3>{product.name}</h3>
      <p>{product.shortDescription}</p>
      <div className="product-meta">
        <span>MOQ: {product.moq}</span>
        <Link href={`/products/${product.slug}`} className="btn btn-secondary" style={{ padding: "0.5rem 0.9rem" }}>
          View Details
        </Link>
      </div>
    </article>
  );
}
