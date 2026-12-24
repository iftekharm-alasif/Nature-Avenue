
import { Suspense } from "react";
import ProductDetailsClient from "@/components/ProductDetailsClient";

interface Product {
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
  description?: string;
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    const API_URL =
      process.env.API_URL || "http://localhost:5000";

    const response = await fetch(`${API_URL}/products/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) {
      if (response.status === 404) return null;

      throw new Error("Failed to fetch product");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("GET PRODUCT ERROR:", error);
    return null;
  }
}

async function ProductDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#1B4332]">
            Product Not Found
          </h2>
          <p className="mt-2 text-gray-600">
            This product may have been removed or is unavailable.
          </p>
        </div>
      </div>
    );
  }

  return <ProductDetailsClient product={product} />;
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#A3B18A] border-t-[#1B4332]" />
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
