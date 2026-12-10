"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { categoryGroups, products } from "@/data/products";
import { ProductCard } from "./ProductCard";

const sampleImages: Record<string, string> = {
  Car: "/images/hero-diecast.svg",
  Excavator: "/images/construction-series.svg",
  "Fire Department": "/images/emergency-fleet.svg",
  Tractor: "/images/sample-tractor.svg",
  Motorcycle: "/images/sample-motorcycle.svg",
  Aircraft: "/images/sample-aircraft.svg",
};

const catalog = products.map((product, index) =>
  index === 0 ? product : { ...product, image: sampleImages[product.category] ?? product.image }
);

export function ProductsCatalog() {
  const [active, setActive] = useState("All");
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();

  const filtered = useMemo(
    () => (active === "All" ? catalog : catalog.filter((product) => product.category === active)),
    [active]
  );

  const countFor = (name: string) => catalog.filter((product) => product.category === name).length;

  const groups = categoryGroups
    .map((group) => ({
      ...group,
      items: group.categories.filter((name) => !term || name.toLowerCase().includes(term)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="category-layout">
      <aside className="category-panel card" aria-label="Model categories">
        <div className="category-panel-head">
          <span className="eyebrow">Model Categories</span>
          <h2>40 model types</h2>
        </div>
        <label className="search-field" htmlFor="category-search">
          <span className="visually-hidden">Search model types</span>
          <input
            id="category-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search model types..."
            autoComplete="off"
          />
        </label>
        <nav className="category-list" aria-label="Model type list">
          {(!term || "all products".includes(term)) && (
            <button
              type="button"
              className={`category-all ${active === "All" ? "active" : ""}`}
              onClick={() => setActive("All")}
            >
              <span>All Products</span>
              <span className="cat-count">{catalog.length}</span>
            </button>
          )}
          {groups.map((group) => (
            <div key={group.name} className="category-list-group">
              <h3>{group.name}</h3>
              <ul>
                {group.items.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      className={`category-link ${active === name ? "active" : ""}`}
                      onClick={() => setActive(name)}
                    >
                      <span>{name}</span>
                      <span className="cat-count">{countFor(name)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {groups.length === 0 && <p className="form-note">No model types match that search.</p>}
        </nav>
      </aside>

      <div className="products-panel">
        <div className="products-panel-head">
          <div>
            <span className="eyebrow">Products</span>
            <h2>{active === "All" ? "All Products" : active}</h2>
          </div>
          <span className="category-count">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </span>
        </div>
        {filtered.length > 0 ? (
          <div className="grid grid-3">
            {filtered.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="products-empty">
            <p>
              No listed products in {active} yet. We can still source this model type - send us your
              target scale, quantity, and packaging requirements.
            </p>
            <Link href="/contact#quote" className="btn btn-primary">
              Request a Quote
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
