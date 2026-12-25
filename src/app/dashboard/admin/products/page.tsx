"use client";

import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import {
  Check,
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  Trash2,
  Package,
  Clock,
  CheckCheck,
  AlertCircle,
  X,
  Store,
  Tag,
  CalendarDays,
  ImageIcon,
  Loader2,
  ShieldCheck,
  ShieldX,
  RotateCcw,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface Product {
  _id: string;
  name: string;
  image?: string;
  category?: string;
  storeName?: string;
  price: number;
  discountPrice?: number;
  discount?: number;
  unit?: string;
  rating?: number;
  stock?: number;
  availability?: boolean;
  shortDescription?: string;
  description?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  adminNote?: string;
  createdAt?: string;
  updatedAt?: string;
}

type ApprovalStatus = "pending" | "approved" | "rejected";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToken = async (): Promise<string> => {
  const result = await authClient.token();

  const token = result.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  return token;
};

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const getStatus = (status?: string): ApprovalStatus => {
  if (status === "approved" || status === "rejected" || status === "pending") {
    return status;
  }

  return "pending";
};

const statusStyles: Record<ApprovalStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const StatusBadge = ({ status }: { status?: string }) => {
  const currentStatus = getStatus(status);

  return (
    <Badge
      variant="outline"
      className={`rounded-full px-3 py-1 capitalize ${statusStyles[currentStatus]}`}
    >
      {currentStatus}
    </Badge>
  );
};

const ProductStatusSwitch = ({
  product,
  onChange,
  loading,
}: {
  product: Product;
  onChange: (status: "approved" | "pending" | "rejected") => void;
  loading: boolean;
}) => {
  const status = getStatus(product.approvalStatus);
  const isApproved = status === "approved";
  const isRejected = status === "rejected";

  return (
    <div className="flex min-w-[160px] items-center gap-3">
      <button
        type="button"
        disabled={loading || isRejected}
        onClick={() => onChange(isApproved ? "pending" : "approved")}
        className={`group relative inline-flex h-9 min-w-[125px] items-center rounded-full border p-1 transition-all duration-300 ${
          isApproved
            ? "border-emerald-200 bg-emerald-50"
            : isRejected
              ? "border-red-200 bg-red-50"
              : "border-amber-200 bg-amber-50"
        } ${loading ? "cursor-wait opacity-60" : ""}`}
      >
        <span
          className={`absolute left-1 flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
            isApproved
              ? "translate-x-[87px] bg-emerald-600"
              : isRejected
                ? "bg-red-500"
                : "bg-amber-500"
          }`}
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
          ) : isApproved ? (
            <Check className="h-4 w-4 text-white" />
          ) : isRejected ? (
            <X className="h-4 w-4 text-white" />
          ) : (
            <Clock className="h-4 w-4 text-white" />
          )}
        </span>

        <span
          className={`w-full text-center text-xs font-bold transition-colors ${
            isApproved ? "pr-6 text-emerald-700" : "pl-7 text-amber-700"
          }`}
        >
          {isApproved ? "Approved" : isRejected ? "Rejected" : "Pending"}
        </span>
      </button>
    </div>
  );
};

