
import type { Metadata } from "next";
import { Suspense } from "react";
import { Philosopher } from "next/font/google";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/contexts/CartContext";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const philosopher = Philosopher({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-philosopher",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nature Avenue",
  description: "Fresh and natural grocery marketplace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={philosopher.variable}>
      <body>
        <CartProvider>
          <Suspense fallback={<div className="h-20" />}>
            <Navbar />
          </Suspense>

          {children}

          <Footer />
        </CartProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
