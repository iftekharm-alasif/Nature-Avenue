
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  Search,
  RefreshCw,
  ShoppingBag,
  CalendarDays,
  Store,
  CreditCard,
  X,
  Loader2,
  ArrowUpRight,
  ReceiptText,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Order {
  _id: string;
  orderNumber?: string;
  storeName?: string;
  items?: Array<{
    name: string;
    quantity: number;
    price?: number;
    image?: string;
  }>;
  totalAmount?: number;
  total?: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getStatusStyle = (status: string) => {
  const value = status?.toLowerCase();

  if (["delivered", "completed"].includes(value)) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (["pending"].includes(value)) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  if (["cancel", "cancelled"].includes(value)) {
    return "bg-red-50 text-red-700 border-red-200";
  }

  if (
    ["confirm", "ready for delivery", "out for delivery"].includes(value)
  ) {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }

  return "bg-gray-100 text-gray-700 border-gray-200";
};

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    return result.data?.token;
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please login to view your orders.");
      }

      const response = await fetch(`${API_URL}/customer/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load orders.");
      }

      setOrders(result.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const cancelOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const token = await getToken();

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/customer/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to cancel order.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? { ...order, status: "cancel" }
            : order
        )
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: "cancel" });
      }
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to cancel order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        filter === "all" ||
        order.status?.toLowerCase() === filter;

      const query = search.toLowerCase();

      const matchesSearch =
        (order.orderNumber || order._id).toLowerCase().includes(query) ||
        (order.storeName || "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const totalSpent = orders
    .filter((order) => order.paymentStatus?.toLowerCase() === "paid")
    .reduce(
      (sum, order) => sum + (order.totalAmount ?? order.total ?? 0),
      0
    );

  const pendingCount = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#8A9878]">
              <Package size={16} />
              CUSTOMER DASHBOARD
            </div>
            <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-[#747C70]">
              Track your purchases and manage your grocery orders.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] bg-white px-4 py-3 text-sm font-semibold text-[#1B4332] shadow-sm transition hover:bg-[#F0F0E8] disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#747C70]">
                Total Orders
              </p>
              <div className="rounded-xl bg-[#EAF0E5] p-3 text-[#1B4332]">
                <ShoppingBag size={20} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#1B4332]">
              {loading ? "—" : orders.length}
            </p>
            <p className="mt-1 text-xs text-[#8A9878]">
              All your purchases
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#747C70]">
                Pending Orders
              </p>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Package size={20} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#1B4332]">
              {loading ? "—" : pendingCount}
            </p>
            <p className="mt-1 text-xs text-[#8A9878]">
              Waiting for confirmation
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#747C70]">
                Total Paid
              </p>
              <div className="rounded-xl bg-[#F8F1E4] p-3 text-[#A17C3D]">
                <CreditCard size={20} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#1B4332]">
              {loading ? "—" : formatPrice(totalSpent)}
            </p>
            <p className="mt-1 text-xs text-[#8A9878]">
              Successful payments
            </p>
          </div>
        </div>

        {/* Orders List */}
        <div className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">

          <div className="border-b border-[#E8E5DC] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#1B4332]">
                  Order History
                </h2>
                <p className="mt-1 text-sm text-[#8A9878]">
                  {filteredOrders.length} orders found
                </p>
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search order or store..."
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm text-[#26352B] outline-none transition focus:border-[#1B4332]"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { label: "All Orders", value: "all" },
                { label: "Pending", value: "pending" },
                { label: "Confirmed", value: "confirm" },
                { label: "Delivered", value: "delivered" },
                { label: "Cancelled", value: "cancel" },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === item.value
                      ? "bg-[#1B4332] text-white"
                      : "border border-[#E8E5DC] bg-white text-[#747C70] hover:bg-[#F0F0E8]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="mb-3 animate-spin text-[#1B4332]" size={32} />
                <p className="text-sm text-[#747C70]">
                  Loading your orders...
                </p>
              </div>
            ) : error ? (
              <div className="py-16 text-center">
                <p className="font-semibold text-red-600">{error}</p>
                <button
                  onClick={fetchOrders}
                  className="mt-4 rounded-xl bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Try Again
                </button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 rounded-full bg-[#EAF0E5] p-5 text-[#1B4332]">
                  <ShoppingBag size={32} />
                </div>
                <h3 className="text-lg font-bold text-[#1B4332]">
                  {orders.length === 0
                    ? "No orders yet"
                    : "No matching orders"}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[#8A9878]">
                  {orders.length === 0
                    ? "Your grocery orders will appear here after you complete checkout."
                    : "Try changing your search or order status filter."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const orderTotal =
                    order.totalAmount ?? order.total ?? 0;

                  const canCancel =
                    order.status?.toLowerCase() === "pending";

                  return (
                    <div
                      key={order._id}
                      className="rounded-2xl border border-[#E8E5DC] p-4 transition hover:border-[#A3B18A] sm:p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#1B4332]">
                              #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                            </span>
                            <span
                              className={`rounded-full border px-3 py-1 text-[11px] font-semibold capitalize ${getStatusStyle(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#747C70]">
                            <span className="flex items-center gap-1.5">
                              <Store size={14} />
                              {order.storeName || "Nature Avenue Store"}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <CalendarDays size={14} />
                              {formatDate(order.createdAt)}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Package size={14} />
                              {order.items?.length || 0} items
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E5DC] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                          <div>
                            <p className="text-[11px] text-[#8A9878]">
                              Order Total
                            </p>
                            <p className="mt-1 text-lg font-bold text-[#1B4332]">
                              {formatPrice(orderTotal)}
                            </p>
                            <span
                              className={`mt-1 inline-block text-[11px] font-semibold ${
                                order.paymentStatus?.toLowerCase() === "paid"
                                  ? "text-emerald-600"
                                  : "text-amber-600"
                              }`}
                            >
                              Payment: {order.paymentStatus || "Unpaid"}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="flex items-center gap-1.5 rounded-xl border border-[#E8E5DC] px-3 py-2.5 text-xs font-semibold text-[#1B4332] transition hover:bg-[#EAF0E5]"
                            >
                              Details
                              <ArrowUpRight size={14} />
                            </button>

                            {canCancel && (
                              <button
                                onClick={() => cancelOrder(order._id)}
                                disabled={cancellingId === order._id}
                                className="flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                {cancellingId === order._id ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <X size={14} />
                                )}
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Order Details Modal */}
        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#8A9878]">
                    ORDER DETAILS
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#1B4332]">
                    #{selectedOrder.orderNumber || selectedOrder._id.slice(-8).toUpperCase()}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-full bg-[#F0F0E8] p-2 text-[#1B4332] hover:bg-[#EAF0E5]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#747C70]">Store</span>
                  <span className="font-semibold text-[#1B4332]">
                    {selectedOrder.storeName || "Nature Avenue Store"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#747C70]">Order Date</span>
                  <span className="font-semibold text-[#1B4332]">
                    {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#747C70]">Payment</span>
                  <span className="font-semibold text-[#1B4332]">
                    {selectedOrder.paymentStatus || "Unpaid"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#747C70]">Status</span>
                  <span className="font-semibold capitalize text-[#1B4332]">
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-[#E8E5DC]" />

              <h4 className="mb-3 flex items-center gap-2 font-bold text-[#1B4332]">
                <ReceiptText size={17} />
                Ordered Items
              </h4>

              <div className="space-y-3">
                {selectedOrder.items?.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF8F2] p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#26352B]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#8A9878]">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-[#1B4332]">
                      {formatPrice((item.price || 0) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E8E5DC] pt-4">
                <span className="font-semibold text-[#26352B]">
                  Total Amount
                </span>
                <span className="text-xl font-bold text-[#1B4332]">
                  {formatPrice(
                    selectedOrder.totalAmount ?? selectedOrder.total ?? 0
                  )}
                </span>
              </div>

              {selectedOrder.status?.toLowerCase() === "pending" && (
                <button
                  onClick={() => cancelOrder(selectedOrder._id)}
                  disabled={cancellingId === selectedOrder._id}
                  className="mt-5 w-full rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  Cancel This Order
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
