
import type { Metadata } from "next";
import { Suspense } from "react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/contexts/CartContext";

import "./globals.css";

export const metadata: Metadata = {
  title: "Nature Avenue",
  description: "Freshness at your doorstep.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Suspense fallback={<div className="h-20" />}>
            <Navbar />
          </Suspense>

          {children}

          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
