
"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Map,
  Hash,
  Pencil,
  Save,
  X,
  Loader2,
  ShieldCheck,
  Leaf,
  Camera,
  Link as LinkIcon,
  Upload,
  ImagePlus,
} from "lucide-react";

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  image: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    image: "",
  });

  const [form, setForm] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);

  useEffect(() => {
    if (!session?.user) return;

    const user = session.user as typeof session.user & {
      phone?: string;
      address?: string;
      city?: string;
      postalCode?: string;
      image?: string | null;
    };

    const data: ProfileData = {
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "",
      postalCode: user.postalCode || "",
      image: user.image || "",
    };

    setProfile(data);
    setForm(data);
  }, [session]);

  const handleChange = (field: keyof ProfileData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Get JWT token from Better Auth
  const getAccessToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Authentication failed. Please login again.");
    }

    return data.token;
  };

  // Upload image to backend
  const uploadImage = async (body: FormData | { imageUrl: string }) => {
    setUploading(true);
    setMessage("");

    try {
      const token = await getAccessToken();

      const isFormData = body instanceof FormData;

      const response = await fetch(
        `${API_URL}/profile/${isFormData ? "upload-image" : "upload-image-url"}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
          },
          body: isFormData ? body : JSON.stringify(body),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Image upload failed.");
      }

      setProfile((prev) => ({ ...prev, image: result.image }));
      setForm((prev) => ({ ...prev, image: result.image }));
      setImageUrl("");
      setShowUrlInput(false);
      setMessage("Profile picture updated successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUploading(false);
    }
  };

  // Computer image upload
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    await uploadImage(formData);

    event.target.value = "";
  };

  // Image URL import
  const handleUrlUpload = async () => {
    if (!imageUrl.trim()) {
      setMessage("Please enter an image URL.");
      return;
    }

    await uploadImage({ imageUrl: imageUrl.trim() });
  };

  // Save personal information
  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const { error } = await authClient.updateUser({
        name: form.name,
        phone: form.phone,
        address: form.address,
        city: form.city,
        postalCode: form.postalCode,
      });

      if (error) {
        throw new Error(error.message || "Failed to update profile.");
      }

      setProfile((prev) => ({ ...prev, ...form }));
      setEditing(false);
      setMessage("Profile information updated successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(profile);
    setEditing(false);
    setMessage("");
  };

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <UserRound className="h-12 w-12 text-[#1B4332]" />
        <h2 className="text-xl font-bold text-[#1B4332]">
          Please login to view your profile
        </h2>
        <a
          href="/login"
          className="rounded-lg bg-[#1B4332] px-6 py-3 text-white hover:bg-[#28583f]"
        >
          Login
        </a>
      </div>
    );
  }

  const user = session.user as typeof session.user & { role?: string };

  const initials = (profile.name || "Customer")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const fields = [
    { key: "name", label: "Full Name", placeholder: "Enter your full name", icon: UserRound },
    { key: "email", label: "Email Address", placeholder: "Your email", icon: Mail },
    { key: "phone", label: "Phone Number", placeholder: "Enter your phone number", icon: Phone },
    { key: "address", label: "Street Address", placeholder: "House, road, area", icon: MapPin },
    { key: "city", label: "City", placeholder: "Enter your city", icon: Map },
    { key: "postalCode", label: "Postal Code", placeholder: "Enter postal code", icon: Hash },
  ] as const;

  return (
    <main className="min-h-screen bg-[#FAF8F2] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#8A9878]">
            <Leaf size={17} />
            NATURE AVENUE
          </div>

          <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-[#747C70]">
            Manage your personal information and delivery details.
          </p>
        </div>

        {/* Profile Banner */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-[#1B4332] shadow-sm">
          <div className="flex flex-col items-center gap-5 p-7 sm:flex-row sm:p-9">

            {/* Profile Picture */}
            <div className="relative shrink-0">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white/25 bg-[#A3B18A] text-3xl font-bold text-[#1B4332]">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt="Profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title="Upload profile picture"
                className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1B4332] bg-white text-[#1B4332] shadow-md transition hover:bg-[#EAF0E5] disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Camera size={18} />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            {/* User Details */}
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-white">
                {profile.name || "Customer"}
              </h2>

              <p className="mt-1 text-sm text-white/75">
                {profile.email}
              </p>

              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold capitalize text-white">
                <ShieldCheck size={14} />
                {(user.role || "customer").replace("_", " ")}
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-2 sm:ml-auto">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-[#1B4332] transition hover:bg-[#EAF0E5] disabled:opacity-50"
              >
                <Upload size={16} />
                Upload Photo
              </button>

              <button
                type="button"
                onClick={() => setShowUrlInput((prev) => !prev)}
                disabled={uploading}
                className="flex items-center gap-2 rounded-lg border border-white/40 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
              >
                <LinkIcon size={16} />
                Image URL
              </button>
            </div>
          </div>

          {/* URL Upload Section */}
          {showUrlInput && (
            <div className="border-t border-white/15 bg-black/10 p-5 sm:px-9">
              <label className="mb-2 block text-sm font-semibold text-white">
                Paste your image URL
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white px-4 py-3 text-sm text-[#26352B] outline-none focus:ring-2 focus:ring-[#A3B18A]"
                />

                <button
                  type="button"
                  onClick={handleUrlUpload}
                  disabled={uploading || !imageUrl.trim()}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#A3B18A] px-6 py-3 text-sm font-bold text-[#1B4332] transition hover:bg-[#bac9a3] disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <ImagePlus size={17} />
                  )}
                  Upload to ImgBB
                </button>
              </div>

              <p className="mt-2 text-xs text-white/65">
                The image will be imported and hosted on ImgBB.
              </p>
            </div>
          )}
        </section>

        {/* Upload / Save Message */}
        {message && (
          <div className="mb-6 rounded-xl border border-[#A3B18A] bg-[#EAF0E5] px-4 py-3 text-sm text-[#1B4332]">
            {message}
          </div>
        )}

        {/* Personal Information */}
        <section className="rounded-2xl border border-[#E8E5DC] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-xl font-bold text-[#1B4332]">
                Personal Information
              </h3>
              <p className="mt-1 text-sm text-[#747C70]">
                Your personal and delivery information.
              </p>
            </div>

            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setMessage("");
                  setEditing(true);
                }}
                className="flex w-fit items-center gap-2 rounded-lg border border-[#E8E5DC] px-4 py-2.5 text-sm font-semibold text-[#1B4332] transition hover:bg-[#EAF0E5]"
              >
                <Pencil size={16} />
                Edit Information
              </button>
            ) : (
              <span className="w-fit rounded-full bg-[#EAF0E5] px-3 py-1 text-xs font-semibold text-[#1B4332]">
                Editing Mode
              </span>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;
              const key = field.key as keyof ProfileData;
              const value = editing ? form[key] : profile[key];

              return (
                <div key={field.key}>
                  <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                    {field.label}
                  </label>

                  <div className="relative">
                    <Icon
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9878]"
                    />

                    <input
                      type="text"
                      value={value}
                      readOnly={!editing || key === "email"}
                      onChange={(e) => handleChange(key, e.target.value)}
                      placeholder={field.placeholder}
                      className={`w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm text-[#26352B] outline-none transition ${
                        editing && key !== "email"
                          ? "border-[#A3B18A] bg-white focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10"
                          : "border-[#E8E5DC] bg-[#FAF8F2]"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {editing && (
            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[#E8E5DC] pt-6">
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-2 rounded-xl border border-[#E8E5DC] px-6 py-3 text-sm font-semibold text-[#26352B] transition hover:bg-[#FAF8F2]"
              >
                <X size={17} />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#28583f] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-[#8A9878]">
          Your information is securely managed by Nature Avenue.
        </p>
      </div>
    </main>
  );
}
