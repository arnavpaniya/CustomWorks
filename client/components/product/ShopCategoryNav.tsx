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
      className="w-full bg-[#F5F0E6] py-4 sm:py-5 lg:py-3.5 xl:py-4 border-b border-[#DED8CC] select-none"
      aria-label="Shop categories navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Responsive Category Grid: 3 cols on mobile, 5 on tablet, 9 on desktop (Zero chipping, no horizontal cutoffs) */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 sm:gap-2.5">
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
                className={`group relative flex flex-col items-center justify-between p-2 sm:p-2.5 lg:p-2 xl:p-2.5 rounded-2xl transition-all duration-200 cursor-pointer w-full min-h-[96px] sm:min-h-[102px] lg:min-h-[92px] xl:min-h-[100px] h-full text-center focus-visible:outline-2 focus-visible:outline-[#171715] active:scale-97 ${
                  isActive
                    ? "bg-[#FBF7EF] border-2 border-[#C9FF00] shadow-[0_4px_16px_rgba(201,255,0,0.35),0_2px_6px_rgba(23,23,21,0.06)]"
                    : "bg-[#FBF7EF]/85 hover:bg-[#FBF7EF] border border-[#DED8CC] hover:border-[#171715]/30 shadow-[0_2px_6px_rgba(23,23,21,0.03)]"
                }`}
              >
                {/* Category Icon */}
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 mb-1 transition-colors ${
                    isActive
                      ? "bg-[#C9FF00] text-[#171715]"
                      : "bg-[#ECE4D6] text-[#4A4843] group-hover:text-[#171715] group-hover:bg-[#E5DBCB]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                </div>

                {/* Category Label (clean wrapping, no clipping or chipping off) */}
                <span
                  className={`font-dm-sans text-[10.5px] sm:text-[11px] xl:text-[12px] leading-[1.2] px-0.5 my-auto transition-colors break-words text-center ${
                    isActive
                      ? "font-bold text-[#171715]"
                      : "font-medium text-[#4A4843] group-hover:text-[#171715]"
                  }`}
                >
                  {category}
                </span>

                {/* Count Badge */}
                {typeof count === "number" && (
                  <span className="font-mono text-[9px] sm:text-[9.5px] text-[#777168] mt-0.5 shrink-0">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
