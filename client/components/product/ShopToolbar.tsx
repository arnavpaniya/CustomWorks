"use client";

import React from "react";
import { SlidersHorizontal, ChevronDown, LayoutGrid, Grid3X3 } from "lucide-react";

export type SortOption = "featured" | "newest" | "price-asc" | "price-desc" | "name-asc";

export interface SortItem {
  value: SortOption;
  label: string;
}

export const SORT_ITEMS: SortItem[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

interface ShopToolbarProps {
  categoryTitle: string;
  totalCount: number;
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
  gridColumns: 3 | 4;
  onGridColumnsChange: (cols: 3 | 4) => void;
  onOpenMobileFilters: () => void;
  activeFilterCount: number;
}

export default function ShopToolbar({
  categoryTitle,
  totalCount,
  currentSort,
  onSortChange,
  gridColumns,
  onGridColumnsChange,
  onOpenMobileFilters,
  activeFilterCount,
}: ShopToolbarProps) {
  return (
    <div
      id="catalogue"
      className="w-full bg-[color:var(--cw-paper3)] py-4 sm:py-5 mb-6 border-b border-[color:var(--cw-line)] select-none"
    >
      <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        
        {/* LEFT: Category Headline & Result Count */}
        <div className="flex items-baseline gap-2.5">
          <h1 className="font-anton uppercase tracking-wide text-2xl sm:text-3xl text-[color:var(--cw-ink)] leading-none">
            {categoryTitle === "All" ? "ALL PRODUCTS" : categoryTitle}
          </h1>
          <span className="font-mono text-xs sm:text-sm text-[#777168] font-medium">
            ({totalCount} {totalCount === 1 ? "item" : "items"})
          </span>
        </div>

        {/* RIGHT: Sort Dropdown + Grid Toggle + Mobile Filter Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 justify-between md:justify-end w-full md:w-auto">
          
          {/* Mobile Filter Button (visible below lg) */}
          <button
            onClick={onOpenMobileFilters}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 text-[color:var(--cw-ink)] font-dm-sans font-semibold text-xs transition-colors cursor-pointer active:scale-97"
            aria-label={`Open filters. ${activeFilterCount} filters currently active.`}
          >
            <SlidersHorizontal size={14} className="stroke-[2.2]" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="h-4.5 px-1.5 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-mono font-bold text-[10px] flex items-center justify-center border border-[color:var(--cw-ink)]/10">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Control */}
          <div className="relative flex items-center">
            <label htmlFor="shop-sort-select" className="sr-only">
              Sort catalogue products
            </label>
            <div className="relative inline-flex items-center">
              <select
                id="shop-sort-select"
                value={currentSort}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="appearance-none bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 text-[color:var(--cw-ink)] font-dm-sans font-medium text-xs sm:text-sm rounded-xl pl-3.5 pr-8 py-2 sm:py-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[color:var(--cw-ink)]/20 shadow-xs"
              >
                {SORT_ITEMS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 text-[#777168]"
              />
            </div>
          </div>

          {/* Desktop Grid Columns Toggle (3 vs 4) */}
          <div className="hidden xl:flex items-center bg-[#ECE4D6] p-0.5 rounded-xl border border-[color:var(--cw-line)]">
            <button
              onClick={() => onGridColumnsChange(3)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                gridColumns === 3
                  ? "bg-[color:var(--cw-paper)] text-[color:var(--cw-ink)] shadow-xs"
                  : "text-[#777168] hover:text-[color:var(--cw-ink)]"
              }`}
              title="3 Columns (Spacious View)"
              aria-label="3 Columns View"
            >
              <Grid3X3 size={15} />
            </button>
            <button
              onClick={() => onGridColumnsChange(4)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                gridColumns === 4
                  ? "bg-[color:var(--cw-paper)] text-[color:var(--cw-ink)] shadow-xs"
                  : "text-[#777168] hover:text-[color:var(--cw-ink)]"
              }`}
              title="4 Columns (Compact View)"
              aria-label="4 Columns View"
            >
              <LayoutGrid size={15} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
