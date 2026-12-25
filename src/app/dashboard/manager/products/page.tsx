
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  ShoppingBag,
  Clock3,
  CheckCircle2,
  XCircle,
  ShieldAlert,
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

type ApprovalStatus = "pending" | "approved" | "rejected";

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
  availability?: boolean;
  shortDescription: string;
  approvalStatus?: ApprovalStatus;
  adminNote?: string;
  createdAt?: string;
}

const filters = [
  { value: "all", label: "All Products" },
  { value: "pending", label: "Pending Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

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

  const getApprovalStatus = (product: Product): ApprovalStatus => {
    return product.approvalStatus || "pending";
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword);

      const matchesFilter =
        filter === "all" || getApprovalStatus(product) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const pendingCount = products.filter(
    (p) => getApprovalStatus(p) === "pending",
  ).length;

  const approvedCount = products.filter(
    (p) => getApprovalStatus(p) === "approved",
  ).length;

  const rejectedCount = products.filter(
    (p) => getApprovalStatus(p) === "rejected",
  ).length;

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
              Manage your products and track their admin approval status.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] bg-white px-4 py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#F0F0E8] disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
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
            title="Pending Review"
            value={pendingCount}
            icon={<Clock3 size={21} />}
            color="amber"
          />

          <StatCard
            title="Approved"
            value={approvedCount}
            icon={<CheckCircle2 size={21} />}
            color="green"
          />

          <StatCard
            title="Rejected"
            value={rejectedCount}
            icon={<XCircle size={21} />}
            color="red"
          />
        </div>

        {/* Approval Information */}
        {pendingCount > 0 && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <Clock3 className="mt-0.5 shrink-0 text-amber-700" size={21} />

            <div>
              <p className="font-semibold text-amber-900">
                Products awaiting approval
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                You have {pendingCount} product(s) waiting for admin review.
                These products will become available in the marketplace after
                approval.
              </p>
            </div>
          </div>
        )}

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
                  {filters.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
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
                  : "Try changing your search keyword or approval filter."}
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
                      <th className="px-6 py-4">Availability</th>
                      <th className="px-6 py-4">Approval Status</th>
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
                            <ProductImage
                              src={product.image}
                              name={product.name}
                            />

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
                            ৳{Number(
                              product.discountPrice ?? product.price,
                            ).toFixed(2)}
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

                        <td className="px-6 py-4">
                          <AvailabilityBadge
                            available={product.availability !== false}
                          />
                        </td>

                        <td className="px-6 py-4">
                          <ApprovalBadge
                            status={getApprovalStatus(product)}
                          />

                          {getApprovalStatus(product) === "rejected" &&
                            product.adminNote && (
                              <p
                                className="mt-2 max-w-48 text-xs leading-5 text-red-600"
                                title={product.adminNote}
                              >
                                Reason: {product.adminNote}
                              </p>
                            )}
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
                      <ProductImage
                        src={product.image}
                        name={product.name}
                        mobile
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-bold text-[#1B4332]">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-xs text-[#8A9878]">
                          {product.category}
                        </p>

                        <p className="mt-2 font-bold text-[#1B4332]">
                          ৳{Number(
                            product.discountPrice ?? product.price,
                          ).toFixed(2)}
                          <span className="ml-1 text-xs font-normal text-[#8A9878]">
                            / {product.unit}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-[#E8E5DC] pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <AvailabilityBadge
                          available={product.availability !== false}
                        />

                        <ApprovalBadge
                          status={getApprovalStatus(product)}
                        />
                      </div>

                      {getApprovalStatus(product) === "rejected" &&
                        product.adminNote && (
                          <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                            <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                              <ShieldAlert size={15} />
                              Admin Feedback
                            </div>

                            <p className="mt-1 text-xs leading-5 text-red-600">
                              {product.adminNote}
                            </p>
                          </div>
                        )}

                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/manager/products/${product._id}/edit`}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E8E5DC] px-3 py-2 text-sm font-semibold text-[#1B4332]"
                        >
                          <Pencil size={15} />
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() => openDeleteDialog(product)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600"
                        >
                          <Trash2 size={15} />
                          Delete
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

      {/* Delete Confirmation */}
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

function ProductImage({
  src,
  name,
  mobile = false,
}: {
  src?: string;
  name: string;
  mobile?: boolean;
}) {
  const size = mobile ? "h-20 w-20" : "h-14 w-14";

  return (
    <div
      className={`relative ${size} shrink-0 overflow-hidden rounded-xl border border-[#E8E5DC] bg-[#FAF8F2]`}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={mobile ? "80px" : "56px"}
          className="object-cover"
          unoptimized
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[#A3B18A]">
          <Package size={mobile ? 25 : 23} />
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color = "default",
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color?: "default" | "amber" | "green" | "red";
}) {
  const styles = {
    default: "bg-[#EAEDE3] text-[#1B4332]",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#8A9878]">{title}</p>
          <p className="mt-2 text-3xl font-bold text-[#1B4332]">{value}</p>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  const config = {
    pending: {
      label: "Pending Review",
      className: "bg-amber-50 text-amber-700 border-amber-200",
      icon: <Clock3 size={13} />,
    },
    approved: {
      label: "Approved",
      className: "bg-green-50 text-green-700 border-green-200",
      icon: <CheckCircle2 size={13} />,
    },
    rejected: {
      label: "Rejected",
      className: "bg-red-50 text-red-700 border-red-200",
      icon: <XCircle size={13} />,
    },
  };

  const item = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${item.className}`}
    >
      {item.icon}
      {item.label}
    </span>
  );
}

function AvailabilityBadge({ available }: { available: boolean }) {
  return available ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
      <CheckCircle2 size={13} />
      In Stock
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600">
      <XCircle size={13} />
      Out of Stock
    </span>
  );
}
