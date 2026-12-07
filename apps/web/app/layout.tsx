import "./globals.css";
import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/lib/cart";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "OjaSquare | Your Market. Your Choice. Delivered.",
  description: "Shop from real Nigerian markets without visiting them.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#167C45" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans antialiased"><CartProvider><SiteHeader /><div className="flex-1">{children}</div><SiteFooter /></CartProvider></body>
    </html>
  );
}
