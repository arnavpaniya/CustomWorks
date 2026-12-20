"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, RotateCcw, Check } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { FilterState, CUSTOMIZER_TYPES } from "./ShopFilterSidebar";

interface ShopMobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onClearAll: () => void;
  maxAvailablePrice: number;
  categoryCounts: Record<string, number>;
  activeFilterCount: number;
  totalFilteredCount: number;
}

export default function ShopMobileFilterDrawer({
  isOpen,
  onClose,
  categories,
  filters,
  onFilterChange,
  onClearAll,
  maxAvailablePrice,
  categoryCounts,
  activeFilterCount,
  totalFilteredCount,
}: ShopMobileFilterDrawerProps) {
  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[color:var(--cw-ink)]/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-Up Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="relative w-full max-h-[85vh] bg-[color:var(--cw-paper)] rounded-t-3xl border-t border-[color:var(--cw-line)] shadow-[0_-12px_36px_rgba(23,23,21,0.2)] flex flex-col overflow-hidden z-10"
            role="dialog"
            aria-modal="true"
            aria-label="Catalogue Filters"
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1 bg-[color:var(--cw-line)] rounded-full mx-auto mt-3 mb-1" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[color:var(--cw-line)]">
              <div className="flex items-center gap-2">
                <h3 className="font-anton uppercase text-lg text-[color:var(--cw-ink)]">
                  FILTERS
                </h3>
                {activeFilterCount > 0 && (
                  <span className="h-5 px-2 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-mono font-bold text-[10px] flex items-center justify-center border border-[color:var(--cw-ink)]/10">
                    {activeFilterCount} active
                  </span>
                )}
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-[#ECE4D6] text-[#777168] hover:text-[color:var(--cw-ink)] transition-colors cursor-pointer"
                aria-label="Close filter drawer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Filter Body */}
            <div className="p-5 overflow-y-auto space-y-6">
              
              {/* CATEGORIES */}
              <div>
                <h4 className="font-dm-sans text-xs font-bold uppercase tracking-wider text-[color:var(--cw-ink)] mb-2.5">
                  Category
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const isSelected = filters.category === cat;
                    const count = categoryCounts[cat] ?? 0;

                    return (
                      <button
                        key={cat}
                        onClick={() =>
                          onFilterChange({ ...filters, category: cat })
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-dm-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] font-bold"
                            : "bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] text-[#4A4843]"
                        }`}
                      >
                        <span>{cat}</span>
                        <span
                          className={`font-mono text-[10px] ${
                            isSelected ? "text-[color:var(--cw-lime)]" : "text-[#777168]"
                          }`}
                        >
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PRICE CAP */}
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
                  className="w-full accent-[color:var(--cw-ink)] h-2 bg-[color:var(--cw-line)] rounded-lg cursor-pointer"
                  aria-label="Max price range filter"
                />

                <div className="flex items-center justify-between text-[10px] font-mono text-[#777168] mt-1.5">
                  <span>₹1</span>
                  <span>{formatPrice(maxAvailablePrice)}</span>
                </div>
              </div>

              {/* PRODUCTION FORMAT */}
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
                  className="w-full bg-[color:var(--cw-paper2)] border border-[color:var(--cw-line)] text-[color:var(--cw-ink)] font-dm-sans text-xs rounded-xl px-3 py-2.5 cursor-pointer"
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

            {/* Sticky Sheet Footer */}
            <div className="p-4 bg-[color:var(--cw-paper)] border-t border-[color:var(--cw-line)] flex items-center gap-3">
              <button
                onClick={onClearAll}
                className="w-1/3 py-3 rounded-xl border border-[color:var(--cw-line)] hover:bg-[#ECE4D6] text-[color:var(--cw-ink)] font-dm-sans font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-97"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>

              <button
                onClick={onClose}
                className="w-2/3 py-3 rounded-xl bg-[color:var(--cw-ink)] hover:bg-[#252522] text-[color:var(--cw-paper)] font-dm-sans font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-97 shadow-sm"
              >
                <Check size={14} className="text-[color:var(--cw-lime)]" />
                <span>Show {totalFilteredCount} Products</span>
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
