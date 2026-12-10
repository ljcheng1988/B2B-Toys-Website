"use client";

import { useMemo, useState } from "react";
import { categoryGroups, products } from "@/data/products";
import { ProductCard } from "./ProductCard";

const groups = categoryGroups.map((group) => ({
  ...group,
  items: products.filter((product) =>
    (group.categories as readonly string[]).includes(product.category)
  ),
}));

const availableCategories = ["All", ...categoryGroups.flatMap((group) => group.categories)];

export function ProductsCatalog() {
  const [active, setActive] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = active === "All" || product.category === active;
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.scale.toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    });
  }, [active, query]);

  return (
    <>
      <div className="catalog-toolbar">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search models, e.g. excavator, truck, aircraft"
          aria-label="Search models"
        />
        <span className="form-note" aria-live="polite">
          {filtered.length} of {products.length} sample models
        </span>
      </div>
      <div className="filters" role="tablist" aria-label="Model category groups">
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

      {active === "All" && !query ? (
        <div className="category-groups">
          {groups.map((group) => (
            <section key={group.name} className="card category-group">
              <div className="group-head">
                <h2>{group.name}</h2>
                <span className="group-count">{group.categories.length} model types</span>
              </div>
              <ul className="category-chips">
                {group.categories.map((category) => (
                  <li key={category}>
                    <button type="button" onClick={() => setActive(category)}>
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
              {group.items.length > 0 && (
                <div className="grid grid-3">
                  {group.items.map((product) => (
                    <ProductCard key={product.slug} product={product} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-3">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
          {filtered.length === 0 && (
            <p style={{ color: "var(--muted)" }}>
              No sample models match that filter. The full catalog covers 40 model types - tell us
              what you need and we will send matching options.
            </p>
          )}
        </div>
      )}

      <p style={{ color: "var(--muted)", marginTop: "2rem" }}>
        The full catalog covers 40 model types across five category groups and six scales (1:64,
        1:43, 1:24, 1:18, 1:16, 1:12). Tell us the model types and scales you need and we will send
        matching options and pricing.
      </p>
    </>
  );
}
