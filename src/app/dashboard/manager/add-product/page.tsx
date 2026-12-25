
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  PackagePlus,
  Upload,
  X,
  Loader2,
  Tag,
  Boxes,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "Bakery",
  "Beverages",
  "Beverages & Pantry",
  "Dairy",
  "Eggs",
  "Fruits",
  "Grains",
  "Meat & Poultry",
  "Seafood",
  "Snacks",
  "Spices & Oils",
  "Vegetables",
];

const volumeCategories = [
  "Beverages",
  "Beverages & Pantry",
  "Dairy",
  "Spices & Oils",
];

const volumeUnits = ["100 ml", "250 ml", "500 ml", "1 L", "5 L","1 Box"];

const regularUnits = [
  "kg",
  "500 g",
  "250 g",
  "100 g",
  "piece",
  "pack",
  "dozen",
];

const initialForm = {
  name: "",
  category: "",
  price: "",
  discount: "0",
  unit: "kg",
  availability: "true",
  shortDescription: "",
  description: "",
};

type Preview = {
  id: string;
  src: string;
  type: "file" | "url";
};

export default function AddProductPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [images, setImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [previews, setPreviews] = useState<Preview[]>([]);

  const previewsRef = useRef<Preview[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((item) => {
        if (item.type === "file" && item.src.startsWith("blob:")) {
          URL.revokeObjectURL(item.src);
        }
      });
    };
  }, []);

  const availableUnits = volumeCategories.includes(form.category)
    ? volumeUnits
    : regularUnits;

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

  const handleCategoryChange = (category: string) => {
    setForm((previous) => ({
      ...previous,
      category,
      unit: volumeCategories.includes(category) ? "100 ml" : "kg",
    }));
  };

  // Handle image uploads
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

    const newImages: Preview[] = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      src: URL.createObjectURL(file),
      type: "file",
    }));

    setImages((previous) => [...previous, ...validFiles]);
    setPreviews((previous) => [...previous, ...newImages]);
  };

  // Add image using URL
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

      setImageUrls((previous) => [...previous, value]);

      setPreviews((previous) => [
        ...previous,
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

  // Remove image
  const removeImage = (id: string) => {
    const target = previews.find((item) => item.id === id);

    if (!target) return;

    if (target.type === "file") {
      const fileIndex = previews
        .filter((item) => item.type === "file")
        .findIndex((item) => item.id === id);

      setImages((previous) =>
        previous.filter((_, index) => index !== fileIndex),
      );

      if (target.src.startsWith("blob:")) {
        URL.revokeObjectURL(target.src);
      }
    } else {
      const urlIndex = previews
        .filter((item) => item.type === "url")
        .findIndex((item) => item.id === id);

      setImageUrls((previous) =>
        previous.filter((_, index) => index !== urlIndex),
      );
    }

    setPreviews((previous) =>
      previous.filter((item) => item.id !== id),
    );
  };

  // Reset form
  const resetForm = () => {
    previews.forEach((item) => {
      if (item.type === "file" && item.src.startsWith("blob:")) {
        URL.revokeObjectURL(item.src);
      }
    });

    setForm({ ...initialForm });
    setImages([]);
    setImageUrls([]);
    setImageUrlInput("");
    setPreviews([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit product
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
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
  !form.price.trim() ||
  Number.isNaN(Number(form.price)) ||
  Number(form.price) <= 0 ||
  !["true", "false"].includes(form.availability)
) {
  toast.error("Please enter valid product information");
  return;
}

    const price = Number(form.price);
    const discount = Number(form.discount);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100 ||
      !["true", "false"].includes(form.availability)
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

      // Computer images
      images.forEach((image) => {
        formData.append("images", image);
      });

      // Image URLs
      imageUrls.forEach((url) => {
        formData.append("imageUrls", url);
      });

      // Product information
      formData.append("name", form.name.trim());
      formData.append("category", form.category);
      formData.append("price", form.price);
      formData.append("discount", form.discount);
      formData.append("unit", form.unit);

      // Important: Backend expects "true" or "false"
      formData.append("availability", form.availability);

      formData.append(
        "shortDescription",
        form.shortDescription.trim(),
      );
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

      const addedProductName = form.name;

      resetForm();

      toast.success("Product added successfully!", {
        description: `${addedProductName} has been added to your store.`,
      });

      router.refresh();
    } catch (error) {
      toast.error("Unable to add product", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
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

            {/* Computer Upload */}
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

              <p className="font-bold text-[#1B4332]">
                Click to upload images
              </p>

              <p className="mt-2 text-xs text-[#8A9878]">
                JPG, PNG or WEBP · Maximum 5MB per image
              </p>

              <input
                ref={fileInputRef}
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
                        {item.type === "file"
                          ? "Uploaded Image"
                          : "Image URL"}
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
                <h2 className="font-bold text-[#1B4332]">
                  Basic Information
                </h2>
                <p className="text-xs text-[#8A9878]">
                  Enter your product details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Product Name */}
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
                  disabled={loading}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none transition focus:border-[#8A9878] focus:ring-2 focus:ring-[#A3B18A]/20"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  value={form.category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  required
                  disabled={loading}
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

              {/* Unit */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Selling Unit / Package Size{" "}
                  <span className="text-red-500">*</span>
                </label>

                <select
                  value={form.unit}
                  onChange={(e) => updateField("unit", e.target.value)}
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                >
                  {availableUnits.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>

                <p className="mt-2 text-xs text-[#8A9878]">
                  {volumeCategories.includes(form.category)
                    ? "Choose the bottle or container size."
                    : "Choose how this product will be sold."}
                </p>
              </div>

              {/* Short Description */}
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
                  disabled={loading}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                />

                <p className="mt-1 text-right text-xs text-[#8A9878]">
                  {form.shortDescription.length}/180
                </p>
              </div>
            </div>
          </section>

          {/* Pricing and Availability */}
          <section className="rounded-2xl border border-[#E8E5DC] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#F8F1E4] p-3 text-[#A17C3D]">
                <Boxes size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#1B4332]">
                  Pricing & Availability
                </h2>
                <p className="text-xs text-[#8A9878]">
                  Set product price, discount and availability.
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-xl border border-[#D9E3D2] bg-[#F2F6EE] p-4">
              <p className="text-sm font-semibold text-[#1B4332]">
                Pricing information
              </p>

              <p className="mt-1 text-xs leading-5 text-[#788276]">
                The price you enter is for one complete selling unit.
                For example, if the selected unit is 500 ml, the price
                will be for one 500 ml bottle.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              {/* Regular Price */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Regular Price (৳) per {form.unit}{" "}
                  <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-[#8A9878]">
                    ৳
                  </span>

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
                    placeholder="0.00"
                    required
                    disabled={loading}
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8A9878]"
                  />
                </div>
              </div>

              {/* Discount */}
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
                    step="1"
                    value={form.discount}
                    onChange={(e) =>
                      updateField("discount", e.target.value)
                    }
                    placeholder="0"
                    disabled={loading}
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8A9878]"
                  />
                </div>
              </div>

              {/* Availability */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Product Availability{" "}
                  <span className="text-red-500">*</span>
                </label>

                <select
                  value={form.availability}
                  onChange={(e) =>
                    updateField("availability", e.target.value)
                  }
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                >
                  <option value="true">Yes - Available</option>
                  <option value="false">No - Unavailable</option>
                </select>

                <p className="mt-2 text-xs text-[#8A9878]">
                  Choose whether customers can purchase this product.
                </p>
              </div>

              {/* Discounted Price */}
              <div className="flex items-end">
                <div className="w-full rounded-xl border border-[#D9E3D2] bg-[#F2F6EE] p-4">
                  <p className="text-xs font-medium text-[#788276]">
                    Discounted Price per {form.unit}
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
              className="rounded-xl border border-[#E8E5DC] bg-white px-7 py-3.5 text-sm font-semibold text-[#526052] transition hover:bg-[#F0F0E8] disabled:opacity-50"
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
