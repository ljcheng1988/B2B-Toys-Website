import type { Metadata } from "next";
import { QuoteForm } from "@/components/QuoteForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Thriving Elephant for diecast and alloy model inquiries, wholesale pricing, OEM/ODM projects, and partnership opportunities.",
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Contact Us</span>
          <h1 className="section-title">Let's talk about your next order</h1>
          <p>
            Whether you need catalog pricing for diecast models, a custom OEM/ODM project, or help
            selecting categories and scales for your market, our team is ready to help.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <div className="card contact-card" style={{ marginBottom: "1.5rem" }}>
              <h2 style={{ marginTop: 0 }}>Contact Information</h2>
              <ul className="spec-list">
                <li><strong>Email:</strong> <a href="mailto:thrivingelephant@gmail.com">thrivingelephant@gmail.com</a></li>
                <li><strong>US Phone:</strong> <a href="tel:+16506951997">+1 (650) 695-1997</a></li>
                <li><strong>Address:</strong> Lian Dong Road, Chenghai District, Shantou City, Guangdong, China 515800</li>
                <li><strong>Hours:</strong> Mon-Fri, 9:00-18:00 (GMT+8)</li>
              </ul>
            </div>
            <div className="card contact-card">
              <h3 style={{ marginTop: 0 }}>Best for</h3>
              <ul style={{ color: "var(--muted)", paddingLeft: "1.2rem", marginBottom: 0 }}>
                <li>Wholesale and bulk pricing for diecast models</li>
                <li>OEM/ODM, private-label, and custom livery projects</li>
                <li>Category and scale availability inquiries</li>
                <li>Distributor and retail partnership discussions</li>
              </ul>
            </div>
          </div>
          <div id="quote">
            <span className="eyebrow">Request a Quote</span>
            <h2 className="section-title" style={{ fontSize: "2rem" }}>Send your inquiry</h2>
            <p className="section-subtitle">
              Include your product interest, target quantity, destination market, and timeline for
              the fastest response.
            </p>
            <QuoteForm />
          </div>
        </div>
      </section>
    </>
  );
}