const ProductImage = ({
  src,
  name,
  size = "normal",
}: {
  src?: string;
  name: string;
  size?: "normal" | "large";
}) => {
  const [imageError, setImageError] = useState(false);

  const imageSize = size === "large" ? "h-24 w-24" : "h-14 w-14";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F5EF] ${imageSize}`}
    >
      {src && !imageError ? (
        <Image
          src={src}
          alt={name}
          width={100}
          height={100}
          className="h-full w-full object-cover"
          unoptimized
          onError={() => setImageError(true)}
        />
      ) : (
        <ImageIcon className="h-7 w-7 text-[#A3B18A]" />
      )}
    </div>
  );
};

const StatCard = ({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  color: string;
}) => (
  <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-[#1B4332]">{value}</h3>
      </div>
      <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
    </div>
  </div>
);

export default function AdminProductsPage() {
  const [rejectDialog, setRejectDialog] = useState<{
    open: boolean;
    product: Product | null;
  }>({
    open: false,
    product: null,
  });

  const [rejectReason, setRejectReason] = useState("");
  const [statusLoading, setStatusLoading] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    product: Product | null;
  }>({
    open: false,
    product: null,
  });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/admin/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products.");
      }

      const productList = Array.isArray(data) ? data : data.products || [];

      setProducts(productList);
    } catch (error) {
      console.error("Fetch products error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while loading products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateApproval = async (
    product: Product,
    status: ApprovalStatus,
    reason = "",
  ) => {
    try {
      setStatusLoading(product._id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/admin/products/${product._id}/approval`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            approvalStatus: status,
            adminNote: status === "rejected" ? reason.trim() : "",
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update product status.");
      }

      setProducts((previous) =>
        previous.map((item) =>
          item._id === product._id
            ? {
                ...item,
                approvalStatus: status,
                adminNote: status === "rejected" ? reason.trim() : "",
              }
            : item,
        ),
      );

      if (status === "approved") {
        toast.success("Product approved successfully!");
      } else if (status === "pending") {
        toast.success("Product moved to pending!");
      } else {
        toast.success("Product rejected successfully!");
      }

      setRejectDialog({ open: false, product: null });
      setRejectReason("");
    } catch (error) {
      console.error("Approval update error:", error);

      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setStatusLoading(null);
    }
  };
  const deleteProduct = async (product: Product) => {
    try {
      setActionLoading(product._id);

      const token = await getToken();

      const response = await fetch(`${API_URL}/admin/products/${product._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product.");
      }

      setProducts((previous) =>
        previous.filter((item) => item._id !== product._id),
      );

      setDeleteDialog({ open: false, product: null });

      toast.success("Product deleted successfully!");
    } catch (error) {
      console.error("Delete product error:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to delete product.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const categories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean)),
  );

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      (product.storeName || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      getStatus(product.approvalStatus) === statusFilter;

    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const pendingCount = products.filter(
    (product) => getStatus(product.approvalStatus) === "pending",
  ).length;

  const approvedCount = products.filter(
    (product) => getStatus(product.approvalStatus) === "approved",
  ).length;

  const rejectedCount = products.filter(
    (product) => getStatus(product.approvalStatus) === "rejected",
  ).length;

  const openDetails = (product: Product) => {
    setSelectedProduct(product);
    setDetailsOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#8A9878]">
              <ShieldCheck className="h-4 w-4" />
              Admin Dashboard
              <span>/</span>
              Products
            </div>

            <h1 className="text-2xl font-bold text-[#1B4332] sm:text-3xl">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Review, approve, reject and manage marketplace products.
            </p>
          </div>

          <Button
            onClick={fetchProducts}
            disabled={loading}
            className="bg-[#1B4332] text-white hover:bg-[#143728]"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={products.length}
            icon={<Package className="h-6 w-6 text-blue-600" />}
            color="bg-blue-50"
          />

          <StatCard
            title="Pending Review"
            value={pendingCount}
            icon={<Clock className="h-6 w-6 text-amber-600" />}
            color="bg-amber-50"
          />

          <StatCard
            title="Approved Products"
            value={approvedCount}
            icon={<CheckCircle2 className="h-6 w-6 text-emerald-600" />}
            color="bg-emerald-50"
          />

          <StatCard
            title="Rejected Products"
            value={rejectedCount}
            icon={<XCircle className="h-6 w-6 text-red-600" />}
            color="bg-red-50"
          />
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-[#E8E5DC] bg-white p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product or store..."
                className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-11 rounded-md border border-[#E8E5DC] bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#1B4332]"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-11 rounded-md border border-[#E8E5DC] bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#1B4332]"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
            <span>
              Showing{" "}
              <strong className="text-[#1B4332]">
                {filteredProducts.length}
              </strong>{" "}
              of {products.length} products
            </span>

            {(search || statusFilter !== "all" || categoryFilter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
                className="flex items-center gap-1 font-medium text-[#1B4332] hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Product Table */}
        <div className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E8E5DC] px-5 py-4">
            <div>
              <h2 className="font-bold text-[#1B4332]">
                All Marketplace Products
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Manage product approval and visibility.
              </p>
            </div>

            <Package className="h-5 w-5 text-[#8A9878]" />
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <Package className="mb-3 h-12 w-12 text-gray-300" />
              <h3 className="font-semibold text-[#1B4332]">
                No products found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F8F8F3] text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Store</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E8E5DC]">
                    {filteredProducts.map((product) => {
                      const status = getStatus(product.approvalStatus);

                      return (
                        <tr
                          key={product._id}
                          className="transition hover:bg-[#FAF8F2]/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <ProductImage
                                src={product.image}
                                name={product.name}
                              />

                              <div className="min-w-0">
                                <p className="max-w-52 truncate font-semibold text-[#26352B]">
                                  {product.name}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                  {product.unit || "Unit not specified"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="font-medium text-gray-700">
                              {product.storeName || "Unknown Store"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {product.category || "Uncategorized"}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#1B4332]">
                              {formatPrice(
                                product.discountPrice || product.price,
                              )}
                            </p>

                            {product.discountPrice &&
                              product.discountPrice < product.price && (
                                <p className="text-xs text-gray-400 line-through">
                                  {formatPrice(product.price)}
                                </p>
                              )}
                          </td>

                          <td className="px-5 py-4">
                            <ProductStatusSwitch
                              product={product}
                              loading={
                                statusLoading === product._id ||
                                actionLoading === product._id
                              }
                              onChange={(nextStatus) => {
                                if (nextStatus === "rejected") {
                                  setRejectDialog({
                                    open: true,
                                    product,
                                  });
                                } else {
                                  updateApproval(product, nextStatus);
                                }
                              }}
                            />
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1.5">
                              <Button
                                size="icon"
                                variant="ghost"
                                title="View details"
                                onClick={() => openDetails(product)}
                                className="text-gray-600 hover:bg-gray-100"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              {status !== "rejected" && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  title="Reject product"
                                  disabled={
                                    statusLoading === product._id ||
                                    actionLoading === product._id
                                  }
                                  onClick={() => {
                                    setRejectReason("");
                                    setRejectDialog({
                                      open: true,
                                      product,
                                    });
                                  }}
                                  className="rounded-lg text-red-600 transition hover:bg-red-50 hover:text-red-700"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              )}

                              <Button
                                size="icon"
                                variant="ghost"
                                title="Delete product"
                                disabled={actionLoading === product._id}
                                onClick={() =>
                                  setDeleteDialog({
                                    open: true,
                                    product,
                                  })
                                }
                                className="text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-3 p-4 lg:hidden">
                {filteredProducts.map((product) => {
                  const status = getStatus(product.approvalStatus);

                  return (
                    <div
                      key={product._id}
                      className="rounded-xl border border-[#E8E5DC] p-4"
                    >
                      <div className="flex gap-3">
                        <ProductImage src={product.image} name={product.name} />

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-semibold text-[#1B4332]">
                            {product.name}
                          </h3>

                          <p className="mt-1 text-xs text-gray-500">
                            {product.storeName || "Unknown Store"}
                          </p>

                          <div className="mt-2">
                            <StatusBadge status={status} />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E8E5DC] pt-3">
                        <div>
                          <p className="text-xs text-gray-500">Price</p>
                          <p className="font-bold text-[#1B4332]">
                            {formatPrice(
                              product.discountPrice || product.price,
                            )}
                          </p>
                        </div>

                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="outline"
                            title="View details"
                            onClick={() => openDetails(product)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {status !== "approved" ? (
                            <Button
                              size="icon"
                              variant="outline"
                              title="Approve"
                              onClick={() =>
                                openApprovalDialog(product, "approved")
                              }
                            >
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            </Button>
                          ) : (
                            <Button
                              size="icon"
                              variant="outline"
                              title="Unapprove"
                              onClick={() =>
                                openApprovalDialog(product, "pending")
                              }
                            >
                              <RotateCcw className="h-4 w-4 text-amber-600" />
                            </Button>
                          )}

{status !== "rejected" && (
  <Button
    size="icon"
    variant="outline"
    title="Reject"
    disabled={
      statusLoading === product._id ||
      actionLoading === product._id
    }
    onClick={() => {
      setRejectReason("");
      setRejectDialog({
        open: true,
        product,
      });
    }}
  >
    <XCircle className="h-4 w-4 text-red-600" />
  </Button>
)}

                          <Button
                            size="icon"
                            variant="outline"
                            title="Delete"
                            onClick={() =>
                              setDeleteDialog({
                                open: true,
                                product,
                              })
                            }
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Product Details Dialog */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            {selectedProduct && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl text-[#1B4332]">
                    Product Details
                  </DialogTitle>
                  <DialogDescription>
                    Complete information about this marketplace product.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <ProductImage
                      src={selectedProduct.image}
                      name={selectedProduct.name}
                      size="large"
                    />

                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#1B4332]">
                        {selectedProduct.name}
                      </h3>

                      <div className="mt-2">
                        <StatusBadge status={selectedProduct.approvalStatus} />
                      </div>

                      <p className="mt-2 text-sm text-gray-500">
                        {selectedProduct.shortDescription ||
                          "No short description available."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Regular Price</p>
                      <p className="mt-1 font-bold text-[#1B4332]">
                        {formatPrice(selectedProduct.price)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Selling Price</p>
                      <p className="mt-1 font-bold text-[#1B4332]">
                        {formatPrice(
                          selectedProduct.discountPrice ||
                            selectedProduct.price,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Category</p>
                      <p className="mt-1 font-semibold text-gray-700">
                        {selectedProduct.category || "Not specified"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Unit</p>
                      <p className="mt-1 font-semibold text-gray-700">
                        {selectedProduct.unit || "Not specified"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Store</p>
                      <p className="mt-1 font-semibold text-gray-700">
                        {selectedProduct.storeName || "Unknown"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F8F8F3] p-3">
                      <p className="text-xs text-gray-500">Availability</p>
                      <p className="mt-1 font-semibold text-gray-700">
                        {selectedProduct.availability === false
                          ? "Out of Stock"
                          : "Available"}
                      </p>
                    </div>
                  </div>

                  {selectedProduct.description && (
                    <div>
                      <h4 className="mb-2 font-semibold text-[#1B4332]">
                        Description
                      </h4>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {selectedProduct.description}
                      </p>
                    </div>
                  )}

                  {selectedProduct.adminNote && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm font-semibold text-amber-800">
                        Admin Note
                      </p>
                      <p className="mt-1 text-sm text-amber-700">
                        {selectedProduct.adminNote}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Approval Confirmation */}
        <Dialog
          open={rejectDialog.open}
          onOpenChange={(open) => {
            if (!open) {
              setRejectDialog({ open: false, product: null });
              setRejectReason("");
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-700">
                <ShieldX className="h-5 w-5" />
                Reject Product
              </DialogTitle>

              <DialogDescription>
                Provide a reason for rejecting{" "}
                <strong className="text-gray-800">
                  {rejectDialog.product?.name}
                </strong>
                . The store manager should be able to understand the issue.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Rejection Reason <span className="text-red-500">*</span>
              </label>

              <textarea
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="Example: Product image is unclear or product information is incomplete..."
                rows={4}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-[#E8E5DC] p-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />

              <p className="text-right text-xs text-gray-400">
                {rejectReason.length}/500
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                disabled={statusLoading !== null}
                onClick={() => {
                  setRejectDialog({ open: false, product: null });
                  setRejectReason("");
                }}
              >
                Cancel
              </Button>

              <Button
                disabled={
                  !rejectReason.trim() ||
                  !rejectDialog.product ||
                  statusLoading === rejectDialog.product?._id
                }
                onClick={() => {
                  if (rejectDialog.product && rejectReason.trim()) {
                    updateApproval(
                      rejectDialog.product,
                      "rejected",
                      rejectReason,
                    );
                  }
                }}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {statusLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="mr-2 h-4 w-4" />
                )}
                Confirm Rejection
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog
          open={deleteDialog.open}
          onOpenChange={(open) => {
            if (!open) {
              setDeleteDialog({ open: false, product: null });
            }
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-red-700">
                Delete this product permanently?
              </AlertDialogTitle>

              <AlertDialogDescription>
                This action cannot be undone. The product
                <strong className="text-gray-800">
                  {" "}
                  {deleteDialog.product?.name}
                </strong>{" "}
                will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={!!actionLoading}>
                Cancel
              </AlertDialogCancel>

              <AlertDialogAction
                disabled={
                  !deleteDialog.product ||
                  actionLoading === deleteDialog.product?._id
                }
                onClick={(event) => {
                  event.preventDefault();

                  if (deleteDialog.product) {
                    deleteProduct(deleteDialog.product);
                  }
                }}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {actionLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete Product
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
