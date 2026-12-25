
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Building2,
  Hash,
  Pencil,
  Save,
  X,
  Camera,
  Loader2,
  ShieldCheck,
  MapPinned,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ManagerProfile {
  name: string;
  email: string;
  image: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  role: string;
}

const initialProfile: ManagerProfile = {
  name: "",
  email: "",
  image: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  role: "store_manager",
};

export default function ManagerProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session, isPending } = authClient.useSession();

  const [profile, setProfile] =
    useState<ManagerProfile>(initialProfile);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const user = session.user as typeof session.user & {
      role?: string;
      phone?: string;
      address?: string;
      city?: string;
      postalCode?: string;
      image?: string | null;
    };

    const userProfile: ManagerProfile = {
      name: user.name || "",
      email: user.email || "",
      image: user.image || "",
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "",
      postalCode: user.postalCode || "",
      role: user.role || "store_manager",
    };

    setProfile(userProfile);

    setFormData({
      name: userProfile.name,
      phone: userProfile.phone,
      address: userProfile.address,
      city: userProfile.city,
      postalCode: userProfile.postalCode,
    });
  }, [session, isPending, router]);

  const handleEdit = () => {
    setFormData({
      name: profile.name,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      postalCode: profile.postalCode,
    });

    setEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      postalCode: profile.postalCode,
    });

    setEditing(false);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Name is required.");
      return;
    }

    try {
      setSaving(true);

      const { error } = await authClient.updateUser({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        postalCode: formData.postalCode.trim(),
      });

      if (error) {
        throw new Error(error.message || "Failed to update profile.");
      }

      setProfile((prev) => ({
        ...prev,
        ...formData,
        name: formData.name.trim(),
      }));

      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const uploadData = new FormData();
      uploadData.append("image", file);

      const response = await fetch(
        `${API_URL}/profile/upload-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: uploadData,
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image upload failed.");
      }

      setProfile((prev) => ({
        ...prev,
        image: data.image || data.imageUrl || data.url,
      }));

      toast.success("Profile photo updated successfully!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Image upload failed.",
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1B4332]" />
          <p className="mt-4 text-sm text-[#747C70]">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  const initials = profile.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "M";

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-[#8A9878]">
          <UserRound size={16} />
          <span>Manager Dashboard</span>
          <span>/</span>
          <span className="text-[#1B4332]">My Profile</span>
        </div>

        <h1 className="text-2xl font-bold text-[#1B4332] sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#747C70]">
          Manage your personal information and account details.
        </p>
      </div>

      {/* Profile Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
        <div className="h-32 bg-[#1B4332] sm:h-40">
          <div className="flex h-full items-center justify-end overflow-hidden px-8">
            <Building2
              size={125}
              strokeWidth={0.7}
              className="translate-y-8 text-white/10"
            />
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-5 sm:-mt-14 sm:flex-row sm:items-end">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              <div className="relative">
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt={profile.name || "Manager"}
                    width={112}
                    height={112}
                    unoptimized
                    className="h-28 w-28 rounded-2xl border-4 border-white bg-[#EAF0E5] object-cover shadow-md"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-[#EAF0E5] text-3xl font-bold text-[#1B4332] shadow-md">
                    {initials}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  title="Change profile photo"
                  className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#1B4332] text-white transition hover:bg-[#143326] disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Camera size={17} />
                  )}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-[#ffffff] sm:text-2xl">
                  {profile.name || "Manager"}
                </h2>

                <p className="mt-5 text-sm text-[#747C70]">
                  {profile.email}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#EAF0E5] px-3 py-1.5 text-xs font-bold capitalize text-[#1B4332]">
                  <ShieldCheck size={14} />
                  Store Manager
                </div>
              </div>
            </div>

            {!editing && (
              <button
                onClick={handleEdit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326]"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          <p className="mt-5 text-xs text-[#8A9878]">
            Upload JPG, PNG or WEBP image. Maximum size 5MB.
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#1B4332]">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-[#747C70]">
              Your personal and contact information.
            </p>
          </div>

          {!editing && (
            <button
              onClick={handleEdit}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332] hover:text-[#588157]"
            >
              <Pencil size={15} />
              Edit Details
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                label="Full Name"
                value={formData.name}
                required
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, name: value }))
                }
              />

              <FormField
                label="Phone Number"
                value={formData.phone}
                placeholder="Enter phone number"
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, phone: value }))
                }
              />

              <FormField
                label="City"
                value={formData.city}
                placeholder="Enter your city"
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, city: value }))
                }
              />

              <FormField
                label="Postal Code"
                value={formData.postalCode}
                placeholder="Enter postal code"
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    postalCode: value,
                  }))
                }
              />

              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-[#26352B]">
                  Address
                </label>

                <textarea
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Enter your full address"
                  className="w-full resize-none rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none transition placeholder:text-[#A3A99B] focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#E8E5DC] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancel}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DC] px-5 py-3 text-sm font-semibold text-[#26352B] transition hover:bg-[#FAF8F2] disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <InfoItem
              icon={<UserRound size={19} />}
              label="Full Name"
              value={profile.name}
            />

            <InfoItem
              icon={<Mail size={19} />}
              label="Email Address"
              value={profile.email}
            />

            <InfoItem
              icon={<Phone size={19} />}
              label="Phone Number"
              value={profile.phone}
            />

            <InfoItem
              icon={<MapPinned size={19} />}
              label="City"
              value={profile.city}
            />

            <InfoItem
              icon={<Hash size={19} />}
              label="Postal Code"
              value={profile.postalCode}
            />

            <InfoItem
              icon={<MapPin size={19} />}
              label="Address"
              value={profile.address}
            />
          </div>
        )}
      </div>

      {/* Account Information */}
      <div className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#1B4332]">
            Account Information
          </h2>
          <p className="mt-1 text-sm text-[#747C70]">
            Your account role and login information.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InfoItem
            icon={<ShieldCheck size={19} />}
            label="Account Role"
            value="Store Manager"
          />

          <InfoItem
            icon={<Mail size={19} />}
            label="Login Email"
            value={profile.email}
          />
        </div>

        <div className="mt-5 rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-[#1B4332]"
            />

            <div>
              <h3 className="text-sm font-bold text-[#1B4332]">
                Account Security
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#747C70]">
                Your account role and login email are managed separately.
                Contact the administrator if you need assistance with
                account access or role changes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Reusable Information Item */
function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF0E5] text-[#1B4332]">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#8A9878]">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-[#26352B]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

/* Reusable Form Field */
function FormField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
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
        type="text"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm text-[#26352B] outline-none transition placeholder:text-[#A3A99B] focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
      />
    </div>
  );
}
