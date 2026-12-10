import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <h3>Thriving Elephant</h3>
          <p>
            Your B2B partner for diecast and alloy toy models, private-label programs, and reliable
            wholesale supply. 40 model types, 6 scales, and 1-carton MOQ for wholesalers, importers,
            and independent retailers.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer-list">
            <li><Link href="/products">Model Categories</Link></li>
            <li><Link href="/about">About Us</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/contact#quote">Request a Quote</Link></li>
          </ul>
        </div>
        <div>
          <h4>Capabilities</h4>
          <ul className="footer-list">
            <li>Diecast &amp; Alloy Models</li>
            <li>40 Model Types / 6 Scales</li>
            <li>1-Carton MOQ, Multi-SKU</li>
            <li>OEM / ODM &amp; Private Label</li>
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
