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
      className="w-full bg-[#F5F0E6] py-6 sm:py-8 border-b border-[#DED8CC] select-none"
      aria-label="Shop categories navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal Category Rail / Grid */}
        <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 sm:pb-0 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 md:flex-wrap lg:grid lg:grid-cols-9">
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
                className={`group relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl transition-all duration-200 cursor-pointer shrink-0 w-[94px] sm:w-[104px] lg:w-auto h-[74px] sm:h-[82px] text-center focus-visible:outline-2 focus-visible:outline-[#171715] active:scale-97 ${
                  isActive
                    ? "bg-[#FBF7EF] border-2 border-[#C9FF00] shadow-[0_4px_16px_rgba(201,255,0,0.35),0_2px_6px_rgba(23,23,21,0.06)]"
                    : "bg-[#FBF7EF]/80 hover:bg-[#FBF7EF] border border-[#DED8CC] hover:border-[#171715]/30 shadow-[0_2px_8px_rgba(23,23,21,0.03)]"
                }`}
              >
                {/* Active Indicator Top Pill */}
                {isActive && (
                  <span className="absolute -top-1.5 px-1.5 py-0.2 bg-[#C9FF00] text-[#171715] font-mono text-[8px] font-bold uppercase rounded-full tracking-wider border border-[#171715]/10 shadow-xs">
                    ACTIVE
                  </span>
                )}

                {/* Category Icon */}
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center mb-1.5 transition-colors ${
                    isActive
                      ? "bg-[#C9FF00] text-[#171715]"
                      : "bg-[#ECE4D6] text-[#4A4843] group-hover:text-[#171715] group-hover:bg-[#E5DBCB]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                </div>

                {/* Category Label */}
                <span
                  className={`font-dm-sans text-[11px] sm:text-xs leading-tight line-clamp-1 transition-colors ${
                    isActive
                      ? "font-bold text-[#171715]"
                      : "font-medium text-[#4A4843] group-hover:text-[#171715]"
                  }`}
                >
                  {category}
                </span>

                {/* Count Badge if available */}
                {typeof count === "number" && (
                  <span className="font-mono text-[9px] text-[#777168] mt-0.5">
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
