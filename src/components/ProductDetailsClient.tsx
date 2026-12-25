
"use client";

import { useCart } from "@/contexts/CartContext";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  Star,
  Truck,
  ShieldCheck,
  CheckCircle2,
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
  availability?: boolean;
  stock?: number;
  shortDescription: string;
}

export default function ProductDetailsClient({
  product,
}: {
  product: Product;
}) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  const { addToCart } = useCart();

  // Legacy products without availability are treated as available.
  const isAvailable = product.availability !== false;

  const hasDiscount =
    product.discount > 0 && product.discountPrice !== null;

  const finalPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  const totalPrice = finalPrice * quantity;

  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] transition hover:text-[#A3B18A]"
        >
          <ArrowLeft size={17} />
          Back to Shop
        </Link>

        <p className="mt-5 text-sm text-gray-500">
          Home / Shop / {product.category} / {product.name}
        </p>
      </div>

      {/* Product Details */}
      <section className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Product Image */}
          <div className="relative overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white">
            <div className="flex aspect-square items-center justify-center bg-[#F5F5EF]">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-gray-400">
                  No Image Available
                </div>
              )}
            </div>

            {hasDiscount && (
              <span className="absolute left-5 top-5 rounded-full bg-[#1B4332] px-4 py-2 text-sm font-bold text-white">
                {product.discount}% OFF
              </span>
            )}

            {!isAvailable && (
              <span className="absolute right-5 top-5 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
                Out of Stock
              </span>
            )}
          </div>

          {/* Product Information */}
          <div className="py-2">
            <span className="inline-block rounded-full bg-[#A3B18A]/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#1B4332]">
              {product.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight text-[#1B4332] md:text-4xl">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 text-[#C5A46D]">
                <Star size={19} fill="currentColor" />
                <span className="font-bold">
                  {Number(product.rating || 0).toFixed(1)}
                </span>
              </div>

              <span className="text-sm text-gray-400">|</span>

              <span className="text-sm text-gray-600">
                Sold by:{" "}
                <strong className="text-[#1B4332]">
                  {product.storeName}
                </strong>
              </span>
            </div>

            {/* Description */}
            <p className="mt-6 text-base leading-8 text-gray-600">
              {product.shortDescription}
            </p>

            {/* Price */}
            <div className="mt-7 rounded-xl border border-[#E8E5DC] bg-white p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold text-[#1B4332]">
                  ৳{finalPrice}
                </span>

                {hasDiscount && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      ৳{product.price}
                    </span>

                    <span className="rounded-md bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                      Save ৳{product.price - finalPrice}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Price per {product.unit}
              </p>
            </div>

            {/* Availability */}
            <div className="mt-6 flex items-center gap-2">
              {isAvailable ? (
                <>
                  <CheckCircle2
                    size={19}
                    className="text-green-600"
                  />
                  <span className="text-sm font-medium text-green-700">
                    In Stock
                  </span>
                </>
              ) : (
                <span className="text-sm font-medium text-red-600">
                  Currently Unavailable
                </span>
              )}
            </div>

            {/* Quantity */}
            <div className="mt-7">
              <p className="mb-3 text-sm font-semibold text-[#26352B]">
                Select Quantity
              </p>

              <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#E8E5DC] bg-white">
                <button
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  disabled={!isAvailable || quantity <= 1}
                  className="flex h-12 w-12 items-center justify-center text-[#1B4332] transition hover:bg-[#A3B18A]/20 disabled:opacity-30"
                  aria-label="Decrease quantity"
                >
                  <Minus size={17} />
                </button>

                <span className="flex h-12 min-w-14 items-center justify-center border-x border-[#E8E5DC] font-bold text-[#1B4332]">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((q) => q + 1)
                  }
                  disabled={!isAvailable}
                  className="flex h-12 w-12 items-center justify-center text-[#1B4332] transition hover:bg-[#A3B18A]/20 disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            {/* Total */}
            <div className="mt-5 flex items-center justify-between rounded-lg bg-[#A3B18A]/15 p-4">
              <span className="text-sm font-medium text-[#26352B]">
                Total Price
              </span>

              <span className="text-xl font-bold text-[#1B4332]">
                ৳{totalPrice}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                disabled={!isAvailable}
                onClick={() => addToCart(product, quantity)}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#1B4332] py-4 font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart size={19} />
                Add to Cart
              </button>

              <button
                disabled={!isAvailable}
                onClick={() =>
                  alert("Checkout functionality will be connected soon!")
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] py-4 font-semibold text-white transition hover:bg-[#285C45] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Zap size={19} />
                Buy Now
              </button>
            </div>

            {/* Benefits */}
            <div className="mt-9 grid grid-cols-1 gap-4 border-t border-[#E8E5DC] pt-7 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Truck
                  className="shrink-0 text-[#A3B18A]"
                  size={25}
                />

                <div>
                  <p className="text-sm font-semibold text-[#26352B]">
                    Fast Delivery
                  </p>

                  <p className="text-xs text-gray-500">
                    Delivered to your doorstep
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck
                  className="shrink-0 text-[#A3B18A]"
                  size={25}
                />

                <div>
                  <p className="text-sm font-semibold text-[#26352B]">
                    Quality Products
                  </p>

                  <p className="text-xs text-gray-500">
                    Freshness you can trust
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Information Tabs */}
        <div className="mt-16 rounded-2xl border border-[#E8E5DC] bg-white p-6 md:p-8">
          <div className="flex flex-wrap gap-6 border-b border-[#E8E5DC]">
            <button
              onClick={() => setActiveTab("description")}
              className={`pb-4 text-sm font-semibold ${
                activeTab === "description"
                  ? "border-b-2 border-[#1B4332] text-[#1B4332]"
                  : "text-gray-400"
              }`}
            >
              Description
            </button>

            <button
              onClick={() => setActiveTab("information")}
              className={`pb-4 text-sm font-semibold ${
                activeTab === "information"
                  ? "border-b-2 border-[#1B4332] text-[#1B4332]"
                  : "text-gray-400"
              }`}
            >
              Additional Information
            </button>
          </div>

          {activeTab === "description" ? (
            <div className="py-6">
              <h2 className="text-xl font-bold text-[#1B4332]">
                About {product.name}
              </h2>

              <p className="mt-4 max-w-3xl leading-8 text-gray-600">
                {product.shortDescription}
              </p>
            </div>
          ) : (
            <div className="py-6">
              <div className="max-w-xl space-y-4">
                {[
                  ["Product Name", product.name],
                  ["Category", product.category],
                  ["Store", product.storeName],
                  ["Unit", product.unit],
                  ["Rating", `${product.rating} / 5`],
                  [
                    "Availability",
                    isAvailable ? "In Stock" : "Out of Stock",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-[#E8E5DC] pb-3 text-sm"
                  >
                    <span className="text-gray-500">
                      {label}
                    </span>

                    <span className="font-semibold text-[#26352B]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
