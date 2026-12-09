"use client";

import { useMemo, useState } from "react";
import { products } from "@/data/products";
import { ProductCard } from "./ProductCard";

const availableCategories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

export function ProductsCatalog() {
  const [active, setActive] = useState<string>("All");

  const filtered = useMemo(() => {
    if (active === "All") return products;
    return products.filter((p) => p.category === active);
  }, [active]);

  return (
    <>
      <div className="filters" role="tablist" aria-label="Product categories">
        {availableCategories.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-btn ${active === category ? "active" : ""}`}
            onClick={() => setActive(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="grid grid-3">
        {filtered.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
      <p style={{ color: "var(--muted)", marginTop: "2rem" }}>
        The full catalog covers 40 model categories and six scales. Tell us the categories and
        scales you need and we will send matching options and pricing.
      </p>
    </>
  );
}
