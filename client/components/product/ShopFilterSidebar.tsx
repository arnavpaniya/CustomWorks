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
      className="w-full bg-[#FBF7EF] border border-[#DED8CC] rounded-2xl p-4 sm:p-5 select-none shadow-[0_4px_16px_rgba(23,23,21,0.03)]"
      aria-label="Filter catalogue products"
    >
      {/* Header with Clear All */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#DED8CC]">
        <h3 className="font-anton uppercase tracking-wide text-base text-[#171715]">
          FILTERS
        </h3>
        {activeFilterCount > 0 && (
          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[11px] font-dm-sans font-semibold text-[#777168] hover:text-[#171715] transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            <span>Reset All</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        
        {/* GROUP 1: CATEGORY SELECTION */}
        <div>
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] mb-2.5">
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
                      ? "bg-[#171715] text-[#FBF7EF] font-bold"
                      : "text-[#4A4843] hover:bg-[#ECE4D6]/70 hover:text-[#171715] font-normal"
                  }`}
                >
                  <span className="truncate pr-2">{cat}</span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isSelected ? "text-[#C9FF00]" : "text-[#777168]"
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
        <div className="pt-4 border-t border-[#DED8CC]">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715]">
              Max Price Cap
            </h4>
            <span className="font-mono text-xs font-bold text-[#171715] bg-[#ECE4D6] px-2 py-0.5 rounded">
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
            className="w-full accent-[#171715] h-1.5 bg-[#DED8CC] rounded-lg cursor-pointer"
            aria-label="Max price range filter"
          />

          <div className="flex items-center justify-between text-[10px] font-mono text-[#777168] mt-1.5">
            <span>₹1</span>
            <span>{formatPrice(maxAvailablePrice)}</span>
          </div>
        </div>

        {/* GROUP 3: MINIMUM ORDER QUANTITY (MOQ) */}
        <div className="pt-4 border-t border-[#DED8CC]">
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] mb-2.5">
            Order Type
          </h4>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { value: "all", label: "All Runs" },
              { value: "single", label: "Single Piece" },
              { value: "bulk", label: "Bulk Runs" },
            ].map((item) => {
              const isSelected = filters.moqType === item.value;
              return (
                <button
                  key={item.value}
                  onClick={() =>
                    onFilterChange({
                      ...filters,
                      moqType: item.value as "all" | "single" | "bulk",
                    })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-dm-sans transition-all text-center cursor-pointer ${
                    isSelected
                      ? "bg-[#171715] text-[#FBF7EF] font-bold shadow-xs"
                      : "bg-[#FAF5EA] border border-[#DED8CC] text-[#4A4843] hover:text-[#171715]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* GROUP 4: PRODUCTION FORMAT */}
        <div className="pt-4 border-t border-[#DED8CC]">
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] mb-2">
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
            className="w-full bg-[#FAF5EA] border border-[#DED8CC] hover:border-[#171715]/40 text-[#171715] font-dm-sans text-xs rounded-xl px-2.5 py-2 cursor-pointer focus:outline-none"
            aria-label="Filter by production format"
          >
            {CUSTOMIZER_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* GROUP 5: PROMOTIONAL BADGES */}
        <div className="pt-4 border-t border-[#DED8CC]">
          <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[#171715] mb-2">
            Special Tags
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "all", label: "All Tags" },
              { value: "Opening Sale", label: "Opening Sale" },
              { value: "New", label: "New Releases" },
            ].map((b) => {
              const isSelected = filters.badgeFilter === b.value;
              return (
                <button
                  key={b.value}
                  onClick={() =>
                    onFilterChange({ ...filters, badgeFilter: b.value })
                  }
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#C9FF00] text-[#171715] font-bold border border-[#171715]/15"
                      : "bg-[#FAF5EA] border border-[#DED8CC] text-[#777168] hover:text-[#171715]"
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </aside>
  );
}
