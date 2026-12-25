
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Store,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Pencil,
  Loader2,
  RefreshCw,
  Save,
  X,
  Plus,
  Building2,
  Hash,
  AlertCircle,
  Crown,
  Trash2,
  Package,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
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
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface SubscriptionData {
  plan: "free" | "premium";
  storeLimit: number | null;
  storeCount: number;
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
  const [stores, setStores] = useState<StoreData[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionData>({
    plan: "free",
    storeLimit: 3,
    storeCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedStore, setSelectedStore] =
    useState<StoreData | null>(null);

  const [formData, setFormData] =
    useState<StoreFormData>(initialFormData);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  const isPremium = subscription.plan === "premium";
  const storeLimit = subscription.storeLimit ?? 3;
  const storeCount = stores.length;
  const hasReachedLimit = !isPremium && storeCount >= storeLimit;

  // GET AUTH TOKEN
  const getToken = async () => {
    const tokenResponse = await authClient.token();
    const token = tokenResponse.data?.token;

    if (!token) {
      throw new Error("Authentication required. Please login again.");
    }

    return token;
  };

  // FETCH ALL MANAGER STORES
  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/manager/stores`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load stores.");
      }

      setStores(Array.isArray(data.stores) ? data.stores : []);

      if (data.subscription) {
        setSubscription(data.subscription);
      }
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
    fetchStores();
  }, [fetchStores]);

  // OPEN CREATE DIALOG
  const openCreateDialog = () => {
    if (hasReachedLimit) {
      toast.error("Free plan allows only 3 stores.", {
        description: "Upgrade to Premium to create unlimited stores.",
      });
      return;
    }

    setSelectedStore(null);
    setFormData(initialFormData);
    setDialogOpen(true);
  };

  // OPEN EDIT DIALOG
  const openEditDialog = (store: StoreData) => {
    setSelectedStore(store);

    setFormData({
      storeName: store.storeName || "",
      description: store.description || "",
      address: store.address || "",
      phone: store.phone || "",
      email: store.email || "",
    });

    setDialogOpen(true);
  };

  // CREATE OR UPDATE STORE
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (!formData.storeName.trim()) {
      toast.error("Store name is required.");
      return;
    }

    if (!formData.address.trim()) {
      toast.error("Store address is required.");
      return;
    }

    if (!formData.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      const isEditing = Boolean(selectedStore);

      const url = isEditing
        ? `${API_URL}/manager/stores/${selectedStore!._id}`
        : `${API_URL}/manager/stores`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          storeName: formData.storeName.trim(),
          description: formData.description.trim(),
          address: formData.address.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (data.code === "PREMIUM_REQUIRED") {
          toast.error("Premium subscription required.", {
            description: "Upgrade your plan to create more stores.",
          });
        } else {
          throw new Error(data.message || "Failed to save store.");
        }

        return;
      }

      toast.success(
        isEditing
          ? "Store updated successfully!"
          : "New store created successfully!",
      );

      setDialogOpen(false);
      setFormData(initialFormData);
      setSelectedStore(null);

      await fetchStores();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save store.",
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE STORE
  const handleDeleteStore = async () => {
    if (!selectedStore) return;

    try {
      setDeleting(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/manager/stores/${selectedStore._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete store.");
      }

      toast.success("Store deleted successfully.");

      setDeleteOpen(false);
      setSelectedStore(null);

      await fetchStores();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete store.",
      );
    } finally {
      setDeleting(false);
    }
  };

  // STRIPE CHECKOUT
  const handleUpgrade = async () => {
    try {
      setUpgrading(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/manager/subscription/checkout`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.url) {
        throw new Error(
          data.message || "Unable to start Premium checkout.",
        );
      }

      window.location.href = data.url;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start checkout.",
      );

      setUpgrading(false);
    }
  };

  // FORMAT DATE
  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1B4332]" />
          <p className="mt-4 text-sm text-[#747C70]">
            Loading your stores...
          </p>
        </div>
      </div>
    );
  }

  // ERROR STATE
  if (fetchError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E8E5DC] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#1B4332]">
            Unable to Load Stores
          </h2>

          <p className="mt-2 text-sm text-[#747C70]">
            {fetchError}
          </p>

          <button
            onClick={fetchStores}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#8A9878]">
            <Store size={16} />
            <span>Manager Dashboard</span>
            <span>/</span>
            <span className="text-[#1B4332]">My Stores</span>
          </div>

          <h1 className="text-2xl font-bold text-[#1B4332] sm:text-3xl">
            My Stores
          </h1>

          <p className="mt-2 text-sm text-[#747C70]">
            Create and manage all your grocery stores from one place.
          </p>
        </div>

        <button
          onClick={openCreateDialog}
          disabled={hasReachedLimit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Create New Store
        </button>
      </div>

      {/* SUBSCRIPTION CARD */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-7">

          <div className="flex items-start gap-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
              isPremium
                ? "bg-[#FFF4D9] text-[#B8862B]"
                : "bg-[#EAF0E5] text-[#1B4332]"
            }`}>
              {isPremium ? (
                <Crown size={28} />
              ) : (
                <Store size={28} />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#1B4332]">
                  {isPremium ? "Premium Plan" : "Free Plan"}
                </h2>

                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isPremium
                    ? "bg-[#FFF4D9] text-[#9A6B18]"
                    : "bg-[#EAF0E5] text-[#1B4332]"
                }`}>
                  {isPremium ? "PREMIUM ACTIVE" : "FREE PLAN"}
                </span>
              </div>

              <p className="mt-2 text-sm text-[#747C70]">
                {isPremium
                  ? "You can create and manage unlimited stores."
                  : "Your free plan includes up to 3 stores."}
              </p>

              <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#1B4332]">
                <Building2 size={16} />
                {isPremium
                  ? `${storeCount} stores created · Unlimited`
                  : `${storeCount} of ${storeLimit} stores used`}
              </div>
            </div>
          </div>

          {!isPremium && (
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#143326] disabled:opacity-60"
            >
              {upgrading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Crown size={17} />
              )}

              {upgrading ? "Redirecting..." : "Upgrade to Premium"}

              {!upgrading && <ArrowUpRight size={16} />}
            </button>
          )}
        </div>

        {!isPremium && (
          <div className="border-t border-[#E8E5DC] px-5 py-4 sm:px-7">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#747C70]">
              <span>Store Usage</span>
              <span>{storeCount}/{storeLimit}</span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[#EAEDE5]">
              <div
                className="h-full rounded-full bg-[#1B4332] transition-all duration-500"
                style={{
                  width: `${Math.min(
                    (storeCount / storeLimit) * 100,
                    100,
                  )}%`,
                }}
              />
            </div>

            {hasReachedLimit && (
              <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-amber-700">
                <Sparkles size={15} />
                You have reached your free store limit. Upgrade to Premium for unlimited stores.
              </p>
            )}
          </div>
        )}
      </div>

      {/* STORE STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#747C70]">Total Stores</p>
              <h3 className="mt-2 text-3xl font-bold text-[#1B4332]">
                {storeCount}
              </h3>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0E5] text-[#1B4332]">
              <Store size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#747C70]">Subscription</p>
              <h3 className="mt-2 text-xl font-bold capitalize text-[#1B4332]">
                {subscription.plan}
              </h3>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4D9] text-[#B8862B]">
              {isPremium ? <Crown size={24} /> : <Hash size={24} />}
            </div>
          </div>
        </div>
      </div>

      {/* STORE LIST HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#1B4332]">
            Your Stores
          </h2>

          <p className="mt-1 text-sm text-[#747C70]">
            Manage the details of your registered stores.
          </p>
        </div>

        <button
          onClick={fetchStores}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#1B4332] transition hover:bg-[#FAF8F2]"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* EMPTY STATE */}
      {stores.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8DDCF] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF0E5] text-[#1B4332]">
            <Store size={30} />
          </div>

          <h3 className="mt-5 text-xl font-bold text-[#1B4332]">
            No Stores Yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#747C70]">
            You haven't created any stores yet. Create your first grocery store to start managing products and orders.
          </p>

          <button
            onClick={openCreateDialog}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326]"
          >
            <Plus size={17} />
            Create Your First Store
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {stores.map((store, index) => {
            const isActive =
              store.isActive !== false &&
              store.status?.toLowerCase() !== "inactive";

            return (
              <div
                key={store._id}
                className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* CARD BANNER */}
                <div className="relative overflow-hidden bg-[#1B4332] p-5 text-white">
                  <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border border-white/10" />

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                      <Store size={25} />
                    </div>

                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                      isActive
                        ? "bg-[#A3D977]/20 text-[#D7F3BF]"
                        : "bg-white/15 text-white/80"
                    }`}>
                      {isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="relative mt-5 text-xs font-medium text-white/60">
                    STORE {String(index + 1).padStart(2, "0")}
                  </p>

                  <h3 className="relative mt-1 truncate text-xl font-bold">
                    {store.storeName}
                  </h3>

                  <p className="relative mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-white/70">
                    {store.description || "No description available."}
                  </p>
                </div>

                {/* CARD DETAILS */}
                <div className="space-y-4 p-5">
                  <StoreDetail
                    icon={<MapPin size={16} />}
                    value={store.address || "Address not provided"}
                  />

                  <StoreDetail
                    icon={<Phone size={16} />}
                    value={store.phone || "Phone not provided"}
                  />

                  <StoreDetail
                    icon={<Mail size={16} />}
                    value={store.email || "Email not provided"}
                  />

                  <StoreDetail
                    icon={<CalendarDays size={16} />}
                    value={`Created ${formatDate(store.createdAt)}`}
                  />

                  <div className="flex items-center gap-2 border-t border-[#E8E5DC] pt-4">
                    <Hash size={15} className="shrink-0 text-[#8A9878]" />
                    <span className="truncate text-xs text-[#8A9878]">
                      {store._id}
                    </span>
                  </div>

                  {/* CARD ACTIONS */}
                  <div className="grid grid-cols-2 gap-3 border-t border-[#E8E5DC] pt-4">
                    <button
                      onClick={() => openEditDialog(store)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] px-3 py-2.5 text-sm font-semibold text-[#1B4332] transition hover:bg-[#EAF0E5]"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => {
                        setSelectedStore(store);
                        setDeleteOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-100 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT DIALOG */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#E8E5DC] bg-white sm:max-w-xl">
          <DialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0E5]">
              {selectedStore ? (
                <Pencil className="h-6 w-6 text-[#1B4332]" />
              ) : (
                <Plus className="h-6 w-6 text-[#1B4332]" />
              )}
            </div>

            <DialogTitle className="text-xl font-bold text-[#1B4332]">
              {selectedStore ? "Edit Store" : "Create New Store"}
            </DialogTitle>

            <DialogDescription className="text-[#747C70]">
              {selectedStore
                ? "Update your store information."
                : "Enter the details to create a new grocery store."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-3 space-y-4">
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
              required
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
              required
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
                onClick={() => setDialogOpen(false)}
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

                {saving
                  ? "Saving..."
                  : selectedStore
                    ? "Save Changes"
                    : "Create Store"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>

            <AlertDialogTitle className="text-lg font-bold text-[#1B4332]">
              Delete Store?
            </AlertDialogTitle>

            <AlertDialogDescription className="leading-6">
              Are you sure you want to delete{" "}
              <span className="font-bold text-[#1B4332]">
                {selectedStore?.storeName}
              </span>
              ? This action cannot be undone. Stores containing products
              cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                handleDeleteStore();
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? (
                <Loader2 size={16} className="mr-2 animate-spin" />
              ) : (
                <Trash2 size={16} className="mr-2" />
              )}
              {deleting ? "Deleting..." : "Delete Store"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// STORE DETAIL
function StoreDetail({
  icon,
  value,
}: {
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="shrink-0 text-[#8A9878]">{icon}</span>
      <span className="truncate text-sm text-[#526052]">{value}</span>
    </div>
  );
}

// FORM FIELD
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
