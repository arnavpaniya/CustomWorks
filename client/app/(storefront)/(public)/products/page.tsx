import { Suspense } from "react";
import type { Metadata } from "next";
import ProductsClientPage from "./ProductsClientPage";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "All Products",
  description: "Browse our full catalogue of customizable products. T-shirts, mugs, caps, hoodies and more.",
};

function ProductsLoading() {
  return (
    <div className="w-full min-h-screen bg-[#F5F0E6] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-44 w-full bg-[#FAF5EA] border border-[#DED8CC] rounded-3xl animate-pulse mb-8" />
        <div className="h-20 w-full bg-[#FBF7EF] border border-[#DED8CC] rounded-2xl animate-pulse mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#FBF7EF] border border-[#DED8CC] rounded-2xl p-3 space-y-3">
              <Skeleton className="aspect-square w-full rounded-xl bg-[#EAE4D9]" />
              <Skeleton className="h-4 w-3/4 rounded bg-[#EAE4D9]" />
              <Skeleton className="h-3 w-1/2 rounded bg-[#EAE4D9]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function ProductsPage(props: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const searchParams = await props.searchParams;
  const searchQuery = searchParams.q ?? "";
  const urlCategory = searchParams.category ?? "All";

  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsClientPage
        key={`${searchQuery}-${urlCategory}`}
        searchQuery={searchQuery}
        urlCategory={urlCategory}
      />
    </Suspense>
  );
}
