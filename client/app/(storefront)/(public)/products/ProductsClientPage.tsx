"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, RotateCcw, ChevronDown, PackageSearch } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import ShopHero from "@/components/product/ShopHero";
import ShopCategoryNav from "@/components/product/ShopCategoryNav";
import ShopToolbar, { SortOption } from "@/components/product/ShopToolbar";
import ShopFilterSidebar, { FilterState } from "@/components/product/ShopFilterSidebar";
import ShopMobileFilterDrawer from "@/components/product/ShopMobileFilterDrawer";
import CustomPromoBanner from "@/components/product/CustomPromoBanner";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { useDynamicProducts } from "@/lib/site-content";
import { formatPrice } from "@/lib/utils";

const ITEMS_PER_PAGE = 16;

interface ProductsClientPageProps {
  searchQuery?: string;
  urlCategory?: string;
}

export default function ProductsClientPage({
  searchQuery = "",
  urlCategory = "All",
}: ProductsClientPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeUrlCategory = searchParams?.get("category") ?? urlCategory;

  // Load real catalog products from CMS / fallback
  const { products } = useDynamicProducts();
  const allProducts = useMemo(() => {
    return products && products.length > 0 ? products : PRODUCTS_CATALOG;
  }, [products]);

  // Ordered standard categories list for consistent editorial layout
  const ALL_STANDARD_CATEGORIES = useMemo(
    () => [
      "All",
      "Business Cards",
      "Apparel & Uniforms",
      "Corporate Identity",
      "Corporate Gifting",
      "Marketing & Promotions",
      "Office & Stationery",
      "Stickers & Tags",
      "Office & Speciality Printing",
    ],
    []
  );

  // Unique categories derived directly from active product list in clean editorial order
  const categories = useMemo(() => {
    const presentCategories = new Set(allProducts.map((p) => p.category).filter(Boolean));
    const ordered = ALL_STANDARD_CATEGORIES.filter(
      (cat) => cat === "All" || presentCategories.has(cat)
    );
    // Append any extra dynamic categories from CMS not in standard list
    presentCategories.forEach((cat) => {
      if (!ordered.includes(cat)) {
        ordered.push(cat);
      }
    });
    return ordered;
  }, [allProducts, ALL_STANDARD_CATEGORIES]);

  // Compute category item counts
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: allProducts.length };
    for (const p of allProducts) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [allProducts]);

  // Maximum price in current catalog
  const maxAvailablePrice = useMemo(() => {
    return Math.max(...allProducts.map((p) => p.basePrice || 0), 2500);
  }, [allProducts]);

  // State Management
  const [filters, setFilters] = useState<FilterState>({
    category: activeUrlCategory,
    maxPrice: Number.POSITIVE_INFINITY,
    customizerType: "all",
    moqType: "all",
    badgeFilter: "all",
  });
  const [previousUrlCategory, setPreviousUrlCategory] = useState(activeUrlCategory);

  if (activeUrlCategory !== previousUrlCategory) {
    setPreviousUrlCategory(activeUrlCategory);
    setFilters((prev) => ({ ...prev, category: activeUrlCategory }));
  }

  const [sort, setSort] = useState<SortOption>("featured");
  const [gridColumns, setGridColumns] = useState<3 | 4>(4);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const filtersForDisplay = {
    ...filters,
    maxPrice: Math.min(filters.maxPrice, maxAvailablePrice),
  };

  // Compute active filter count (excluding defaults)
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== "All") count++;
    if (filters.maxPrice < maxAvailablePrice) count++;
    if (filters.customizerType !== "all") count++;
    return count;
  }, [filters, maxAvailablePrice]);

  // Reset all filters to default
  const handleClearAllFilters = useCallback(() => {
    setFilters({
      category: "All",
      maxPrice: Number.POSITIVE_INFINITY,
      customizerType: "all",
      moqType: "all",
      badgeFilter: "all",
    });
    setVisibleCount(ITEMS_PER_PAGE);
  }, []);

  // Category selection handler (instant client-side update with zero page or hero reloading)
  const handleSelectCategory = useCallback(
    (cat: string) => {
      setFilters((prev) => ({ ...prev, category: cat }));
      setVisibleCount(ITEMS_PER_PAGE);

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (cat === "All") {
          params.delete("category");
        } else {
          params.set("category", cat);
        }
        const newQuery = params.toString();
        window.history.replaceState(null, "", `/products${newQuery ? `?${newQuery}` : ""}`);
      }
    },
    []
  );

  const handleFilterChange = useCallback(
    (nextFilters: FilterState) => {
      setFilters((prev) => ({
        ...nextFilters,
        maxPrice:
          prev.maxPrice === Number.POSITIVE_INFINITY &&
          nextFilters.maxPrice === maxAvailablePrice
            ? Number.POSITIVE_INFINITY
            : nextFilters.maxPrice,
      }));
    },
    [maxAvailablePrice]
  );

  // Sync state if user clicks browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("category") || "All";
      setFilters((prev) => ({ ...prev, category: cat }));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Filter & Sort Pipeline
  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // Category filter
    if (filters.category !== "All") {
      list = list.filter((p) => p.category === filters.category);
    }

    // Price cap filter
    list = list.filter((p) => (p.basePrice ?? 0) <= filters.maxPrice);

    // Customizer / format type filter
    if (filters.customizerType !== "all") {
      list = list.filter((p) => p.customizerType === filters.customizerType);
    }

    // MOQ filter
    if (filters.moqType === "single") {
      list = list.filter((p) => (p.moq ?? 1) === 1);
    } else if (filters.moqType === "bulk") {
      list = list.filter((p) => (p.moq ?? 1) > 1);
    }

    // Badge filter
    if (filters.badgeFilter === "New") {
      list = list.filter((p) => p.isNew);
    } else if (filters.badgeFilter === "Opening Sale") {
      list = list.filter((p) => p.badge?.toLowerCase().includes("opening sale"));
    }

    // Sorting
    if (sort === "price-asc") {
      list.sort((a, b) => (a.basePrice ?? 0) - (b.basePrice ?? 0));
    } else if (sort === "price-desc") {
      list.sort((a, b) => (b.basePrice ?? 0) - (a.basePrice ?? 0));
    } else if (sort === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "newest") {
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else if (sort === "featured") {
      list.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
    }

    return list;
  }, [allProducts, searchQuery, filters, sort]);

  // Paginated product subset
  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  const hasMoreProducts = visibleCount < filteredProducts.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  return (
    <div className="w-full min-h-screen bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)]">
      
      {/* 1. HERO BANNER (LEFT) & CATEGORY CARDS (RIGHT) SIDE-BY-SIDE */}
      <section
        className="w-full bg-[color:var(--cw-paper3)] border-b border-[color:var(--cw-line)] select-none py-3 sm:py-4 lg:py-6"
        aria-label="Shop hero banner and categories"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
            {/* Complete Left: Shop Hero Banner */}
            <div className="w-full lg:col-span-7 lg:h-full flex flex-col justify-center">
              <ShopHero />
            </div>

            {/* Complete Right: Category Cards 3x3 Grid */}
            <div className="w-full lg:col-span-5 lg:h-full flex flex-col justify-center">
              <ShopCategoryNav
                categories={categories}
                activeCategory={filters.category}
                onSelectCategory={handleSelectCategory}
                categoryCounts={categoryCounts}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN CATALOGUE LAYOUT (CONTAINER) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        
        {/* Search Banner when searching */}
        {searchQuery && (
          <div className="mb-6 p-4 rounded-2xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] flex items-center justify-between">
            <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843]">
              Showing results for:{" "}
              <span className="font-bold text-[color:var(--cw-ink)]">&ldquo;{searchQuery}&rdquo;</span>
            </p>
            <button
              onClick={() => router.replace("/products")}
              className="text-xs font-mono text-[#777168] hover:text-[color:var(--cw-ink)] underline cursor-pointer"
            >
              Clear search
            </button>
          </div>
        )}

        {/* TOOLBAR: Title, Count, Sort & Mobile Filters */}
        <ShopToolbar
          categoryTitle={filters.category}
          totalCount={filteredProducts.length}
          currentSort={sort}
          onSortChange={setSort}
          gridColumns={gridColumns}
          onGridColumnsChange={setGridColumns}
          onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
          activeFilterCount={activeFilterCount}
        />

        {/* ACTIVE FILTER CHIPS BAR */}
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6 pb-2">
            <span className="font-mono text-xs text-[#777168] mr-1">
              Active:
            </span>

            {/* Category Chip */}
            {filters.category !== "All" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-dm-sans text-xs font-medium shadow-xs">
                <span>{filters.category}</span>
                <button
                  onClick={() => handleSelectCategory("All")}
                  className="hover:text-[color:var(--cw-lime)] cursor-pointer"
                  aria-label="Remove category filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {/* Price Chip */}
            {filters.maxPrice < maxAvailablePrice && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-dm-sans text-xs font-medium shadow-xs">
                <span>Under {formatPrice(filters.maxPrice)}</span>
                <button
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      maxPrice: Number.POSITIVE_INFINITY,
                    }))
                  }
                  className="hover:text-[color:var(--cw-lime)] cursor-pointer"
                  aria-label="Remove price cap filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {/* Customizer Format Chip */}
            {filters.customizerType !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-dm-sans text-xs font-medium shadow-xs">
                <span>Format: {filters.customizerType}</span>
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, customizerType: "all" }))
                  }
                  className="hover:text-[color:var(--cw-lime)] cursor-pointer"
                  aria-label="Remove format filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {/* MOQ Chip */}
            {filters.moqType !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-dm-sans text-xs font-medium shadow-xs">
                <span>{filters.moqType === "single" ? "Single Piece" : "Bulk Runs"}</span>
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, moqType: "all" }))
                  }
                  className="hover:text-[color:var(--cw-lime)] cursor-pointer"
                  aria-label="Remove order type filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {/* Badge Chip */}
            {filters.badgeFilter !== "all" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-dm-sans text-xs font-bold shadow-xs">
                <span>{filters.badgeFilter}</span>
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, badgeFilter: "all" }))
                  }
                  className="hover:text-[#4A4843] cursor-pointer"
                  aria-label="Remove badge filter"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {/* Clear All Link */}
            <button
              onClick={handleClearAllFilters}
              className="text-xs font-dm-sans font-bold text-[color:var(--cw-ink)] hover:underline cursor-pointer ml-1"
            >
              Reset all
            </button>
          </div>
        )}

        {/* 4. MAIN TWO-COLUMN LAYOUT: SIDEBAR + PRODUCT GRID */}
        <div className="grid lg:grid-cols-[210px_1fr] xl:grid-cols-[220px_1fr] gap-6 lg:gap-8 items-start">
          
          {/* DESKTOP FILTER SIDEBAR */}
          <div className="hidden lg:block sticky top-20">
            <ShopFilterSidebar
              categories={categories}
              filters={filtersForDisplay}
              onFilterChange={handleFilterChange}
              onClearAll={handleClearAllFilters}
              maxAvailablePrice={maxAvailablePrice}
              categoryCounts={categoryCounts}
              activeFilterCount={activeFilterCount}
            />
          </div>

          {/* PRODUCT GRID CONTAINER */}
          <div className="w-full">
            {filteredProducts.length === 0 ? (
              /* EMPTY FILTER RESULTS STATE */
              <div className="bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto my-8 shadow-xs">
                <div className="w-14 h-14 bg-[#ECE4D6] rounded-2xl flex items-center justify-center mx-auto mb-4 text-[color:var(--cw-ink)]">
                  <PackageSearch size={28} />
                </div>
                <h3 className="font-anton uppercase text-xl sm:text-2xl text-[color:var(--cw-ink)] mb-2">
                  NO MATCHING PRODUCTS
                </h3>
                <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] mb-6 max-w-sm mx-auto leading-relaxed">
                  We couldn&rsquo;t find any products matching your selected filter criteria. Try adjusting your price cap or clearing selected filters.
                </p>
                <button
                  onClick={handleClearAllFilters}
                  className="inline-flex items-center gap-2 bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] hover:bg-[#252522] font-dm-sans font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs active:scale-97"
                >
                  <RotateCcw size={14} />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              /* PRODUCT GRID */
              <div className="space-y-10">
                <div
                  className={`grid grid-cols-2 ${
                    gridColumns === 3
                      ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3"
                      : "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  } gap-3 sm:gap-4 lg:gap-5`}
                >
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* LOAD MORE CONTROL */}
                {hasMoreProducts && (
                  <div className="flex flex-col items-center justify-center pt-6 pb-2 text-center">
                    <p className="font-mono text-xs text-[#777168] mb-3">
                      Showing {displayedProducts.length} of {filteredProducts.length} items
                    </p>
                    <button
                      onClick={handleLoadMore}
                      className="inline-flex items-center gap-2 bg-[color:var(--cw-paper)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 font-dm-sans font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all cursor-pointer shadow-2xs active:scale-97"
                    >
                      <span>Load More Products</span>
                      <ChevronDown size={15} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* 5. CUSTOMISATION PROMOTIONAL BANNER */}
        <CustomPromoBanner />

      </div>

      {/* MOBILE FILTER BOTTOM SHEET DRAWER */}
      <ShopMobileFilterDrawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        categories={categories}
        filters={filtersForDisplay}
        onFilterChange={handleFilterChange}
        onClearAll={handleClearAllFilters}
        maxAvailablePrice={maxAvailablePrice}
        categoryCounts={categoryCounts}
        activeFilterCount={activeFilterCount}
        totalFilteredCount={filteredProducts.length}
      />

    </div>
  );
}
