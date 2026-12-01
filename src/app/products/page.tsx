import type { Metadata } from "next";
import { ProductsCatalog } from "@/components/ProductsCatalog";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse Thriving Elephant's B2B toy catalog for wholesale, private label, and OEM/ODM programs.",
};

export default function ProductsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Product Catalog</span>
          <h1 className="section-title">Wholesale toys built for your market</h1>
          <p>
            Browse our core product lines for retailers, distributors, and brand owners. All
            products support B2B ordering, with customization options available for qualified
            programs.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ProductsCatalog />
        </div>
      </section>
    </>
  );
}
