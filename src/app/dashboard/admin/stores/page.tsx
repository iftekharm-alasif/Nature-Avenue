"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Store,
  Search,
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  Package,
  Eye,
  Trash2,
  Power,
  Loader2,
  Users,
  Building2,
  CalendarDays,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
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

interface StoreType {
  id: string;
  storeName: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  managerId?: string;
  managerName?: string;
  managerEmail?: string;
  managerImage?: string;
  productCount: number;
  isActive: boolean;
  updatedAt?: string | null;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminStoresPage() {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedStore, setSelectedStore] =
    useState<StoreType | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [statusStore, setStatusStore] =
    useState<StoreType | null>(null);
  const [deleteStore, setDeleteStore] =
    useState<StoreType | null>(null);

  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const fetchStores = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required. Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/admin/stores`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch stores.");
      }

      setStores(data.stores || []);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to load stores."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        store.storeName.toLowerCase().includes(keyword) ||
        (store.address || "").toLowerCase().includes(keyword) ||
        (store.email || "").toLowerCase().includes(keyword) ||
        (store.managerName || "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && store.isActive) ||
        (statusFilter === "inactive" && !store.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [stores, search, statusFilter]);

  const activeStores = stores.filter((store) => store.isActive).length;
  const inactiveStores = stores.length - activeStores;
  const totalProducts = stores.reduce(
    (total, store) => total + store.productCount,
    0
  );

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not available";

    return parsed.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleStatusUpdate = async () => {
    if (!statusStore) return;

    try {
      setUpdating(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required.");
        return;
      }

      const nextStatus = !statusStore.isActive;

      const response = await fetch(
        `${API_URL}/admin/stores/${statusStore.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update store.");
      }

      setStores((previous) =>
        previous.map((store) =>
          store.id === statusStore.id
            ? { ...store, isActive: nextStatus }
            : store
        )
      );

      toast.success(
        nextStatus
          ? "Store activated successfully."
          : "Store deactivated successfully."
      );

      setStatusStore(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteStore) return;

