
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  Package,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ShoppingBag,
  Clock,
  Truck,
  DollarSign,
  LayoutDashboard,
  Loader2,
  ArrowUpRight,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ManagerStats {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
}

const cards = [
  { key: "totalProducts", label: "Total Products", icon: Package },
  { key: "availableProducts", label: "Available Products", icon: CheckCircle },
  { key: "lowStockProducts", label: "Low Stock Products", icon: AlertTriangle },
  { key: "outOfStockProducts", label: "Out of Stock", icon: XCircle },
  { key: "totalOrders", label: "Total Orders", icon: ShoppingBag },
  { key: "pendingOrders", label: "Pending Orders", icon: Clock },
  { key: "completedOrders", label: "Completed Orders", icon: Truck },
  { key: "totalSales", label: "Total Sales", icon: DollarSign },
] as const;

export default function ManagerDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [stats, setStats] = useState<ManagerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      window.location.href = "/login";
      return;
    }

    const user = session.user as typeof session.user & { role?: string };

    if (user.role !== "store_manager") {
      window.location.href = "/dashboard";
      return;
    }

    const fetchStats = async () => {
      try {
        const tokenResult = await authClient.token();

        if (tokenResult.error || !tokenResult.data?.token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(`${API_URL}/manager/dashboard`, {
          headers: {
            Authorization: `Bearer ${tokenResult.data.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load dashboard.");
        }

        // Current backend test route returns only a welcome message.
        // Statistics will be connected when the manager API is implemented.
        setStats(result.statistics || {
          totalProducts: 0,
          availableProducts: 0,
          lowStockProducts: 0,
          outOfStockProducts: 0,
          totalOrders: 0,
          pendingOrders: 0,
          completedOrders: 0,
          totalSales: 0,
        });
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

  if (!stats) return null;

  return (
    <main className="min-h-screen bg-[#FAF8F2] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#66805A]">
            <LayoutDashboard size={17} />
            STORE MANAGER PANEL
          </div>

          <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
            Manager Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your store products and monitor incoming orders.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ key, label, icon: Icon }) => (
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
                {key === "totalSales"
                  ? `৳${Number(stats[key]).toLocaleString("en-BD")}`
                  : Number(stats[key]).toLocaleString("en-BD")}
              </h2>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
