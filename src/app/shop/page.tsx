
import ShopClient from "@/components/ShopClient";

export interface Product {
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
    const response = await fetch(
      `${process.env.API_URL || "http://localhost:5000"}/products`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Shop products fetching error:", error);
    return [];
  }
}

export default async function ShopPage() {
  const products = await getProducts();

  return <ShopClient products={products} />;
}
