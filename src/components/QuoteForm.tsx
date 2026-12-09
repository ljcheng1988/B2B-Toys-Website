"use client";

import { useState } from "react";
import { categories, products, scales } from "@/data/products";

type QuoteFormProps = {
  initialProduct?: string;
  compact?: boolean;
};

export function QuoteForm({ initialProduct = "", compact = false }: QuoteFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    // Placeholder submission: replace with API/email/CRM integration.
    console.log("Quote request", data);
    await new Promise((r) => setTimeout(r, 500));

    setLoading(false);
    setSubmitted(true);
    form.reset();
  }

  return (
    <div className={compact ? "" : "card form-card"}>
      {submitted && (
        <div className="success" role="status">
          Thank you for your inquiry. Our sales team will respond within 1-2 business days.
        </div>
      )}
      <form onSubmit={onSubmit} className="form-grid">
        <div className="field">
          <label htmlFor="name">Full Name *</label>
          <input id="name" name="name" required placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="company">Company *</label>
          <input id="company" name="company" required placeholder="Company name" />
        </div>
        <div className="field">
          <label htmlFor="email">Business Email *</label>
          <input id="email" name="email" type="email" required placeholder="you@company.com" />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" placeholder="+1..." />
        </div>
        <div className="field">
          <label htmlFor="country">Country / Region *</label>
          <input id="country" name="country" required placeholder="United States" />
        </div>
        <div className="field">
          <label htmlFor="category">Model Category</label>
          <select id="category" name="category" defaultValue="">
            <option value="">Select category</option>
            {categories.filter((c) => c !== "All").map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
            <option value="Mixed / Multi-category">Mixed / Multi-category</option>
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="scale">Scale</label>
          <select id="scale" name="scale" defaultValue="">
            <option value="">Select scale</option>
            {scales.map((scale) => (
              <option key={scale} value={scale}>
                {scale}
              </option>
            ))}
            <option value="Multiple scales">Multiple scales</option>
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="product">Product of Interest</label>
          <select id="product" name="product" defaultValue={initialProduct}>
            <option value="">Select a product</option>
            {products.map((p) => (
              <option key={p.slug} value={p.name}>
                {p.name}
              </option>
            ))}
            <option value="Custom / OEM project">Custom / OEM project</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="quantity">Estimated Quantity</label>
          <input id="quantity" name="quantity" placeholder="e.g., 1,000 units" />
        </div>
        <div className="field">
          <label htmlFor="timeline">Target Timeline</label>
          <input id="timeline" name="timeline" placeholder="e.g., Q2 2027" />
        </div>
        <div className="field full">
          <label htmlFor="message">Project Details *</label>
          <textarea
            id="message"
            name="message"
            required
            placeholder="Tell us about the products you need, customization requirements, packaging, destination market, or any compliance needs."
          />
        </div>
        <div className="field full" style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Sending..." : "Send Inquiry"}
          </button>
          <span className="form-note">We typically respond within 1-2 business days.</span>
        </div>
      </form>
    </div>
  );
}
