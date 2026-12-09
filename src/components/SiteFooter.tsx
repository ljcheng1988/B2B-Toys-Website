import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3>Thriving Elephant</h3>
          <p>
            Your B2B partner for quality toys, private-label programs, and reliable wholesale
            supply. We help retailers, distributors, and brands bring playful products to market.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer-list">
            <li><Link href="/products">Product Catalog</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/contact#quote">Request a Quote</Link></li>
          </ul>
        </div>
        <div>
          <h4>Capabilities</h4>
          <ul className="footer-list">
            <li>OEM / ODM Manufacturing</li>
            <li>Private Label Packaging</li>
            <li>Quality & Compliance</li>
            <li>Global Export Support</li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul className="footer-list">
            <li>Email: thrivingelephant@gmail.com</li>
            <li>US Phone: +1 (650) 695-1997</li>
            <li>Lian Dong Road, Chenghai District, Shantou City, Guangdong, China 515800</li>
            <li>Mon–Fri, 9:00–18:00 (GMT+8)</li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Thriving Elephant. All rights reserved.</span>
        <span>Built for wholesale, retail, and distribution partners.</span>
      </div>
    </footer>
  );
}
