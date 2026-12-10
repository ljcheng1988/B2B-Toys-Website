"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Model Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <Link href="/" className="topbar-brand" aria-label="Thriving Elephant home">
            <span className="topbar-logo">
              <img src="/images/logo.jpg" alt="Thriving Elephant logo" />
            </span>
            <span className="topbar-name">Thriving Elephant</span>
          </Link>
          <div className="topbar-info">
            <span className="topbar-item topbar-support">
              <span className="topbar-dot" aria-hidden="true" />
              <strong>24/7</strong> Customer Service
            </span>
            <a className="topbar-item" href="tel:+16506951997">
              <strong>Phone:</strong> +1 (650) 695-1997
            </a>
            <a className="topbar-item" href="mailto:thrivingelephant@gmail.com">
              <strong>Email:</strong> thrivingelephant@gmail.com
            </a>
          </div>
          <Link href="/contact#quote" className="topbar-cta">
            Get in touch
          </Link>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav">
          <Link href="/" className="brand" aria-label="Thriving Elephant home">
            <span className="brand-mark">TE</span>
            <span>Thriving Elephant</span>
          </Link>
          <nav className="nav-links" aria-label="Primary">
            {links.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link key={link.href} href={link.href} className={active ? "active" : undefined}>
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="nav-cta">
            <Link href="/contact#quote" className="btn btn-primary">
              Request a Quote
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
