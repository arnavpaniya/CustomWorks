"use client";

import React from "react";
import {
  Layers,
  CreditCard,
  Shirt,
  BadgeCheck,
  Megaphone,
  Gift,
  Tag,
  BookOpen,
  Printer,
  Sparkles,
} from "lucide-react";

interface CategoryNavProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  categoryCounts?: Record<string, number>;
}

// Map known catalog categories to appropriate Lucide icons
const CATEGORY_ICON_MAP: Record<string, React.ElementType> = {
  All: Layers,
  "Business Cards": CreditCard,
  "Apparel & Uniforms": Shirt,
  "Corporate Identity": BadgeCheck,
  "Corporate Gifting": Gift,
  "Marketing & Promotions": Megaphone,
  "Office & Stationery": BookOpen,
  "Stickers & Tags": Tag,
  "Office & Speciality Printing": Printer,
};

export default function ShopCategoryNav({
  categories,
  activeCategory,
  onSelectCategory,
  categoryCounts,
}: CategoryNavProps) {
  return (
    <nav
      className="w-full h-full flex flex-col justify-center select-none"
      aria-label="Shop categories navigation"
    >
      {/* 3x3 Category Grid (Zero clipping, perfectly fills beside hero banner) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5 h-full">
        {categories.map((category) => {
          const isActive = activeCategory === category;
          const Icon = CATEGORY_ICON_MAP[category] || Sparkles;
          const count = categoryCounts ? categoryCounts[category] : undefined;

          return (
            <button
              key={category}
              onClick={() => onSelectCategory(category)}
              role="tab"
              aria-selected={isActive}
              title={`${category}${typeof count === "number" ? ` (${count})` : ""}`}
              className={`group relative flex flex-col items-center justify-between p-1.5 sm:p-2 lg:p-2 rounded-2xl transition-all duration-200 cursor-pointer w-full min-h-[80px] sm:min-h-[86px] lg:min-h-[84px] h-full text-center focus-visible:outline-2 focus-visible:outline-[color:var(--cw-ink)] active:scale-97 ${
                isActive
                  ? "bg-[color:var(--cw-paper)] border-2 border-[color:var(--cw-lime)] shadow-[0_4px_16px_color-mix(in_srgb,var(--cw-lime)_35%,transparent),0_2px_6px_rgba(23,23,21,0.06)]"
                  : "bg-[color:var(--cw-paper)]/85 hover:bg-[color:var(--cw-paper)] border border-[color:var(--cw-line)] hover:border-[color:var(--cw-ink)]/30 shadow-[0_2px_6px_rgba(23,23,21,0.03)]"
              }`}
            >
              {/* Category Icon */}
              <div
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xl flex items-center justify-center shrink-0 mb-0.5 transition-colors ${
                  isActive
                    ? "bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)]"
                    : "bg-[#ECE4D6] text-[#4A4843] group-hover:text-[color:var(--cw-ink)] group-hover:bg-[#E5DBCB]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
              </div>

              {/* Category Label */}
              <span
                className={`font-dm-sans text-[10.5px] sm:text-[11px] xl:text-[11.5px] leading-[1.15] px-0.5 my-auto transition-colors break-words text-center ${
                  isActive
                    ? "font-bold text-[color:var(--cw-ink)]"
                    : "font-medium text-[#4A4843] group-hover:text-[color:var(--cw-ink)]"
                }`}
              >
                {category}
              </span>

              {/* Count Badge */}
              {typeof count === "number" && (
                <span className="font-mono text-[8.5px] sm:text-[9px] text-[#777168] mt-0.5 shrink-0">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
