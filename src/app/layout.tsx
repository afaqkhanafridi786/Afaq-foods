import { Suspense } from "react";
import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteHeaderWrapper } from "@/components/layout/SiteHeaderWrapper";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: {
    default: "Afaq Foods — Fresh. Hot. Delicious.",
    template: "%s | Afaq Foods",
  },
  description:
    "Order fresh, budget-friendly burgers, fries, shawarma, and paratha rolls in Islamabad for delivery, takeaway, or dine-in.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-page text-text">
        <CartProvider>
          <Suspense fallback={<SiteHeader />}>
            <SiteHeaderWrapper />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
