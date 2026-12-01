"use client";

import { useMemo, useState } from "react";
import { categories, products } from "@/data/products";
import { ProductCard } from "./ProductCard";

export function ProductsCatalog() {
  const [active, setActive] = useState<(typeof categories)[number]>("All");

  const filtered = useMemo(() => {
    if (active === "All") return products;
    return products.filter((p) => p.category === active);
  }, [active]);

  return (
    <>
      <div className="filters" role="tablist" aria-label="Product categories">
        {categories.map((category) => (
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
    </>
  );
}
