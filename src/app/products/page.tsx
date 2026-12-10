import type { Metadata } from "next";
import { ProductsCatalog } from "@/components/ProductsCatalog";

export const metadata: Metadata = {
  title: "Model Categories",
  description:
    "Browse diecast and alloy toy models across 40 model types in five category groups and six scales for wholesale, private label, and OEM/ODM programs.",
};

export default function ProductsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Diecast &amp; Alloy Catalog</span>
          <h1 className="section-title">40 model types, with products on the right</h1>
          <p>
            Pick a model type on the left to browse matching products. We supply six popular scales -
            1:64, 1:43, 1:32, 1:24, 1:18, and 1:16 - with a 1-carton minimum per item. All products
            support B2B ordering, and customization options are available for qualified programs.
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
