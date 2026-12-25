
import { Suspense } from "react";
import ShopClient from "@/components/ShopClient";

export interface Product {
  _id: string;
  name: string;
  image?: string;
  rating: number;
  category: string;
  discount: number;
  storeName: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  shortDescription: string;
}

async function getProducts(): Promise<Product[]> {
  try {
    const API_URL = process.env.API_URL || "http://localhost:5000";

    const response = await fetch(`${API_URL}/products`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);
    return [];
  }
}

async function ShopContent() {
  const products = await getProducts();

  return <ShopClient products={products} />;
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#FAF8F2] px-5 py-16">
          <div className="mx-auto max-w-7xl animate-pulse">
            <div className="mx-auto mb-4 h-9 w-64 rounded-lg bg-gray-200" />
            <div className="mx-auto mb-12 h-4 w-80 rounded bg-gray-200" />

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-80 rounded-xl bg-gray-200"
                />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
