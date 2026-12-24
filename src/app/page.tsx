
import { Suspense } from "react";
import HeroSection from "@/components/HeroSection";
import ProductsSection from "@/components/ProductsSection";

export default function Home() {
  return (
    <main>
      <HeroSection />

      <Suspense
        fallback={
          <section className="min-h-[400px] bg-[#FAF8F2] px-5 py-16">
            <div className="mx-auto max-w-7xl animate-pulse">
              <div className="mx-auto mb-4 h-8 w-64 rounded bg-gray-200" />
              <div className="mx-auto mb-10 h-4 w-80 rounded bg-gray-200" />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-72 rounded-xl bg-gray-200"
                  />
                ))}
              </div>
            </div>
          </section>
        }
      >
        <ProductsSection />
      </Suspense>
    </main>
  );
}
