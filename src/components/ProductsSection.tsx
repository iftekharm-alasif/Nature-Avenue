
import PopularProductsClient from "@/components/PopularProductsClient";

interface Product {
  _id: string;
  name: string;
  image?: string;
  rating: number;
  category: string;
  discount: number;
  storeName: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  shortDescription: string;
}

async function getProducts(): Promise<Product[]> {
  try {
    const API_URL =
      process.env.API_URL || "http://localhost:5000";

    const response = await fetch(`${API_URL}/products`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Product fetching error:", error);
    return [];
  }
}

export default async function ProductsSection() {
  const products = await getProducts();

  return (
    <section className="overflow-hidden bg-[#FAF8F2] px-6 py-16">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#A3B18A]">
            Fresh From Nature
          </p>

          <h2 className="text-3xl font-bold text-[#1B4332] md:text-4xl">
            Our Popular Products
          </h2>

          <p className="mt-3 text-gray-600">
            Discover fresh and quality groceries for your everyday needs.
          </p>

          <p className="mt-3 text-xs font-medium uppercase tracking-wider text-[#A3B18A]">
            Top Rated Products
          </p>
        </div>

        {/* Animated Products */}
        <PopularProductsClient products={products} />

      </div>
    </section>
  );
}
