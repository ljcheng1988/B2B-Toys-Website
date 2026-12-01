import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Thriving Elephant | B2B Toy Manufacturing & Wholesale",
    template: "%s | Thriving Elephant",
  },
  description:
    "Thriving Elephant is a B2B toy partner for retailers, distributors, and brands seeking quality toys, OEM/ODM customization, and reliable global supply.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
