
"use client";

import { useCart } from "@/contexts/CartContext";
import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  Star,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  ShoppingCart,
} from "lucide-react";
import type { Product } from "@/app/shop/page";

interface ShopClientProps {
  products: Product[];
}

const PRODUCTS_PER_PAGE = 8;

export default function ShopClient({ products }: ShopClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const { addToCart } = useCart();

  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(products.map((product) => product.category).filter(Boolean)),
      ).sort(),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search
    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.storeName.toLowerCase().includes(query),
      );
    }

    // Category filter
    if (category !== "All") {
      result = result.filter((product) => product.category === category);
    }

    // Maximum price filter
    if (maxPrice !== "" && Number(maxPrice) >= 0) {
      result = result.filter((product) => {
        const price =
          product.discount > 0 && product.discountPrice !== null
            ? product.discountPrice
            : product.price;

        return price <= Number(maxPrice);
      });
    }

    // Availability filter
    if (inStockOnly) {
      result = result.filter(
        (product) => product.availability !== false,
      );
    }

    // Sorting
    switch (sort) {
      case "price-low":
        result.sort(
          (a, b) =>
            (a.discountPrice ?? a.price) -
            (b.discountPrice ?? b.price),
        );
        break;

      case "price-high":
        result.sort(
          (a, b) =>
            (b.discountPrice ?? b.price) -
            (a.discountPrice ?? a.price),
        );
        break;

      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
        result.sort((a, b) => b._id.localeCompare(a._id));
        break;

      default:
        break;
    }

    return result;
  }, [products, search, category, maxPrice, inStockOnly, sort]);

  // Pagination
  const totalPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE,
  );

  const validPage = Math.min(currentPage, Math.max(totalPages, 1));

  const startIndex = (validPage - 1) * PRODUCTS_PER_PAGE;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE,
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("featured");
    setMaxPrice("");
    setInStockOnly(false);
    setCurrentPage(1);
  };

  const updateSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const updateCategory = (value: string) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const updateSort = (value: string) => {
    setSort(value);
    setCurrentPage(1);
  };

  const updateMaxPrice = (value: string) => {
    setMaxPrice(value);
    setCurrentPage(1);
  };

  const updateStock = (value: boolean) => {
    setInStockOnly(value);
    setCurrentPage(1);
  };

  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      {/* Hero Header */}
      <section className="bg-[#1B4332] px-6 py-16 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[3px] text-[#A3B18A]">
          Nature Avenue Marketplace
        </p>

        <h1 className="text-3xl font-bold md:text-5xl">
          Explore Our Products
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
          Discover fresh groceries, quality ingredients and everyday essentials
          at affordable prices.
        </p>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2 text-sm">
          <ShoppingBag size={16} />
          {products.length} Products Available
        </div>
      </section>

      {/* Shop Content */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        {/* Search Bar */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => updateSearch(e.target.value)}
              placeholder="Search products, categories or stores..."
              className="w-full rounded-xl border border-[#E8E5DC] bg-white py-4 pl-12 pr-4 text-sm text-[#26352B] outline-none transition focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
            />
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#E8E5DC] bg-white px-4">
            <SlidersHorizontal size={18} className="text-[#1B4332]" />

            <select
              value={sort}
              onChange={(e) => updateSort(e.target.value)}
              className="w-full bg-transparent py-4 text-sm text-[#26352B] outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Filters */}
          <aside className="h-fit rounded-xl border border-[#E8E5DC] bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-[#1B4332]">
                <SlidersHorizontal size={18} />
                Filters
              </h2>

              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-[#A3B18A] hover:text-[#1B4332]"
              >
                Clear All
              </button>
            </div>

            {/* Categories */}
            <div>
              <h3 className="mb-4 font-semibold text-[#26352B]">
                Categories
              </h3>

              <div className="space-y-3">
                {categories.map((item) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center justify-between text-sm"
                  >
                    <span
                      className={
                        category === item
                          ? "font-semibold text-[#1B4332]"
                          : "text-gray-600"
                      }
                    >
                      {item}
                    </span>

                    <input
                      type="radio"
                      name="category"
                      checked={category === item}
                      onChange={() => updateCategory(item)}
                      className="accent-[#1B4332]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="my-6 border-t border-[#E8E5DC]" />

            {/* Price Filter */}
            <div>
              <h3 className="mb-3 font-semibold text-[#26352B]">
                Maximum Price
              </h3>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  ৳
                </span>

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => updateMaxPrice(e.target.value)}
                  placeholder="Enter maximum price"
                  className="w-full rounded-lg border border-[#E8E5DC] py-3 pl-8 pr-3 text-sm text-[#26352B] outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <div className="my-6 border-t border-[#E8E5DC]" />

            {/* Availability */}
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-semibold text-[#26352B]">
                In Stock Only
              </span>

              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateStock(e.target.checked)}
                className="h-4 w-4 accent-[#1B4332]"
              />
            </label>

            <button
              onClick={clearFilters}
              className="mt-7 w-full rounded-lg border border-[#1B4332] py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
            >
              Reset Filters
            </button>
          </aside>

          {/* Product Area */}
          <div>
            {/* Results Information */}
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#1B4332]">
                  All Products
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Showing {filteredProducts.length === 0 ? 0 : startIndex + 1}
                  {" - "}
                  {Math.min(
                    startIndex + PRODUCTS_PER_PAGE,
                    filteredProducts.length,
                  )}{" "}
                  of {filteredProducts.length} products
                </p>
              </div>

              <span className="text-sm text-gray-500">
                {products.length} total products
              </span>
            </div>

            {/* Product Grid */}
            {currentProducts.length === 0 ? (
              <div className="rounded-xl border border-[#E8E5DC] bg-white px-5 py-20 text-center">
                <PackageCheck
                  size={42}
                  className="mx-auto text-[#A3B18A]"
                />

                <h3 className="mt-4 text-xl font-bold text-[#1B4332]">
                  No Products Found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filter options.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-6 rounded-lg bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#285C45]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {currentProducts.map((product) => {
                  const hasDiscount =
                    product.discount > 0 &&
                    product.discountPrice !== null;

                  const finalPrice = hasDiscount
                    ? product.discountPrice!
                    : product.price;

                  // Legacy products without availability are available.
                  const isAvailable = product.availability !== false;

                  return (
                    <article
                      key={product._id}
                      className="group overflow-hidden rounded-xl border border-[#E8E5DC] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      {/* Image */}
                      <div className="relative h-56 overflow-hidden bg-[#F5F5EF]">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-gray-400">
                            No Image Available
                          </div>
                        )}

                        {hasDiscount && (
                          <span className="absolute left-3 top-3 rounded-full bg-[#1B4332] px-3 py-1.5 text-xs font-bold text-white">
                            {product.discount}% OFF
                          </span>
                        )}

                        {!isAvailable && (
                          <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      {/* Details */}
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#A3B18A]">
                            {product.category}
                          </span>

                          <span className="flex items-center gap-1 text-sm font-semibold text-[#C5A46D]">
                            <Star size={15} fill="currentColor" />
                            {Number(product.rating || 0).toFixed(1)}
                          </span>
                        </div>

                        <h3 className="mt-3 line-clamp-1 text-lg font-bold text-[#26352B]">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          Sold by: {product.storeName}
                        </p>

                        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                          {product.shortDescription}
                        </p>

                        {/* Price */}
                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-xl font-bold text-[#1B4332]">
                            ৳{finalPrice}
                          </span>

                          {hasDiscount && (
                            <span className="text-sm text-gray-400 line-through">
                              ৳{product.price}
                            </span>
                          )}

                          <span className="ml-auto text-xs text-gray-500">
                            / {product.unit}
                          </span>
                        </div>

                        {/* Availability */}
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-gray-500">
                            Availability
                          </span>

                          {isAvailable ? (
                            <span className="font-medium text-green-700">
                              In Stock
                            </span>
                          ) : (
                            <span className="font-medium text-red-500">
                              Out of Stock
                            </span>
                          )}
                        </div>

                        {/* Product Actions */}
                        <div className="mt-5 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => addToCart(product)}
                            aria-label={`Add ${product.name} to cart`}
                            title="Add to Cart"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#1B4332] text-[#1B4332] transition duration-300 hover:bg-[#1B4332] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ShoppingCart size={19} />
                          </button>

                          <Link
                            href={`/products/${product._id}`}
                            className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#1B4332] px-3 text-sm font-semibold text-white transition duration-300 hover:bg-[#285C45]"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={validPage === 1}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E5DC] bg-white text-[#1B4332] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${
                      validPage === page
                        ? "bg-[#1B4332] text-white"
                        : "border border-[#E8E5DC] bg-white text-[#26352B] hover:border-[#1B4332]"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1),
                    )
                  }
                  disabled={validPage === totalPages}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E5DC] bg-white text-[#1B4332] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
