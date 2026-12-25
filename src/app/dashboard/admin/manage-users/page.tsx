"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Trash2,
  ShieldCheck,
  RefreshCw,
  Mail,
  Phone,
  CalendarDays,
  Crown,
  Loader2,
  MoreHorizontal,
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

interface User {
  id: string;
  _id?: string;
  name?: string;
  email: string;
  image?: string;
  role: "admin" | "store_manager" | "customer";
  phone?: string;
  createdAt?: string;
  isActive?: boolean;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ManageUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [statusUser, setStatusUser] = useState<User | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const fetchUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required. Please login again.");
        return;
      }

      const response = await fetch(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error("Invalid API response. Check your backend route.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users.");
      }

      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to load users."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue) ||
        (user.phone || "").toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const isActive = user.isActive !== false;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const customerCount = users.filter(
    (user) => user.role === "customer"
  ).length;

  const managerCount = users.filter(
    (user) => user.role === "store_manager"
  ).length;

  const activeManagerCount = users.filter(
    (user) => user.role === "store_manager" && user.isActive !== false
  ).length;

  const handleStatusUpdate = async () => {
    if (!statusUser) return;

    try {
      setUpdatingStatus(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required.");
        return;
      }

      const nextStatus = statusUser.isActive === false;

      const response = await fetch(
        `${API_URL}/admin/users/${statusUser.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user status.");
      }

      setUsers((previous) =>
        previous.map((user) =>
          user.id === statusUser.id
            ? { ...user, isActive: nextStatus }
            : user
        )
      );

      toast.success(
        nextStatus
          ? "Store manager activated successfully."
          : "Store manager deactivated successfully."
      );

      setStatusUser(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUser) return;

    try {
      setDeleting(true);

      const token = await getToken();

      if (!token) {
        toast.error("Authentication required.");
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/users/${deleteUser.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete user.");
      }

      setUsers((previous) =>
        previous.filter((user) => user.id !== deleteUser.id)
      );

      toast.success("User deleted successfully.");
      setDeleteUser(null);

      if (selectedUser?.id === deleteUser.id) {
        setViewOpen(false);
        setSelectedUser(null);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete user."
      );
    } finally {
      setDeleting(false);
    }
  };

  const getRoleLabel = (role: User["role"]) => {
    if (role === "admin") return "Admin";
    if (role === "store_manager") return "Store Manager";
    return "Customer";
  };

  const getRoleBadge = (role: User["role"]) => {
    if (role === "admin") {
      return "border-purple-200 bg-purple-50 text-purple-700";
    }

    if (role === "store_manager") {
      return "border-blue-200 bg-blue-50 text-blue-700";
    }

    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#8A9878]">
              <Users size={16} />
              Admin Dashboard
              <span>/</span>
              <span className="text-[#1B4332]">Manage Users</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#1B4332] sm:text-3xl">
              Manage Users
            </h1>

            <p className="mt-1 text-sm text-[#718071]">
              View, manage and control all registered users.
            </p>
          </div>

          <Button
            onClick={() => fetchUsers(true)}
            disabled={refreshing}
            className="bg-[#1B4332] text-white hover:bg-[#28563F]"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "mr-2 animate-spin" : "mr-2"}
            />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={users.length}
            icon={<Users size={21} />}
            description="All registered accounts"
          />
          <StatCard
            title="Customers"
            value={customerCount}
            icon={<UserCheck size={21} />}
            description="Registered customers"
          />
          <StatCard
            title="Store Managers"
            value={managerCount}
            icon={<ShieldCheck size={21} />}
            description="Total store managers"
          />
          <StatCard
            title="Active Managers"
            value={activeManagerCount}
            icon={<UserCheck size={21} />}
            description="Currently active managers"
          />
        </div>

        {/* Users Table */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
          <div className="border-b border-[#E8E5DC] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#1B4332]">
                  All Users
                </h2>
                <p className="mt-1 text-sm text-[#849083]">
                  Showing {filteredUsers.length} of {users.length} users
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="relative sm:col-span-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A08D]"
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users..."
                    className="border-[#E8E5DC] pl-9 focus-visible:ring-[#1B4332]"
                  />
                </div>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="h-10 rounded-md border border-[#E8E5DC] bg-white px-3 text-sm text-[#425344] outline-none focus:border-[#1B4332]"
                >
                  <option value="all">All Roles</option>
                  <option value="customer">Customers</option>
                  <option value="store_manager">Store Managers</option>
                  <option value="admin">Admins</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-md border border-[#E8E5DC] bg-white px-3 text-sm text-[#425344] outline-none focus:border-[#1B4332]"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-[#1B4332]" size={30} />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="mb-3 rounded-full bg-[#F1F3EC] p-4 text-[#718071]">
                <Users size={28} />
              </div>
              <h3 className="font-semibold text-[#1B4332]">
                No users found
              </h3>
              <p className="mt-1 text-sm text-[#849083]">
                Try changing your search or filter options.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left">
                  <thead className="bg-[#F8F8F3] text-xs uppercase tracking-wide text-[#82907D]">
                    <tr>
                      <th className="px-6 py-4 font-semibold">User</th>
                      <th className="px-5 py-4 font-semibold">Role</th>
                      <th className="px-5 py-4 font-semibold">Subscription</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Joined</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0EFE8]">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-[#FCFCF9]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar user={user} />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#26352B]">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="max-w-52 truncate text-xs text-[#8A9686]">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <Badge
                            variant="outline"
                            className={getRoleBadge(user.role)}
                          >
                            {getRoleLabel(user.role)}
                          </Badge>
                        </td>

                        <td className="px-5 py-4">
                          <Badge
                            variant="outline"
                            className="border-[#E8E5DC] bg-[#FAF8F2] text-[#7A8575]"
                          >
                            <Crown size={12} className="mr-1" />
                            No Subscription
                          </Badge>
                        </td>

                        <td className="px-5 py-4">
                          {user.role === "store_manager" ? (
                            <Badge
                              variant="outline"
                              className={
                                user.isActive === false
                                  ? "border-red-200 bg-red-50 text-red-700"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
                              }
                            >
                              {user.isActive === false ? "Inactive" : "Active"}
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-emerald-200 bg-emerald-50 text-emerald-700"
                            >
                              Active
                            </Badge>
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#718071]">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUser(user);
                                setViewOpen(true);
                              }}
                              className="border-[#E8E5DC] text-[#1B4332] hover:bg-[#F1F3EC]"
                            >
                              <Eye size={15} className="mr-1.5" />
                              View
                            </Button>

                            {user.role === "store_manager" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setStatusUser(user)}
                                className={
                                  user.isActive === false
                                    ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                    : "border-amber-200 text-amber-700 hover:bg-amber-50"
                                }
                              >
                                {user.isActive === false
                                  ? "Activate"
                                  : "Deactivate"}
                              </Button>
                            )}

                            {user.role !== "admin" && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => setDeleteUser(user)}
                                className="size-9 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700"
                                aria-label="Delete user"
                              >
                                <Trash2 size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 lg:hidden">
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className="rounded-xl border border-[#E8E5DC] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#26352B]">
                            {user.name || "Unnamed User"}
                          </p>
                          <p className="truncate text-xs text-[#8A9686]">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <Badge
                        variant="outline"
                        className={getRoleBadge(user.role)}
                      >
                        {getRoleLabel(user.role)}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge
                        variant="outline"
                        className="border-[#E8E5DC] bg-[#FAF8F2] text-[#7A8575]"
                      >
                        <Crown size={12} className="mr-1" />
                        No Subscription
                      </Badge>

                      <Badge
                        variant="outline"
                        className={
                          user.role === "store_manager" &&
                          user.isActive === false
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }
                      >
                        {user.role === "store_manager" &&
                        user.isActive === false
                          ? "Inactive"
                          : "Active"}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0EFE8] pt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedUser(user);
                          setViewOpen(true);
                        }}
                        className="border-[#E8E5DC] text-[#1B4332]"
                      >
                        <Eye size={14} className="mr-1.5" />
                        View Details
                      </Button>

                      {user.role === "store_manager" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setStatusUser(user)}
                          className="border-[#E8E5DC]"
                        >
                          {user.isActive === false ? "Activate" : "Deactivate"}
                        </Button>
                      )}

                      {user.role !== "admin" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteUser(user)}
                          className="border-red-100 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={14} className="mr-1.5" />
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* View Details Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#1B4332]">
              User Details
            </DialogTitle>
            <DialogDescription>
              Detailed information about this account.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-5 pt-2">
              <div className="flex flex-col items-center rounded-xl bg-[#F8F8F3] p-5">
                <UserAvatar user={selectedUser} large />
                <h3 className="mt-3 text-lg font-bold text-[#26352B]">
                  {selectedUser.name || "Unnamed User"}
                </h3>
                <p className="text-sm text-[#82907D]">
                  {selectedUser.email}
                </p>
                <Badge
                  variant="outline"
                  className={`mt-3 ${getRoleBadge(selectedUser.role)}`}
                >
                  {getRoleLabel(selectedUser.role)}
                </Badge>
              </div>

              <div className="space-y-3">
                <DetailRow
                  icon={<Mail size={17} />}
                  label="Email Address"
                  value={selectedUser.email}
                />
                <DetailRow
                  icon={<Phone size={17} />}
                  label="Phone Number"
                  value={selectedUser.phone || "Not provided"}
                />
                <DetailRow
                  icon={<CalendarDays size={17} />}
                  label="Joined Date"
                  value={formatDate(selectedUser.createdAt)}
                />
                <DetailRow
                  icon={<Crown size={17} />}
                  label="Subscription"
                  value="No Subscription"
                />
                <DetailRow
                  icon={<ShieldCheck size={17} />}
                  label="Account Status"
                  value={
                    selectedUser.role === "store_manager"
                      ? selectedUser.isActive === false
                        ? "Inactive"
                        : "Active"
                      : "Active"
                  }
                />
                <DetailRow
                  icon={<MoreHorizontal size={17} />}
                  label="User ID"
                  value={selectedUser.id}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteUser}
        onOpenChange={(open) => !open && setDeleteUser(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#1B4332]">
              Delete this user?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#26352B]">
                {deleteUser?.name || deleteUser?.email}
              </span>
              ? This action cannot be undone. Related orders and other records
              will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteUser}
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
                  Delete User
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Activate / Deactivate Confirmation */}
      <AlertDialog
        open={!!statusUser}
        onOpenChange={(open) => !open && setStatusUser(null)}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#1B4332]">
              {statusUser?.isActive === false
                ? "Activate Store Manager?"
                : "Deactivate Store Manager?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusUser?.isActive === false
                ? "This manager will be able to access their dashboard again."
                : "This manager will no longer be able to access their dashboard."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={updatingStatus}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleStatusUpdate}
              disabled={updatingStatus}
              className="bg-[#1B4332] text-white hover:bg-[#28563F]"
            >
              {updatingStatus ? (
                <>
                  <Loader2 size={15} className="mr-2 animate-spin" />
                  Updating...
                </>
              ) : statusUser?.isActive === false ? (
                "Activate"
              ) : (
                "Deactivate"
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
  icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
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

function UserAvatar({
  user,
  large = false,
}: {
  user: User;
  large?: boolean;
}) {
  const size = large ? "size-16 text-xl" : "size-11 text-sm";

  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E9EFE4] font-bold text-[#1B4332]`}
    >
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt={user.name || "User"}
          className="h-full w-full object-cover"
        />
      ) : (
        (user.name || user.email || "U").charAt(0).toUpperCase()
      )}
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