    try {
      setDeleting(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required.");
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/stores/${deleteStore.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete store.");
      }

      setStores((previous) =>
        previous.filter((store) => store.id !== deleteStore.id)
      );

      if (selectedStore?.id === deleteStore.id) {
        setDetailsOpen(false);
        setSelectedStore(null);
      }

      toast.success("Store deleted successfully.");
      setDeleteStore(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete store."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#8A9878]">
              <Building2 size={16} />
              Admin Dashboard
              <span>/</span>
              <span className="text-[#1B4332]">Stores</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#1B4332] sm:text-3xl">
              Manage Stores
            </h1>

            <p className="mt-1 text-sm text-[#718071]">
              Monitor stores, assigned managers and store activity.
            </p>
          </div>

          <Button
            onClick={() => fetchStores(true)}
            disabled={refreshing}
            className="bg-[#1B4332] text-white hover:bg-[#28563F]"
          >
            <RefreshCw
              size={16}
              className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Stores"
            value={stores.length}
            description="All registered stores"
            icon={<Store size={21} />}
          />

          <StatCard
            title="Active Stores"
            value={activeStores}
            description="Currently active stores"
            icon={<Building2 size={21} />}
          />

          <StatCard
            title="Inactive Stores"
            value={inactiveStores}
            description="Deactivated stores"
            icon={<Power size={21} />}
          />

          <StatCard
            title="Total Products"
            value={totalProducts}
            description="Products across all stores"
            icon={<Package size={21} />}
          />
        </div>

        {/* Store List */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
          <div className="border-b border-[#E8E5DC] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#1B4332]">
                  All Stores
                </h2>
                <p className="mt-1 text-sm text-[#849083]">
                  {filteredStores.length} of {stores.length} stores
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A08D]"
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search stores..."
                    className="border-[#E8E5DC] pl-9 focus-visible:ring-[#1B4332]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-md border border-[#E8E5DC] bg-white px-3 text-sm text-[#425344] outline-none focus:border-[#1B4332]"
                >
                  <option value="all">All Stores</option>
                  <option value="active">Active Stores</option>
                  <option value="inactive">Inactive Stores</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 items-center justify-center">
              <Loader2 size={30} className="animate-spin text-[#1B4332]" />
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="mb-3 rounded-full bg-[#F1F3EC] p-4 text-[#718071]">
                <Store size={28} />
              </div>
              <h3 className="font-semibold text-[#1B4332]">
                No stores found
              </h3>
              <p className="mt-1 text-sm text-[#849083]">
                No stores match your current search or filter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left">
                  <thead className="bg-[#F8F8F3] text-xs uppercase tracking-wide text-[#82907D]">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Store</th>
                      <th className="px-5 py-4 font-semibold">Manager</th>
                      <th className="px-5 py-4 font-semibold">Products</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Updated</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0EFE8]">
                    {filteredStores.map((store) => (
                      <tr
                        key={store.id}
                        className="transition-colors hover:bg-[#FCFCF9]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF3EA] text-[#1B4332]">
                              <Store size={21} />
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-[#26352B]">
                                {store.storeName}
                              </p>
                              <p className="mt-1 flex max-w-56 items-center gap-1 truncate text-xs text-[#8A9686]">
                                <MapPin size={12} />
                                {store.address || "No address"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-[#344638]">
                            {store.managerName || "Not assigned"}
                          </p>
                          <p className="mt-1 text-xs text-[#8A9686]">
                            {store.managerEmail || "No manager email"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#344638]">
                            <Package size={15} className="text-[#8A9878]" />
                            {store.productCount}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge active={store.isActive} />
                        </td>

                        <td className="px-5 py-4 text-sm text-[#718071]">
                          {formatDate(store.updatedAt)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedStore(store);
                                setDetailsOpen(true);
                              }}
                              className="border-[#E8E5DC] text-[#1B4332] hover:bg-[#F1F3EC]"
                            >
                              <Eye size={15} className="mr-1.5" />
                              View
                            </Button>

                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => setStatusStore(store)}
                              className="size-9 border-[#E8E5DC] text-[#718071] hover:bg-[#F1F3EC]"
                              aria-label={
                                store.isActive ? "Deactivate store" : "Activate store"
                              }
                            >
                              <Power size={16} />
                            </Button>

                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => setDeleteStore(store)}
                              className="size-9 border-red-100 text-red-600 hover:bg-red-50"
                              aria-label="Delete store"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 lg:hidden">
                {filteredStores.map((store) => (
                  <div
                    key={store.id}
                    className="rounded-xl border border-[#E8E5DC] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF3EA] text-[#1B4332]">
                          <Store size={21} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-[#26352B]">
                            {store.storeName}
                          </h3>
                          <p className="mt-1 truncate text-xs text-[#849083]">
                            {store.address || "No address"}
                          </p>
                        </div>
                      </div>

                      <StatusBadge active={store.isActive} />
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#F0EFE8] pt-3 text-sm">
                      <InfoLine
                        icon={<UserRound size={15} />}
                        value={store.managerName || "Not assigned"}
                      />
                      <InfoLine
                        icon={<Package size={15} />}
                        value={`${store.productCount} Products`}
                      />
                      <InfoLine
                        icon={<CalendarDays size={15} />}
                        value={`Updated ${formatDate(store.updatedAt)}`}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0EFE8] pt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedStore(store);
                          setDetailsOpen(true);
                        }}
                        className="border-[#E8E5DC] text-[#1B4332]"
                      >
                        <Eye size={14} className="mr-1.5" />
                        View Details
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setStatusStore(store)}
                        className="border-[#E8E5DC]"
                      >
                        <Power size={14} className="mr-1.5" />
                        {store.isActive ? "Deactivate" : "Activate"}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteStore(store)}
                        className="border-red-100 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} className="mr-1.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Store Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#1B4332]">
              Store Details
            </DialogTitle>
            <DialogDescription>
              Complete information about this store.
            </DialogDescription>
          </DialogHeader>

          {selectedStore && (
            <div className="space-y-5 pt-2">
              <div className="rounded-xl bg-[#F8F8F3] p-5 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#E9EFE4] text-[#1B4332]">
                  <Store size={30} />
                </div>

                <h3 className="mt-3 text-lg font-bold text-[#26352B]">
                  {selectedStore.storeName}
                </h3>

                <p className="mt-1 text-sm text-[#82907D]">
                  {selectedStore.description || "No description available."}
                </p>

                <div className="mt-3">
                  <StatusBadge active={selectedStore.isActive} />
                </div>
              </div>

              <div className="space-y-3">
                <DetailRow
                  icon={<MapPin size={17} />}
                  label="Store Address"
                  value={selectedStore.address || "Not provided"}
                />

                <DetailRow
                  icon={<Phone size={17} />}
                  label="Phone Number"
                  value={selectedStore.phone || "Not provided"}
                />

                <DetailRow
                  icon={<Mail size={17} />}
                  label="Store Email"
                  value={selectedStore.email || "Not provided"}
                />

                <DetailRow
                  icon={<UserRound size={17} />}
                  label="Assigned Manager"
                  value={selectedStore.managerName || "Not assigned"}
                />

                <DetailRow
                  icon={<Mail size={17} />}
                  label="Manager Email"
                  value={selectedStore.managerEmail || "Not available"}
                />

                <DetailRow
                  icon={<Package size={17} />}
                  label="Total Products"
                  value={String(selectedStore.productCount)}
                />

                <DetailRow
                  icon={<CalendarDays size={17} />}
                  label="Last Updated"
                  value={formatDate(selectedStore.updatedAt)}
                />

                <DetailRow
                  icon={<Building2 size={17} />}
                  label="Store ID"
                  value={selectedStore.id}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Status Confirmation */}
      <AlertDialog
        open={!!statusStore}
        onOpenChange={(open) => !open && setStatusStore(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#1B4332]">
              {statusStore?.isActive ? "Deactivate Store?" : "Activate Store?"}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {statusStore?.isActive
                ? `Are you sure you want to deactivate ${statusStore?.storeName}?`
                : `Are you sure you want to activate ${statusStore?.storeName}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={updating}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleStatusUpdate}
              disabled={updating}
              className="bg-[#1B4332] text-white hover:bg-[#28563F]"
            >
              {updating ? (
                <>
                  <Loader2 size={15} className="mr-2 animate-spin" />
                  Updating...
                </>
              ) : statusStore?.isActive ? (
                "Deactivate"
              ) : (
                "Activate"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteStore}
        onOpenChange={(open) => !open && setDeleteStore(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#1B4332]">
              Delete Store?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#26352B]">
                {deleteStore?.storeName}
              </span>
              ? This action cannot be undone. Related products, orders and
              manager accounts will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting ? (
                <>
                  <Loader2 size={15} className="mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 size={15} className="mr-2" />
                  Delete Store
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* Reusable Components */

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#849083]">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#1B4332]">{value}</p>
        </div>

        <div className="rounded-xl bg-[#EFF3EA] p-3 text-[#1B4332]">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-[#9AA394]">{description}</p>
    </div>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <Badge
      variant="outline"
      className={
        active
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700"
      }
    >
      <span
        className={`mr-1.5 size-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </Badge>
  );
}

function InfoLine({
  icon,
  value,
}: {
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[#718071]">
      {icon}
      <span className="truncate">{value}</span>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-[#EFF3EA] p-2 text-[#1B4332]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-[#91A08D]">{label}</p>
        <p className="break-all text-sm font-medium text-[#344638]">
          {value}
        </p>
      </div>
    </div>
  );
}