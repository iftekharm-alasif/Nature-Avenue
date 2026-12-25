
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Package,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
  Boxes,
  AlertTriangle,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  image?: string;
  images?: string[];
  category: string;
  price: number;
  discount: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  shortDescription: string;
  createdAt?: string;
}

export default function ManagerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/manager/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load products.");
      }

      setProducts(result.products || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      setDeleting(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Your session has expired. Please login again.");
      }

      const response = await fetch(
        `${API_URL}/manager/products/${selectedProduct._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete product.");
      }

      setProducts((prev) =>
        prev.filter((product) => product._id !== selectedProduct._id),
      );

      toast.success("Product deleted successfully.");
      setDialogOpen(false);
      setSelectedProduct(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete product.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteDialog = (product: Product) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all"
        ? true
        : filter === "available"
          ? product.stock > 5
          : filter === "low"
            ? product.stock > 0 && product.stock <= 5
            : product.stock === 0;

    return matchesSearch && matchesFilter;
  });

  const availableCount = products.filter((p) => p.stock > 5).length;
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= 5,
  ).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#8A9878]">
              <Package size={17} />
              STORE MANAGEMENT
            </p>

            <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
              My Products
            </h1>

            <p className="mt-2 text-sm text-[#747C70]">
              Manage all products available in your assigned store.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] bg-white px-4 py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#F0F0E8]"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              href="/dashboard/manager/add-product"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#285C45]"
            >
              <Plus size={18} />
              Add Product
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={products.length}
            icon={<ShoppingBag size={21} />}
          />
          <StatCard
            title="Available"
            value={availableCount}
            icon={<Package size={21} />}
          />
          <StatCard
            title="Low Stock"
            value={lowStockCount}
            icon={<AlertTriangle size={21} />}
          />
          <StatCard
            title="Out of Stock"
            value={outOfStockCount}
            icon={<Boxes size={21} />}
          />
        </div>

        {/* Product List */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
          <div className="border-b border-[#E8E5DC] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#1B4332]">
                  Product Inventory
                </h2>
                <p className="mt-1 text-sm text-[#8A9878]">
                  {filteredProducts.length} products found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#8A9878] sm:w-64"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-2.5 text-sm text-[#26352B] outline-none focus:border-[#8A9878]"
                >
                  <option value="all">All Products</option>
                  <option value="available">Available</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <Loader2 size={35} className="animate-spin text-[#1B4332]" />
              <p className="text-sm text-[#8A9878]">Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 rounded-2xl bg-[#EAEDE3] p-5 text-[#1B4332]">
                <Package size={35} />
              </div>

              <h3 className="text-lg font-bold text-[#1B4332]">
                {products.length === 0
                  ? "No Products Yet"
                  : "No Products Found"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-[#8A9878]">
                {products.length === 0
                  ? "Start adding grocery products to your store."
                  : "Try changing your search keyword or filter."}
              </p>

              {products.length === 0 && (
                <Link
                  href="/dashboard/manager/add-product"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#285C45]"
                >
                  <Plus size={17} />
                  Add Your First Product
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#FAF8F2] text-xs uppercase tracking-wider text-[#788276]">
                    <tr>
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Stock</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E8E5DC]">
                    {filteredProducts.map((product) => (
                      <tr
                        key={product._id}
                        className="transition hover:bg-[#FAF8F2]/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E8E5DC] bg-[#FAF8F2]">
                              {product.image ? (
                                <Image
                                  src={product.image}
                                  alt={product.name}
                                  fill
                                  sizes="56px"
                                  className="object-cover"
                                  unoptimized
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[#A3B18A]">
                                  <Package size={23} />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-52 truncate font-bold text-[#1B4332]">
                                {product.name}
                              </p>
                              <p className="mt-1 max-w-52 truncate text-xs text-[#8A9878]">
                                {product.shortDescription}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-[#EAEDE3] px-3 py-1.5 text-xs font-semibold text-[#1B4332]">
                            {product.category}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-bold text-[#1B4332]">
                            ৳{Number(product.discountPrice ?? product.price).toFixed(2)}
                          </p>
                          {product.discount > 0 && (
                            <p className="text-xs text-[#8A9878] line-through">
                              ৳{Number(product.price).toFixed(2)}
                            </p>
                          )}
                          <p className="text-xs text-[#8A9878]">
                            / {product.unit}
                          </p>
                        </td>

                        <td className="px-6 py-4 font-semibold text-[#26352B]">
                          {product.stock}
                        </td>

                        <td className="px-6 py-4">
                          <StockBadge stock={product.stock} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/dashboard/manager/products/${product._id}/edit`}
                              title="Edit product"
                              className="rounded-lg border border-[#E8E5DC] p-2.5 text-[#1B4332] transition hover:bg-[#EAEDE3]"
                            >
                              <Pencil size={17} />
                            </Link>

                            <button
                              type="button"
                              onClick={() => openDeleteDialog(product)}
                              title="Delete product"
                              className="rounded-lg border border-red-100 p-2.5 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-4 p-4 md:hidden">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className="rounded-xl border border-[#E8E5DC] p-4"
                  >
                    <div className="flex gap-3">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#FAF8F2]">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#A3B18A]">
                            <Package size={25} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold text-[#1B4332]">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#8A9878]">
                          {product.category}
                        </p>
                        <p className="mt-2 font-bold text-[#1B4332]">
                          ৳{Number(product.discountPrice ?? product.price).toFixed(2)}
                          <span className="ml-1 text-xs font-normal text-[#8A9878]">
                            / {product.unit}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E8E5DC] pt-3">
                      <div>
                        <p className="text-xs text-[#8A9878]">Stock: {product.stock}</p>
                        <StockBadge stock={product.stock} />
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/dashboard/manager/products/${product._id}/edit`}
                          className="rounded-lg border border-[#E8E5DC] p-2.5 text-[#1B4332]"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => openDeleteDialog(product)}
                          className="rounded-lg border border-red-100 p-2.5 text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Shadcn Delete Confirmation Dialog */}
      <AlertDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!deleting) {
            setDialogOpen(open);
            if (!open) setSelectedProduct(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl border-[#E8E5DC]">
          <AlertDialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={23} />
            </div>

            <AlertDialogTitle className="text-xl font-bold text-[#1B4332]">
              Delete Product?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-sm leading-6 text-[#747C70]">
              Are you sure you want to delete{" "}
              <span className="font-bold text-[#1B4332]">
                {selectedProduct?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={deleting}
              className="rounded-xl border-[#E8E5DC] bg-white"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleDelete();
              }}
              disabled={deleting}
              className="rounded-xl bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={16} className="mr-2" />
                  Delete Product
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#8A9878]">{title}</p>
          <p className="mt-2 text-3xl font-bold text-[#1B4332]">{value}</p>
        </div>
        <div className="rounded-xl bg-[#EAEDE3] p-3 text-[#1B4332]">
          {icon}
        </div>
      </div>
    </div>
  );
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="mt-1 inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
        Out of Stock
      </span>
    );
  }

  if (stock <= 5) {
    return (
      <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        Low Stock
      </span>
    );
  }

  return (
    <span className="mt-1 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
      Available
    </span>
  );
}
