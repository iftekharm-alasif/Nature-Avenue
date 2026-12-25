
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Users,
  UserCog,
  Store,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  DollarSign,
  Loader2,
  LayoutDashboard,
  ArrowUpRight,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Statistics {
  totalCustomers: number;
  totalManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
}

const cards = [
  { key: "totalCustomers", label: "Total Customers", icon: Users },
  { key: "totalManagers", label: "Store Managers", icon: UserCog },
  { key: "totalStores", label: "Total Stores", icon: Store },
  { key: "totalProducts", label: "Total Products", icon: Package },
  { key: "totalOrders", label: "Total Orders", icon: ShoppingBag },
  { key: "pendingOrders", label: "Pending Orders", icon: Clock },
  { key: "deliveredOrders", label: "Delivered Orders", icon: CheckCircle },
  { key: "totalRevenue", label: "Total Revenue", icon: DollarSign },
] as const;

export default function AdminDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      window.location.href = "/login";
      return;
    }

    const user = session.user as typeof session.user & { role?: string };

    if (user.role !== "admin") {
      window.location.href = "/dashboard";
      return;
    }

    const fetchStatistics = async () => {
      try {
        const tokenResult = await authClient.token();

        if (tokenResult.error || !tokenResult.data?.token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(`${API_URL}/admin/dashboard`, {
          headers: {
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load dashboard.");
        }

        setStatistics(result.statistics);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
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

  if (!statistics) return null;

  return (
    <main className="min-h-screen bg-[#FAF8F2] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#66805A]">
            <LayoutDashboard size={17} />
            ADMIN PANEL
          </div>

          <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome back! Here is what's happening with Nature Avenue.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ key, label, icon: Icon }) => {
            const value = statistics[key];

            return (
              <div
                key={key}
                className="group rounded-2xl border border-[#E8E5DC] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-[#EAF0E5] p-3">
                    <Icon className="h-5 w-5 text-[#1B4332]" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-gray-300 transition group-hover:text-[#1B4332]" />
                </div>

                <p className="mt-5 text-sm font-medium text-gray-500">
                  {label}
                </p>

                <h2 className="mt-2 text-3xl font-bold text-[#1B4332]">
                  {key === "totalRevenue"
                    ? `৳${Number(value).toLocaleString("en-BD")}`
                    : Number(value).toLocaleString("en-BD")}
                </h2>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
