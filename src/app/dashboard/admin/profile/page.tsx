
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Building2,
  Map,
  Camera,
  Save,
  ShieldCheck,
  Loader2,
  Upload,
  RefreshCw,
  CheckCircle2,
  LockKeyhole,
  ImagePlus,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface AdminProfile {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt?: string | Date;
}

const getInitials = (name: string) => {
  return (
    name
      ?.trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("") || "AD"
  );
};

const formatDate = (date?: string | Date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function AdminProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<AdminProfile>({
    id: "",
    name: "",
    email: "",
    image: "",
    role: "admin",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    if (session?.user) {
      const user = session.user as typeof session.user & {
        phone?: string;
        address?: string;
        city?: string;
        postalCode?: string;
        role?: string;
      };

      setProfile({
        id: user.id || "",
        name: user.name || "",
        email: user.email || "",
        image: user.image || "",
        role: user.role || "admin",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postalCode: user.postalCode || "",
        createdAt: user.createdAt,
      });

      setPreviewImage(user.image || "");
    }
  }, [session]);

  const handleChange = (field: keyof AdminProfile, value: string) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const getToken = async () => {
    const result = await authClient.token();
    const token = result.data?.token;

    if (!token) {
      throw new Error("Authentication token not found. Please login again.");
    }

    return token;
  };

  // UPDATE PROFILE INFORMATION
  const handleSaveProfile = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!profile.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    try {
      setSaving(true);

      const result = await authClient.updateUser({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        city: profile.city.trim(),
        postalCode: profile.postalCode.trim(),
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Failed to update profile.",
        );
      }

      await refetch();

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  // UPLOAD PROFILE IMAGE
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewImage(localPreview);

    try {
      setUploading(true);

      const token = await getToken();

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch(`${API_URL}/profile/upload-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload profile image.");
      }

      const imageUrl =
        data.image ||
        data.imageUrl ||
        data.url ||
        data.user?.image;

      if (!imageUrl) {
        throw new Error("Image uploaded but no image URL was returned.");
      }

      setProfile((previous) => ({
        ...previous,
        image: imageUrl,
      }));

      setPreviewImage(imageUrl);

      await refetch();

      toast.success("Profile picture updated successfully!");
    } catch (error) {
      console.error("Image upload error:", error);

      setPreviewImage(profile.image || "");

      toast.error(
        error instanceof Error
          ? error.message
          : "Image upload failed.",
      );
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localPreview);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAF8F2]">
        <Loader2 className="h-9 w-9 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAF8F2] p-5">
        <div className="rounded-2xl border border-[#E8E5DC] bg-white p-8 text-center shadow-sm">
          <LockKeyhole className="mx-auto mb-3 h-10 w-10 text-[#8A9878]" />
          <h2 className="text-lg font-bold text-[#1B4332]">
            Authentication Required
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Please login to access your profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F2] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-7">

        {/* HEADER */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#8A9878]">
            <ShieldCheck className="h-4 w-4" />
            Admin Dashboard
            <span>/</span>
            Profile
          </div>

          <h1 className="text-2xl font-bold text-[#1B4332] sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your administrator account and personal information.
          </p>
        </div>

        {/* PROFILE OVERVIEW */}
        <div className="overflow-hidden rounded-2xl border border-[#E8E5DC] bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-[#1B4332] via-[#285A42] to-[#A3B18A] sm:h-40" />

          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">

              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                <div className="relative">
                  <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#F4F5EF] shadow-md sm:h-32 sm:w-32">
                    {previewImage ? (
                      <Image
                        src={previewImage}
                        alt={profile.name || "Admin"}
                        width={160}
                        height={160}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-bold text-[#787a79]">
                        {getInitials(profile.name)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white bg-[#1B4332] text-white shadow-md transition hover:bg-[#143728] disabled:opacity-60"
                    title="Change profile picture"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                <div className="pb-1">
                  <h2 className="text-xl font-bold text-[#ffffff]">
                    {profile.name || "Administrator"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {profile.email}
                  </p>

                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {profile.role.replace("_", " ")}
                  </div>
                </div>
              </div>

              <div className="pb-1">
                <p className="text-xs text-gray-400">
                  Member Since
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1B4332]">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
            </div>

            <p className="mt-5 flex items-center gap-2 text-xs text-gray-400">
              <ImagePlus className="h-4 w-4" />
              JPG, PNG or WEBP. Maximum image size: 5MB.
            </p>
          </div>
        </div>

        {/* PROFILE FORM */}
        <form onSubmit={handleSaveProfile} className="space-y-6">

          {/* PERSONAL INFORMATION */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-[#E8E5DC] pb-5">
              <div className="rounded-xl bg-[#EAF1E8] p-3">
                <UserRound className="h-5 w-5 text-[#1B4332]" />
              </div>

              <div>
                <h2 className="font-bold text-[#1B4332]">
                  Personal Information
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Update your basic account information.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* NAME */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Full Name <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value={profile.name}
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                    placeholder="Enter your full name"
                    required
                    className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value={profile.email}
                    readOnly
                    className="h-11 border-[#E8E5DC] bg-gray-50 pl-10 text-gray-500"
                  />
                </div>

                <p className="text-xs text-gray-400">
                  Email address cannot be changed here.
                </p>
              </div>

              {/* PHONE */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value={profile.phone}
                    onChange={(event) =>
                      handleChange("phone", event.target.value)
                    }
                    placeholder="Enter phone number"
                    className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
                  />
                </div>
              </div>

              {/* ROLE */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Account Role
                </label>

                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value="Administrator"
                    readOnly
                    className="h-11 border-[#E8E5DC] bg-gray-50 pl-10 font-medium text-[#1B4332]"
                  />
                </div>

                <p className="text-xs text-gray-400">
                  Your administrator role is managed securely.
                </p>
              </div>
            </div>
          </section>

          {/* ADDRESS INFORMATION */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-[#E8E5DC] pb-5">
              <div className="rounded-xl bg-[#EAF1E8] p-3">
                <MapPin className="h-5 w-5 text-[#1B4332]" />
              </div>

              <div>
                <h2 className="font-bold text-[#1B4332]">
                  Address Information
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage your contact and address details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* ADDRESS */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-gray-700">
                  Street Address
                </label>

                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />

                  <Input
                    value={profile.address}
                    onChange={(event) =>
                      handleChange("address", event.target.value)
                    }
                    placeholder="House, road, area..."
                    className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
                  />
                </div>
              </div>

              {/* CITY */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  City
                </label>

                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value={profile.city}
                    onChange={(event) =>
                      handleChange("city", event.target.value)
                    }
                    placeholder="Enter city"
                    className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
                  />
                </div>
              </div>

              {/* POSTAL CODE */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Postal Code
                </label>

                <div className="relative">
                  <Map className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    value={profile.postalCode}
                    onChange={(event) =>
                      handleChange("postalCode", event.target.value)
                    }
                    placeholder="Enter postal code"
                    className="h-11 border-[#E8E5DC] pl-10 focus-visible:ring-[#1B4332]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECURITY NOTICE */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#DCE8D9] bg-[#F0F5ED] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />

            <div>
              <h3 className="text-sm font-semibold text-[#1B4332]">
                Account Security
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-600">
                Your administrator privileges are protected. Profile editing
                does not allow you to change your account role or email
                address.
              </p>
            </div>
          </div>

          {/* SAVE BUTTON */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              disabled={saving || uploading}
              onClick={() => {
                const user = session.user as typeof session.user & {
                  phone?: string;
                  address?: string;
                  city?: string;
                  postalCode?: string;
                  role?: string;
                };

                setProfile({
                  id: user.id || "",
                  name: user.name || "",
                  email: user.email || "",
                  image: user.image || "",
                  role: user.role || "admin",
                  phone: user.phone || "",
                  address: user.address || "",
                  city: user.city || "",
                  postalCode: user.postalCode || "",
                  createdAt: user.createdAt,
                });

                setPreviewImage(user.image || "");
                toast.info("Changes have been reset.");
              }}
              className="h-11 border-[#E8E5DC] px-6"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset Changes
            </Button>

            <Button
              type="submit"
              disabled={saving || uploading}
              className="h-11 bg-[#1B4332] px-7 text-white hover:bg-[#143728]"
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}

              {saving ? "Saving Changes..." : "Save Changes"}
            </Button>
          </div>
        </form>

      </div>
    </div>
  );
}
