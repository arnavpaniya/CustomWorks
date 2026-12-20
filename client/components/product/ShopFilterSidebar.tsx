"use client";

import React from "react";
import { X, RotateCcw } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export interface FilterState {
  category: string;
  maxPrice: number;
  customizerType: string;
  moqType: "all" | "single" | "bulk";
  badgeFilter: string;
}

interface ShopFilterSidebarProps {
  categories: string[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onClearAll: () => void;
  maxAvailablePrice: number;
  categoryCounts: Record<string, number>;
  activeFilterCount: number;
}

export const CUSTOMIZER_TYPES = [
  { value: "all", label: "All Formats" },
  { value: "apparel", label: "Apparel & Garments" },
  { value: "business-cards", label: "Business Card Tiers" },
  { value: "standard-tiers", label: "Bulk Tier Pricing" },
  { value: "email-quote-only", label: "Custom Studio Quotes" },
];

export default function ShopFilterSidebar({
  categories,
  filters,
  onFilterChange,
  onClearAll,
  maxAvailablePrice,
  categoryCounts,
  activeFilterCount,
}: ShopFilterSidebarProps) {
  return (
    <aside
      className="w-full bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] rounded-2xl p-4 sm:p-5 select-none shadow-[0_4px_16px_rgba(23,23,21,0.03)]"
      aria-label="Filter catalogue products"
    >
      {/* Header with Clear All */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[color:var(--cw-line)]">
        <h3 className="font-anton uppercase tracking-wide text-base text-[color:var(--cw-ink)]">
          FILTERS
        </h3>
        {activeFilterCount > 0 && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[11px] font-dm-sans font-semibold text-[#777168] hover:text-[color:var(--cw-ink)] transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            <span>Reset All</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        
        {/* GROUP 1: CATEGORY SELECTION */}
        <div>
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] mb-2.5">
            Category
          </h4>
          <div className="space-y-1">
            {categories.map((cat) => {
              const isSelected = filters.category === cat;
              const count = categoryCounts[cat] ?? 0;

              return (
                <button
                  key={cat}
                  onClick={() =>
                    onFilterChange({ ...filters, category: cat })
                  }
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-dm-sans transition-colors cursor-pointer text-left ${
                    isSelected
                      ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-bold"
                      : "text-[#4A4843] hover:bg-[#ECE4D6]/70 hover:text-[color:var(--cw-ink)] font-normal"
                  }`}
                >
                  <span className="truncate pr-2">{cat}</span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isSelected ? "text-[color:var(--cw-lime)]" : "text-[#777168]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* GROUP 2: PRICE RANGE */}
        <div className="pt-4 border-t border-[color:var(--cw-line)]">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)]">
              Max Price Cap
            </h4>
            <span className="font-mono text-xs font-bold text-[color:var(--cw-ink)] bg-[#ECE4D6] px-2 py-0.5 rounded">
              {formatPrice(filters.maxPrice)}
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={maxAvailablePrice}
            step={25}
            value={filters.maxPrice}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                maxPrice: Number(e.target.value),
              })
            }
            className="w-full accent-[color:var(--cw-ink)] h-1.5 bg-[color:var(--cw-line)] rounded-lg cursor-pointer"
            aria-label="Max price range filter"
          />

          <div className="flex items-center justify-between text-[10px] font-mono text-[#777168] mt-1.5">
            <span>₹1</span>
            <span>{formatPrice(maxAvailablePrice)}</span>
          </div>
        </div>

        {/* GROUP 3: PRODUCTION FORMAT */}
        <div className="pt-4 border-t border-[color:var(--cw-line)]">
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] mb-2">
            Production Format
          </h4>
          <select
            value={filters.customizerType}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                customizerType: e.target.value,
              })
            }
            className="w-full bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/40 text-[color:var(--cw-ink)] font-dm-sans text-xs rounded-xl px-2.5 py-2 cursor-pointer focus:outline-none"
            aria-label="Filter by production format"
          >
            {CUSTOMIZER_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

      </div>
    </aside>
  );
}
