"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";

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

export default function PopularProductsClient({
  products,
}: {
  products: Product[];
}) {
  const topProducts = [...products]
    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    .slice(0, 10);

  if (topProducts.length === 0) {
    return (
      <div className="rounded-xl border border-[#E8E5DC] bg-white p-10 text-center">
        <h3 className="text-xl font-semibold text-[#1B4332]">
          No Products Available
        </h3>
        <p className="mt-2 text-gray-500">
          Products will appear here once they are added.
        </p>
      </div>
    );
  }
const { addToCart } = useCart();
const router = useRouter();
  // Duplicate products for seamless infinite marquee
  const marqueeProducts = [...topProducts, ...topProducts];

  return (
    <div className="relative overflow-hidden">
      {/* Left Fade */}
      <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-12 bg-gradient-to-r from-[#FAF8F2] to-transparent md:w-24" />

      {/* Right Fade */}
      <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-12 bg-gradient-to-l from-[#FAF8F2] to-transparent md:w-24" />

      <motion.div
        className="flex w-max gap-6 py-4"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: 45,
            ease: "linear",
          },
        }}
        whileHover={{ animationPlayState: "paused" }}
      >
        {marqueeProducts.map((product, index) => {
          const hasDiscount =
            product.discount > 0 && product.discountPrice !== null;

          const displayPrice = hasDiscount
            ? product.discountPrice
            : product.price;

          return (
            <div
              key={`${product._id}-${index}`}
              className="group w-[260px] shrink-0 overflow-hidden rounded-xl border border-[#E8E5DC] bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg sm:w-[280px]"
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden bg-[#F5F5EF]">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}

                {hasDiscount && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#1B4332] px-3 py-1 text-xs font-semibold text-white">
                    {product.discount}% OFF
                  </span>
                )}

                {product.stock <= 0 && (
                  <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Information */}
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A3B18A]">
                  {product.category}
                </p>

                <div className="mt-2 flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[#26352B]">
                    {product.name}
                  </h3>

                  <span className="shrink-0 text-sm text-[#C5A46D]">
                    ★ {Number(product.rating || 0).toFixed(1)}
                  </span>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {product.storeName}
                </p>

                <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                  {product.shortDescription}
                </p>

                {/* Price */}
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-xl font-bold text-[#1B4332]">
                    ৳{displayPrice}
                  </span>

                  {hasDiscount && (
                    <span className="text-sm text-gray-400 line-through">
                      ৳{product.price}
                    </span>
                  )}
                </div>

                {/* Stock */}
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-gray-500">{product.unit}</span>

                  {product.stock > 0 ? (
                    <span className="text-green-700">
                      In Stock ({product.stock})
                    </span>
                  ) : (
                    <span className="text-red-500">Out of Stock</span>
                  )}
                </div>

                <Link
                  href={`/products/${product._id}`}
                  className={`mt-5 block w-full rounded-lg py-3 text-center font-medium text-white transition ${
                    product.stock <= 0
                      ? "pointer-events-none bg-gray-400"
                      : "bg-[#1B4332] hover:bg-[#285C45]"
                  }`}
                >
                  View Product
                </Link>
              </div>
            </div>
          );
        })}
      </motion.div>
      {/* View All Products */}
      <div className="mt-10 flex justify-center">
        <Link
          href="/shop"
          className="group inline-flex items-center gap-3 rounded-full border-2 border-[#1B4332] bg-transparent px-8 py-3.5 font-semibold text-[#1B4332] transition-all duration-300 hover:bg-[#1B4332] hover:text-white"
        >
          View All Products
          <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </div>
  );
}
