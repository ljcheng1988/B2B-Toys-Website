"use client";

import { useEffect, useMemo, useState } from "react";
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  useEffect(() => {
    if (!sidebarOpen) return;
    document.body.classList.add("sidebar-locked");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("sidebar-locked");
      document.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  const showCategory = (category: string) => {
    setActive(category);
    setQuery("");
    setSidebarOpen(false);
  };

  return (
    <>
      <div className="catalog-toolbar">
        <button
          type="button"
          className="category-menu-toggle"
          aria-expanded={sidebarOpen}
          aria-controls="category-sidebar"
          onClick={() => setSidebarOpen(true)}
        >
          <span className="bars" aria-hidden="true">&#9776;</span> Browse categories
        </button>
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

      <aside
        className={`category-sidebar ${sidebarOpen ? "open" : ""}`}
        id="category-sidebar"
        aria-label="Model category menu"
        aria-hidden={!sidebarOpen}
      >
        <div className="sidebar-head">
          <h2>All Model Types</h2>
          <button
            className="sidebar-close"
            type="button"
            aria-label="Close category menu"
            onClick={() => setSidebarOpen(false)}
          >
            &times;
          </button>
        </div>
        <button
          className="sidebar-reset"
          type="button"
          onClick={() => {
            setActive("All");
            setQuery("");
            setSidebarOpen(false);
          }}
        >
          Show all model types
        </button>
        <div>
          {groups.map((group) => (
            <div key={group.name} className="sidebar-group">
              <h3>{group.name}</h3>
              <ul className="sidebar-list">
                {group.categories.map((category) => (
                  <li key={category}>
                    <button type="button" onClick={() => showCategory(category)}>
                      {category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
      <div
        className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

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
        1:43, 1:32, 1:24, 1:18, 1:16). Tell us the model types and scales you need and we will send
        matching options and pricing.
      </p>
    </>
  );
}
