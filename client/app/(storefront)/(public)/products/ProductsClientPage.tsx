"use client";

import { useState, useMemo } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { cn, formatPrice } from "@/lib/utils";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";
import { useDynamicProducts } from "@/lib/site-content";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "popular", label: "Most Popular" },
];

interface ProductsClientPageProps {
  searchQuery?: string;
  urlCategory?: string;
}

export default function ProductsClientPage({
  searchQuery = "",
  urlCategory = "All",
}: ProductsClientPageProps) {
  const { products } = useDynamicProducts();
  const allProducts = products.length > 0 ? products : PRODUCTS_CATALOG;

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(allProducts.map((p) => p.category)))];
  }, [allProducts]);

  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [sort, setSort] = useState("newest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceMax, setPriceMax] = useState(3000);

  const filtered = useMemo(() => {
    let list = [...allProducts];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (selectedCategory !== "All") list = list.filter((p) => p.category === selectedCategory);
    list = list.filter((p) => p.basePrice <= priceMax);
    if (sort === "price-asc") list.sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === "price-desc") list.sort((a, b) => b.basePrice - a.basePrice);
    else if (sort === "popular") list.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
    return list;
  }, [allProducts, searchQuery, selectedCategory, sort, priceMax]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-white relative">
      {/* Decorative Brand Orange Glow */}
      <div className="absolute top-[5%] right-[-5%] w-[40%] aspect-square rounded-full bg-brand-orange/5 blur-[100px] pointer-events-none" />

      {/* Page header */}
      <div className="mb-12 text-center sm:text-left">
        {searchQuery ? (
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3 py-1 rounded-full select-none">
              Search Results
            </span>
            <h1 className="text-4xl sm:text-6xl font-serif font-light text-brand-black mt-4 tracking-tight leading-none">
              &ldquo;{searchQuery}&rdquo;
              <span className="ml-3 text-lg font-sans font-medium text-zinc-400">
                ({filtered.length} items)
              </span>
            </h1>
          </div>
        ) : (
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3 py-1 rounded-full select-none">
              Catalog
            </span>
            <h1 className="text-4xl sm:text-6xl font-serif font-light text-brand-black mt-4 tracking-tight leading-none">
              Discover <span className="italic font-normal">All Prints</span>
            </h1>
          </div>
        )}
      </div>

      {/* Toolbar - Explicit border grid layout */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-y border-zinc-200/70 py-4 mb-10">
        {/* Category pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:overflow-visible md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border transition-all whitespace-nowrap shrink-0 cursor-pointer select-none",
                selectedCategory === cat
                  ? "bg-zinc-950 text-white border-zinc-950 shadow-2xs"
                  : "bg-transparent text-zinc-500 border-zinc-200 hover:border-zinc-950 hover:text-zinc-950",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort + Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 px-4 rounded-xl border border-zinc-200 text-[10px] font-black uppercase tracking-widest text-zinc-600 bg-white focus:outline-none focus:border-brand-black flex-1 md:flex-initial md:w-44 cursor-pointer"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          <Button
            onClick={() => setFilterOpen(!filterOpen)}
            className={cn(
              "h-10 px-4 rounded-xl border border-zinc-200 text-[10px] font-black uppercase tracking-widest gap-2 flex-1 md:flex-initial cursor-pointer transition-all",
              filterOpen 
                ? "bg-zinc-950 text-white border-zinc-950" 
                : "bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
            )}
          >
            <SlidersHorizontal size={12} className="stroke-[2.5]" />
            Filters
          </Button>
        </div>
      </div>

      {/* Filter drawer */}
      <AnimatePresence>
        {filterOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-8"
          >
            <div className="bg-zinc-50/40 border border-brand-border/60 rounded-2xl p-6 max-w-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Adjust Price Cap</h3>
                <button 
                  onClick={() => setFilterOpen(false)} 
                  aria-label="Close filters"
                  className="p-1 hover:bg-zinc-150 rounded-lg text-zinc-400 hover:text-brand-black transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-bold text-brand-black">Max Unit Price:</span>
                  <span className="text-sm font-black text-brand-orange">{formatPrice(priceMax)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3000}
                  step={50}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-brand-orange h-1 bg-zinc-200 rounded-lg cursor-pointer"
                  aria-label="Maximum price filter"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products grid */}
      {filtered.length === 0 ? (
        <div className="space-y-12 py-6">
          <div className="text-center py-10 bg-brand-surface rounded-3xl border border-brand-border px-6 max-w-xl mx-auto">
            <p className="text-brand-muted text-base mb-5">
              {searchQuery 
                ? `We couldn't find any products matching "${searchQuery}".` 
                : "No products found matching the selected filters."}
            </p>
            <Button 
              variant="outline" 
              onClick={() => { setSelectedCategory("All"); setPriceMax(3000); }}
              className="border-brand-border text-brand-black hover:bg-brand-surface hover:border-brand-black/20"
            >
              Clear filters
            </Button>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-xl font-black text-brand-black text-center sm:text-left">
              You might like these other products
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {[...PRODUCTS_CATALOG]
                .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
                .slice(0, 4)
                .map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))
              }
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
          layout
        >
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </motion.div>
      )}
    </div>
  );
}
