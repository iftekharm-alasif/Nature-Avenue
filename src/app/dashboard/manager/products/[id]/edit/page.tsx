
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PackagePlus,
  Upload,
  ImagePlus,
  X,
  Loader2,
  Tag,
  Boxes,
  Save,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

const units = ["kg", "gram", "piece", "liter", "ml", "pack", "dozen","box",];

interface Product {
  _id: string;
  name: string;
  image?: string;
  images?: string[];
  category: string;
  price: number;
  discount: number;
  discountPrice: number | null;
  unit: string;
  availability?: boolean;
  stock?: number;
  shortDescription: string;
  description?: string;
}

type Preview = {
  id: string;
  src: string;
  type: "existing" | "file" | "url";
};

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const productId = params.id;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [previews, setPreviews] = useState<Preview[]>([]);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    discount: "0",
    unit: "kg",
    availability: "true",
    shortDescription: "",
    description: "",
  });

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(
          `${API_URL}/manager/products/${productId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load product.");
        }

        const product: Product = result.product;

        const productImages = product.images?.length
          ? product.images
          : product.image
            ? [product.image]
            : [];

        setExistingImages(productImages);

        setPreviews(
          productImages.map((src, index) => ({
            id: `existing-${index}-${src}`,
            src,
            type: "existing",
          })),
        );

        setForm({
          name: product.name || "",
          category: product.category || "",
          price: String(product.price ?? ""),
          discount: String(product.discount ?? 0),
          unit: product.unit || "kg",
          availability: product.availability === false ? "false" : "true",
          shortDescription: product.shortDescription || "",
          description: product.description || "",
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load product.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (productId) loadProduct();
  }, [productId]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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

    if (previews.length + validFiles.length > 5) {
      toast.error("Maximum 5 images are allowed.");
      return;
    }

    const newPreviews = validFiles.map((file) => ({
      id: crypto.randomUUID(),
      src: URL.createObjectURL(file),
      type: "file" as const,
    }));

    setNewImages((prev) => [...prev, ...validFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const addImageUrl = () => {
    const value = imageUrlInput.trim();

    if (!value) {
      toast.error("Please enter an image URL.");
      return;
    }

    if (previews.length >= 5) {
      toast.error("Maximum 5 images are allowed.");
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

    if (target.type === "existing") {
      const index = previews
        .filter((item) => item.type === "existing")
        .findIndex((item) => item.id === id);

      setExistingImages((prev) => prev.filter((_, i) => i !== index));
    }

    if (target.type === "file") {
      const index = previews
        .filter((item) => item.type === "file")
        .findIndex((item) => item.id === id);

      setNewImages((prev) => prev.filter((_, i) => i !== index));
      URL.revokeObjectURL(target.src);
    }

    if (target.type === "url") {
      const index = previews
        .filter((item) => item.type === "url")
        .findIndex((item) => item.id === id);

      setImageUrls((prev) => prev.filter((_, i) => i !== index));
    }

    setPreviews((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (previews.length === 0) {
      toast.error("At least one product image is required.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.category ||
      !form.price.trim() ||
      !form.shortDescription.trim()
    ) {
      toast.error("Please complete all required fields.");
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
      setSaving(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Your session has expired. Please login again.");
      }

      const formData = new FormData();

      existingImages.forEach((url) => {
        formData.append("existingImages", url);
      });

      newImages.forEach((file) => {
        formData.append("images", file);
      });

      imageUrls.forEach((url) => {
        formData.append("imageUrls", url);
      });

      formData.append("name", form.name.trim());
      formData.append("category", form.category);
      formData.append("price", String(price));
      formData.append("discount", String(discount));
      formData.append("unit", form.unit);
      formData.append("availability", form.availability);
      formData.append("shortDescription", form.shortDescription.trim());
      formData.append("description", form.description.trim());

      const response = await fetch(
        `${API_URL}/manager/products/${productId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update product.");
      }

      toast.success("Product updated successfully!", {
        description: `${form.name} has been updated.`,
      });

      router.push("/dashboard/manager/products");
      router.refresh();
    } catch (error) {
      toast.error("Unable to update product", {
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    } finally {
      setSaving(false);
    }
  };

  const discountPrice = (() => {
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
  })();

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 bg-[#FAF8F2]">
        <Loader2 size={35} className="animate-spin text-[#1B4332]" />
        <p className="text-sm text-[#8A9878]">
          Loading product information...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-7">
        {/* Header */}
        <div>
          <Link
            href="/dashboard/manager/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#788276] transition hover:text-[#1B4332]"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#8A9878]">
                <PackagePlus size={17} />
                STORE MANAGEMENT
              </div>

              <h1 className="text-3xl font-bold text-[#1B4332] sm:text-4xl">
                Edit Product
              </h1>

              <p className="mt-2 text-sm text-[#747C70]">
                Update your product information and availability.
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
                  Keep existing images or add new ones.
                </p>
              </div>

              <span className="rounded-full bg-[#EAEDE3] px-3 py-1.5 text-sm font-bold text-[#1B4332]">
                {previews.length}/5
              </span>
            </div>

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
                  disabled={previews.length >= 5 || saving}
                  className="min-w-0 flex-1 rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878] disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={addImageUrl}
                  disabled={previews.length >= 5 || saving}
                  className="rounded-xl bg-[#1B4332] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#285C45] disabled:opacity-50"
                >
                  <ImagePlus size={17} className="mr-2 inline" />
                  Add URL
                </button>
              </div>
            </div>

            <label
              className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D9DFD1] bg-[#FAF8F2] px-5 text-center transition hover:border-[#8A9878] hover:bg-[#F3F5EE] ${
                previews.length >= 5 || saving
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              <div className="mb-3 rounded-2xl bg-[#EAEDE3] p-4 text-[#1B4332]">
                <Upload size={27} />
              </div>

              <p className="font-bold text-[#1B4332]">
                Click to upload new images
              </p>

              <p className="mt-2 text-xs text-[#8A9878]">
                JPG, PNG or WEBP · Maximum 5MB per image
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={previews.length >= 5 || saving}
                className="hidden"
                onChange={(e) => {
                  handleImages(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>

            {previews.length > 0 ? (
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
                        />

                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded-md bg-[#1B4332] px-2 py-1 text-[10px] font-bold text-white">
                            Main Image
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => removeImage(item.id)}
                          disabled={saving}
                          aria-label="Remove image"
                          className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow-md transition hover:bg-red-50"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <p className="truncate px-2 py-2 text-center text-xs text-[#8A9878]">
                        {item.type === "existing"
                          ? "Existing Image"
                          : item.type === "file"
                            ? "New Upload"
                            : "New Image URL"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-4 text-center text-xs text-red-500">
                At least one product image is required.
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
                  Update your product details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Product Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Category *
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
                  Unit *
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
                  Short Description *
                </label>
                <input
                  value={form.shortDescription}
                  onChange={(e) =>
                    updateField("shortDescription", e.target.value)
                  }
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
                  rows={4}
                  maxLength={2000}
                  className="w-full resize-none rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                />
              </div>
            </div>
          </section>

          {/* Pricing & Availability */}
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
                  Update product price, discount and availability.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Regular Price (৳) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#8A9878]">
                    ৳
                  </span>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => updateField("price", e.target.value)}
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
                    step="1"
                    value={form.discount}
                    onChange={(e) => updateField("discount", e.target.value)}
                    className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8A9878]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26352B]">
                  Product Availability *
                </label>
                <select
                  value={form.availability}
                  onChange={(e) =>
                    updateField("availability", e.target.value)
                  }
                  required
                  className="w-full rounded-xl border border-[#E8E5DC] bg-[#FAF8F2] px-4 py-3 text-sm outline-none focus:border-[#8A9878]"
                >
                  <option value="true">Yes - Available</option>
                  <option value="false">No - Unavailable</option>
                </select>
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
              disabled={saving}
              className="rounded-xl border border-[#E8E5DC] bg-white px-7 py-3.5 text-sm font-semibold text-[#526052] transition hover:bg-[#F0F0E8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#285C45] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
