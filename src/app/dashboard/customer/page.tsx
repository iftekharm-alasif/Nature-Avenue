
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  LayoutDashboard,
  Loader2,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Order {
  _id: string;
  orderNumber?: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface CustomerStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  recentOrders: Order[];
}

const initialStats: CustomerStats = {
  totalOrders: 0,
  pendingOrders: 0,
  completedOrders: 0,
  cancelledOrders: 0,
  recentOrders: [],
};

const cards = [
  { key: "totalOrders", label: "Total Orders", icon: ShoppingBag },
  { key: "pendingOrders", label: "Pending Orders", icon: Clock },
  { key: "completedOrders", label: "Completed Orders", icon: CheckCircle },
  { key: "cancelledOrders", label: "Cancelled Orders", icon: XCircle },
] as const;

export default function CustomerDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<CustomerStats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      window.location.href = "/login";
      return;
    }

    const user = session.user as typeof session.user & { role?: string };

    if (user.role !== "customer") {
      window.location.href = "/dashboard";
      return;
    }

    const fetchStats = async () => {
      try {
        const tokenResult = await authClient.token();

        if (tokenResult.error || !tokenResult.data?.token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(`${API_URL}/customer/dashboard`, {
          headers: {
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load dashboard.");
        }

        setStats(result.statistics || initialStats);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [session, isPending]);

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl p-8 text-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F2] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#66805A]">
            <LayoutDashboard size={17} />
            CUSTOMER PANEL
          </div>

          <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
            My Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome back, {session?.user.name || "Customer"}!
            Track your grocery orders here.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ key, label, icon: Icon }) => (
            <div
              key={key}
              className="rounded-2xl border border-[#E8E5DC] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="rounded-xl bg-[#EAF0E5] p-3 w-fit">
                <Icon className="h-5 w-5 text-[#1B4332]" />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {label}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#1B4332]">
                {stats[key].toLocaleString("en-BD")}
              </h2>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-[#E8E5DC] bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#1B4332]">
                Recent Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Keep track of your latest purchases.
              </p>
            </div>

            <Link
              href="/my-orders"
              className="flex items-center gap-2 text-sm font-semibold text-[#1B4332] hover:text-[#66805A]"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="py-12 text-center">
              <Package className="mx-auto h-12 w-12 text-[#A3B18A]" />
              <h3 className="mt-4 font-semibold text-[#1B4332]">
                No orders yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Your recent grocery orders will appear here.
              </p>
              <Link
                href="/shop"
                className="mt-5 inline-flex rounded-full bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315C45]"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[#E8E5DC] text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-[#E8E5DC]">
                      <td className="px-4 py-4 font-semibold text-[#1B4332]">
                        {order.orderNumber || order._id}
                      </td>
                      <td className="px-4 py-4 text-gray-500">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-semibold">
                        ৳{order.totalAmount?.toLocaleString("en-BD") || 0}
                      </td>
                      <td className="px-4 py-4 capitalize text-[#1B4332]">
                        {order.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
