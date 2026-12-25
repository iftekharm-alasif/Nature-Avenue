
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Package,
  ShoppingBag,
  Pencil,
  Loader2,
  RefreshCw,
  Save,
  X,
  ArrowRight,
  Building2,
  Hash,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface StoreData {
  _id: string;
  storeName: string;
  managerId: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface StoreFormData {
  storeName: string;
  description: string;
  address: string;
  phone: string;
  email: string;
}

const initialFormData: StoreFormData = {
  storeName: "",
  description: "",
  address: "",
  phone: "",
  email: "",
};

export default function ManagerStorePage() {
  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] =
    useState<StoreFormData>(initialFormData);

  const fetchStore = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const response = await fetch(`${API_URL}/manager/store`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load store information.");
      }

      setStore(data.store);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong.";

      setFetchError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStore();
  }, [fetchStore]);

  const openEditDialog = () => {
    if (!store) return;

    setFormData({
      storeName: store.storeName || "",
      description: store.description || "",
      address: store.address || "",
      phone: store.phone || "",
      email: store.email || "",
    });

    setEditOpen(true);
  };

  const handleUpdateStore = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (!formData.storeName.trim()) {
      toast.error("Store name is required.");
      return;
    }

    try {
      setSaving(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const response = await fetch(`${API_URL}/manager/store`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          storeName: formData.storeName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update store.");
      }

      setStore(data.store);
      setEditOpen(false);
      toast.success("Store updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update store.",
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1B4332]" />
          <p className="mt-4 text-sm text-[#747C70]">
            Loading your store information...
          </p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E8E5DC] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#1B4332]">
            Unable to Load Store
          </h2>

          <p className="mt-2 text-sm text-[#747C70]">
            {fetchError}
          </p>

          <button
            onClick={fetchStore}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E8E5DC] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF0E5]">
            <Store className="h-8 w-8 text-[#1B4332]" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#1B4332]">
            No Store Assigned
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#747C70]">
            You don't have any store assigned to your account yet.
            Please contact the administrator.
          </p>

          <button
            onClick={fetchStore}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#E8E5DC] px-5 py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#FAF8F2]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>
    );
  }

  const isActive =
    store.status?.toLowerCase() === "active";

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#8A9878]">
            <Store size={16} />
            <span>Manager Dashboard</span>
            <span>/</span>
            <span className="text-[#1B4332]">My Store</span>
          </div>

          <h1 className="text-2xl font-bold text-[#1B4332] sm:text-3xl">
            My Store
          </h1>

          <p className="mt-2 text-sm text-[#747C70]">
            View and manage your assigned store information.
          </p>
        </div>

        <button
          onClick={openEditDialog}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#143326]"
        >
          <Pencil size={16} />
          Edit Store
        </button>
      </div>

      {/* Store Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1B4332] p-6 text-white shadow-sm sm:p-8">
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/10" />
        <div className="absolute -right-4 -top-8 h-40 w-40 rounded-full border border-white/10" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <Store size={28} />
            </div>

            <p className="text-sm font-medium text-white/70">
              YOUR ASSIGNED STORE
            </p>

            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              {store.storeName}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              {store.description || "No store description available."}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isActive ? "bg-[#A3D977]" : "bg-[#C5A46D]"
              }`}
            />
            {store.status || "Status unavailable"}
          </div>
        </div>
      </div>

      {/* Information Cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#1B4332]">
            Store Information
          </h2>
          <p className="mt-1 text-sm text-[#747C70]">
            Your store contact and location details.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <InfoCard
            icon={<MapPin size={20} />}
            title="Store Address"
            value={store.address || "Not provided"}
          />

          <InfoCard
            icon={<Phone size={20} />}
            title="Phone Number"
            value={store.phone || "Not provided"}
          />

          <InfoCard
            icon={<Mail size={20} />}
            title="Email Address"
            value={store.email || "Not provided"}
          />

          <InfoCard
            icon={<CalendarDays size={20} />}
            title="Created At"
            value={formatDate(store.createdAt)}
          />

          <InfoCard
            icon={<RefreshCw size={20} />}
            title="Last Updated"
            value={formatDate(store.updatedAt)}
          />

          <InfoCard
            icon={<Hash size={20} />}
            title="Store ID"
            value={store._id}
            small
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#1B4332]">
            Store Management
          </h2>
          <p className="mt-1 text-sm text-[#747C70]">
            Manage your store products and incoming orders.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <QuickAction
            icon={<Package size={23} />}
            title="Manage Products"
            description="View, edit and manage your store products."
            href="/dashboard/manager/products"
          />

          <QuickAction
            icon={<ShoppingBag size={23} />}
            title="Manage Orders"
            description="View incoming orders and update order status."
            href="/dashboard/manager/orders"
          />
        </div>
      </div>

      {/* Edit Store Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#E8E5DC] bg-white sm:max-w-xl">
          <DialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0E5]">
              <Building2 className="h-6 w-6 text-[#1B4332]" />
            </div>

            <DialogTitle className="text-xl font-bold text-[#1B4332]">
              Edit Store Information
            </DialogTitle>

            <DialogDescription className="text-[#747C70]">
              Update the information of your assigned store.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleUpdateStore}
            className="mt-3 space-y-4"
          >
            <FormField
              label="Store Name"
              value={formData.storeName}
              required
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  storeName: value,
                }))
              }
            />

            <div className="space-y-2">
              <label className="text-sm font-semibold text-[#26352B]">
                Description
              </label>

              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={3}
                placeholder="Describe your store..."
                className="w-full resize-none rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm text-[#26352B] outline-none transition placeholder:text-[#A3A99B] focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
              />
            </div>

            <FormField
              label="Address"
              value={formData.address}
              placeholder="Enter store address"
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  address: value,
                }))
              }
            />

            <FormField
              label="Phone Number"
              value={formData.phone}
              placeholder="Enter phone number"
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  phone: value,
                }))
              }
            />

            <FormField
              label="Email Address"
              value={formData.email}
              type="email"
              placeholder="Enter store email"
              onChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  email: value,
                }))
              }
            />

            <div className="flex flex-col-reverse gap-3 border-t border-[#E8E5DC] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] px-5 py-3 text-sm font-semibold text-[#26352B] transition hover:bg-[#FAF8F2] disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* Information Card */
function InfoCard({
  icon,
  title,
  value,
  small = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm transition hover:border-[#A3B18A]">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0E5] text-[#1B4332]">
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-[#747C70]">{title}</p>

          <p
            className={`mt-2 break-words font-bold text-[#1B4332] ${
              small ? "text-xs" : "text-sm"
            }`}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

/* Quick Action Card */
function QuickAction({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#A3B18A] hover:shadow-md"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF0E5] text-[#1B4332] transition group-hover:bg-[#1B4332] group-hover:text-white">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-[#1B4332]">{title}</h3>
          <p className="mt-1 text-sm leading-5 text-[#747C70]">
            {description}
          </p>
        </div>
      </div>

      <ArrowRight
        size={19}
        className="shrink-0 text-[#8A9878] transition group-hover:translate-x-1 group-hover:text-[#1B4332]"
      />
    </Link>
  );
}

/* Reusable Form Field */
function FormField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-[#26352B]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm text-[#26352B] outline-none transition placeholder:text-[#A3A99B] focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
      />
    </div>
  );
}
