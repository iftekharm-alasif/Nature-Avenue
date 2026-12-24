
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  ShoppingBasket,
  ShieldCheck,
  Truck,
} from "lucide-react";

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
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    const response = await fetch(
      `${process.env.API_URL || "http://localhost:5000"}/products/${id}`,
      { cache: "no-store" }
    );

    if (!response.ok) return null;

    return await response.json();
  } catch (error) {
    console.error("Product fetching error:", error);
    return null;
  }
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#FAF8F2] px-5">
        <div className="text-center">
          <Package size={48} className="mx-auto text-[#A3B18A]" />
          <h1 className="mt-5 text-2xl font-bold text-[#1B4332]">
            Product Not Found
          </h1>
          <p className="mt-2 text-gray-500">
            This product may have been removed or is unavailable.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex rounded-lg bg-[#1B4332] px-6 py-3 text-white hover:bg-[#285C45]"
          >
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  return <ProductDetailsClient product={product} />;
}

import ProductDetailsClient from "@/components/ProductDetailsClient";
