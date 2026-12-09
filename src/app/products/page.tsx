import type { Metadata } from "next";
import { ProductsCatalog } from "@/components/ProductsCatalog";

export const metadata: Metadata = {
  title: "Product Catalog",
  description:
    "Browse diecast and alloy toy models across 40 categories and 6 scales for wholesale, private label, and OEM/ODM programs.",
};

export default function ProductsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Product Catalog</span>
          <h1 className="section-title">Diecast &amp; alloy models for your market</h1>
          <p>
            40 model categories in six scales, from 1:6 to 1:32. Browse the core catalog for
            retailers, distributors, and brand owners. All products support B2B ordering with a
            1-carton minimum per item, and customization options are available for qualified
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
