"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ImagePlus,
  PackagePlus,
  Upload,
  X,
  Loader2,
  Tag,
  Boxes,
  IndianRupee,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "Fruits",
  "Vegetables",
  "Dairy",
  "Meat & Fish",
  "Bakery",
  "Beverages",
  "Snacks",
  "Rice & Grains",
  "Cooking Essentials",
  "Others",
];

const units = ["kg", "gram", "piece", "liter", "ml", "pack", "dozen"];

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [previews, setPreviews] = useState<
    { id: string; src: string; type: "file" | "url" }[]
  >([]);
useEffect(() => {
  return () => {
    previews.forEach((item) => {
      if (item.type === "file" && item.src.startsWith("blob:")) {
        URL.revokeObjectURL(item.src);
      }
    });
  };
}, [previews]);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    discount: "0",
    unit: "kg",
    stock: "",
    shortDescription: "",
    description: "",
  });

  const discountPrice = useMemo(() => {
    const price = Number(form.price);
    const discount = Number(form.discount);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(discount) ||
      price <= 0 ||
      discount < 0 ||
      discount > 100
    ) {
      return 0;
    }

    return price - (price * discount) / 100;
  }, [form.price, form.discount]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleImages = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);

    const validFiles = selectedFiles.filter((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`${file.name}: Only JPG, PNG and WEBP are allowed.`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Image must be smaller than 5MB.`);
        return false;
      }

      return true;
    });

    if (images.length + imageUrls.length + validFiles.length > 5) {
      toast.error("Maximum 5 images are allowed per product.");
      return;
    }

    const newImages = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      src: URL.createObjectURL(file),
      type: "file" as const,
    }));

    setImages((prev) => [...prev, ...validFiles]);
    setPreviews((prev) => [...prev, ...newImages]);
  };

  const addImageUrl = () => {
    const value = imageUrlInput.trim();

    if (!value) {
      toast.error("Please enter an image URL.");
      return;
    }

    if (images.length + imageUrls.length >= 5) {
      toast.error("Maximum 5 images are allowed per product.");
      return;
    }

    try {
      const parsed = new URL(value);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Invalid URL");
      }

      setImageUrls((prev) => [...prev, value]);

      setPreviews((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          src: value,
          type: "url",
        },
      ]);

      setImageUrlInput("");
    } catch {
      toast.error("Please enter a valid HTTP or HTTPS URL.");
    }
  };

  const removeImage = (id: string) => {
    const target = previews.find((item) => item.id === id);

    if (!target) return;

    if (target.type === "file") {
      const fileIndex = previews
        .filter((item) => item.type === "file")
        .findIndex((item) => item.id === id);

      setImages((prev) => prev.filter((_, index) => index !== fileIndex));

      if (target.src.startsWith("blob:")) {
        URL.revokeObjectURL(target.src);
      }
    } else {
      const urlIndex = previews
        .filter((item) => item.type === "url")
        .findIndex((item) => item.id === id);

      setImageUrls((prev) => prev.filter((_, index) => index !== urlIndex));
    }

    setPreviews((prev) => prev.filter((item) => item.id !== id));
  };
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (images.length + imageUrls.length === 0) {
      toast.error("Please add at least one product image.");
      return;
    }

    if (images.length + imageUrls.length > 5) {
      toast.error("Maximum 5 images are allowed per product.");
      return;
    }
    if (
      !form.name.trim() ||
      !form.category ||
      !form.price ||
      !form.stock ||
      !form.shortDescription.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    const price = Number(form.price);
    const discount = Number(form.discount);
    const stock = Number(form.stock);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      toast.error("Please enter valid product information.");
      return;
    }

    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Your session has expired. Please login again.");
      }

      const formData = new FormData();

      // Upload images from computer
      images.forEach((image) => {
        formData.append("images", image);
      });

      // Add image URLs
      imageUrls.forEach((url) => {
        formData.append("imageUrls", url);
      });
      formData.append("name", form.name.trim());
      formData.append("category", form.category);
      formData.append("price", form.price);
      formData.append("discount", form.discount);
      formData.append("unit", form.unit);
      formData.append("stock", form.stock);
      formData.append("shortDescription", form.shortDescription.trim());
      formData.append("description", form.description.trim());

const response = await fetch(`${API_URL}/manager/products`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

const responseText = await response.text();

console.log("STATUS:", response.status);
console.log("BACKEND RESPONSE:", responseText);

let result;

try {
  result = JSON.parse(responseText);
} catch {
  throw new Error("Backend returned an invalid response.");
}

if (!response.ok) {
  throw new Error(result.message || "Failed to add product.");
}

      if (!response.ok) {
        throw new Error(result.message || "Failed to add product.");
      }

      toast.success("Product added successfully!", {
        description: `${form.name} has been added to your store.`,
      });

      router.push("/dashboard/manager/products");
      router.refresh();
    } catch (error) {
      toast.error("Unable to add product", {
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Header */}
        <div>
          <Link
            href="/dashboard/manager"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#788276] transition hover:text-[#1B4332]"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#8A9878]">
                <PackagePlus size={17} />
                STORE MANAGEMENT
              </div>

              <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
                Add New Product
              </h1>

              <p className="mt-2 text-sm text-[#747C70]">
                Add a new grocery product to your assigned store.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E8E5DC] bg-white px-4 py-3 text-sm font-medium text-[#1B4332]">
              <CheckCircle2 size={18} className="text-[#8A9878]" />
              Product Management
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}

          {/* Product Images */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#1B4332]">
                  Product Images
                </h2>
                <p className="mt-1 text-sm text-[#8A9878]">
                  Upload images or import using image URLs.
                </p>
              </div>

              <span className="rounded-full bg-[#EAEDE3] px-3 py-1.5 text-sm font-bold text-[#1B4332]">
                {previews.length}/5
              </span>
            </div>

            {/* Image URL */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                Add Image URL
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="https://example.com/product-image.jpg"
                  disabled={previews.length >= 5 || loading}
                  className="min-w-0 flex-1 rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878] disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={addImageUrl}
                  disabled={previews.length >= 5 || loading}
                  className="rounded-xl bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#285C45] disabled:opacity-50"
                >
                  <ImagePlus size={17} className="mr-2 inline" />
                  Add URL
                </button>
              </div>

              <p className="mt-2 text-xs text-[#8A9878]">
                Add a direct HTTP or HTTPS image link.
              </p>
            </div>

            {/* Upload From Computer */}
            <label
              className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D9DFD1] bg-[#FAF8F2] px-5 text-center transition hover:border-[#8A9878] hover:bg-[#F3F5EE] ${
                previews.length >= 5 || loading
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              <div className="mb-3 rounded-2xl bg-[#EAEDE3] p-4 text-[#1B4332]">
                <Upload size={28} />
              </div>

              <p className="font-bold text-[#1B4332]">Click to upload images</p>

              <p className="mt-2 text-xs text-[#8A9878]">
                JPG, PNG or WEBP · Maximum 5MB per image
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={previews.length >= 5 || loading}
                className="hidden"
                onChange={(e) => {
                  handleImages(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>

            {/* Image Preview */}
            {previews.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-bold text-[#26352B]">
                  Selected Images
                </h3>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                  {previews.map((item, index) => (
                    <div
                      key={item.id}
                      className="group relative overflow-hidden rounded-xl border border-[#E8E5DC] bg-[#FAF8F2]"
                    >
                      <div className="relative aspect-square">
                        <img
                          src={item.src}
                          alt={`Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                          onError={() => {
                            toast.error(
                              `Image ${index + 1} could not be loaded.`,
                            );
                            removeImage(item.id);
                          }}
                        />

                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-[#1B4332] px-2 py-1 text-[10px] font-bold text-white">
                            Main Image
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeImage(item.id)}
                          disabled={loading}
                          className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow-md transition hover:bg-red-50"
                          aria-label="Remove image"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <p className="truncate px-2 py-2 text-center text-xs text-[#8A9878]">
                        {item.type === "file" ? "Uploaded Image" : "Image URL"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {previews.length === 0 && (
              <p className="mt-4 text-center text-xs text-[#8A9878]">
                At least 1 image is required. You can add up to 5 images.
              </p>
            )}
          </section>

          {/* Basic Information */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#EAEDE3] p-3 text-[#1B4332]">
                <PackagePlus size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#1B4332]">Basic Information</h2>
                <p className="text-xs text-[#8A9878]">
                  Enter your product details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Fresh Organic Apples"
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none transition focus:border-[#8A9878] focus:ring-2 focus:ring-[#A3B18A]/20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Unit <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Short Description <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.shortDescription}
                  onChange={(e) =>
                    updateField("shortDescription", e.target.value)
                  }
                  placeholder="A short description for product cards..."
                  required
                  maxLength={180}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                />
                <p className="mt-1 text-right text-xs text-[#8A9878]">
                  {form.shortDescription.length}/180
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Full Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe product quality, freshness and other details..."
                  rows={4}
                  maxLength={2000}
                  className="w-full resize-none rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none transition focus:border-[#8A9878]"
                />
              </div>
            </div>
          </section>

          {/* Pricing and Inventory */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#F8F1E4] p-3 text-[#A17C3D]">
                <Boxes size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#1B4332]">
                  Pricing & Inventory
                </h2>
                <p className="text-xs text-[#8A9878]">
                  Set product price, discount and available stock.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Regular Price (৳) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="0.00"
                    required
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8A9878]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Discount (%)
                </label>
                <div className="relative">
                  <Tag
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9878]"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.discount}
                    onChange={(e) => updateField("discount", e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8A9878]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(e) => updateField("stock", e.target.value)}
                  placeholder="e.g. 100"
                  required
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                />
              </div>

              <div className="flex items-end">
                <div className="w-full rounded-xl border border-[#D9E3D2] bg-[#F2F6EE] p-4">
                  <p className="text-xs font-medium text-[#788276]">
                    Discounted Price
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#1B4332]">
                    ৳{discountPrice.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-[#8A9878]">
                    Automatically calculated
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={loading}
              className="rounded-xl border border-[#E8E5DC] bg-white px-7 py-3.5 text-sm font-semibold text-[#526052] transition hover:bg-[#F0F0E8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#1B4332]/10 transition hover:bg-[#285C45] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Adding Product...
                </>
              ) : (
                <>
                  <PackagePlus size={18} />
                  Add Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
