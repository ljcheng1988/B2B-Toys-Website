import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Thriving Elephant | Diecast & Alloy Toy Models - B2B Factory Direct",
    template: "%s | Thriving Elephant",
  },
  description:
    "Thriving Elephant supplies diecast and alloy toy models directly from China factories. 40 model categories, 6 scales, 1-carton MOQ, and OEM/ODM support for wholesalers, importers, and independent retailers.",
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
