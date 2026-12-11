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
    <header className="site-header">
      <div className="container nav">
        <Link href="/" className="brand" aria-label="Thriving Elephant home">
          <img className="brand-logo" src="/images/logo.jpg" alt="" />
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
  );
}
