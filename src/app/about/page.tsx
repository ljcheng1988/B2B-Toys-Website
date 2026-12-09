import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Thriving Elephant, our B2B toy manufacturing capabilities, quality standards, and partnership approach.",
};

const values = [
  { title: "Quality First", text: "We treat quality control as a mindset, not a final step. Materials, samples, production, and packing are checked with care." },
  { title: "Partnership Mindset", text: "We work as an extension of your sourcing team, communicating clearly and proactively throughout every order." },
  { title: "Market Awareness", text: "We help buyers select and develop products that fit retail trends, compliance needs, and customer expectations." },
  { title: "Reliable Execution", text: "From sampling to shipment, we focus on realistic timelines, consistent output, and dependable export service." },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">About Thriving Elephant</span>
          <h1 className="section-title">A B2B toy partner built for long-term growth</h1>
          <p>
            Thriving Elephant supports retailers, distributors, importers, and brand owners with
            quality toys, flexible customization, and a professional wholesale sourcing experience.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: "start" }}>
          <div>
            <span className="eyebrow">Who We Are</span>
            <h2 className="section-title">From product idea to delivered order</h2>
            <p style={{ color: "var(--muted)" }}>
              Based in the Shantou/Chenghai toy manufacturing ecosystem, Thriving Elephant brings
              together product development, manufacturing coordination, and export service. We help
              B2B buyers source toys that are commercially viable, compliant, and ready for market.
            </p>
            <p style={{ color: "var(--muted)" }}>
              Whether you need wholesale-ready catalog products or a custom OEM/ODM program, our
              team supports you with practical recommendations, transparent communication, and
              dependable follow-through.
            </p>
          </div>
          <div className="card value-card">
            <h3 style={{ marginTop: 0 }}>At a Glance</h3>
            <ul className="spec-list">
              <li><strong>Business:</strong> B2B toy manufacturing & wholesale</li>
              <li><strong>Services:</strong> OEM/ODM, private label, bulk supply</li>
              <li><strong>Customers:</strong> Retailers, distributors, importers, brands</li>
              <li><strong>Location:</strong> Lian Dong Road, Chenghai District, Shantou City, Guangdong, China 515800</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <span className="eyebrow">Our Values</span>
          <h2 className="section-title">What guides our work</h2>
          <div className="grid grid-4">
            {values.map((v, i) => (
              <div key={v.title} className="card value-card">
                <div className="feature-icon">{i + 1}</div>
                <h3 style={{ marginTop: 0 }}>{v.title}</h3>
                <p style={{ color: "var(--muted)", marginBottom: 0 }}>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2">
          <div className="card value-card">
            <span className="eyebrow">Quality & Compliance</span>
            <h3 style={{ marginTop: 0 }}>Built-in quality control</h3>
            <p style={{ color: "var(--muted)" }}>
              Quality starts before mass production. We review materials and samples, monitor key
              production stages, and conduct final inspections before shipment. We support buyers
              targeting major markets with documentation and testing coordination for standards such
              as EN71, ASTM F963, CPSIA, and related requirements where applicable.
            </p>
          </div>
          <div className="card value-card">
            <span className="eyebrow">OEM / ODM</span>
            <h3 style={{ marginTop: 0 }}>Customization that fits your brand</h3>
            <p style={{ color: "var(--muted)" }}>
              Need a custom product, packaging, or private-label program? We can work from your
              brief, reference samples, or market concept to develop products suited to your
              customers, price point, and compliance needs.
            </p>
            <Link href="/contact#quote" className="btn btn-primary">Discuss a Custom Project</Link>
          </div>
        </div>
      </section>
    </>
  );
}
