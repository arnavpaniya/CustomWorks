"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

interface CategoryTile {
  id: string;
  name: string;
  subtitle: string;
  href: string;
  image: string;
  accentBg: string;
  tagColor: string;
  tagText: string;
  spanClass: string;
  aspectClass: string;
}

const CATEGORIES: CategoryTile[] = [
  {
    id: "apparel",
    name: "Apparel & Uniforms",
    subtitle: "Custom tees, hoodies, and crew wear",
    href: "/products?category=Apparel%20%26%20Uniforms",
    image: "/images/corporate_apparel.webp",
    accentBg: "#FF6B62", // Coral
    tagColor: "#FFF8EE",
    tagText: "BIO-WASH COTTON",
    spanClass: "col-span-12 md:col-span-7",
    aspectClass: "aspect-[16/10] sm:aspect-[16/9]",
  },
  {
    id: "business-cards",
    name: "Business Cards",
    subtitle: "300–400 GSM matte & textured cardstocks",
    href: "/products?category=Business%20Cards",
    image: "/products/visiting-cards/visiting-card-1.webp",
    accentBg: "#FFD84D", // Sunflower
    tagColor: "#211B2B",
    tagText: "METRIC & MATTE",
    spanClass: "col-span-12 md:col-span-5",
    aspectClass: "aspect-[16/10] md:aspect-auto md:h-full",
  },
  {
    id: "corporate-identity",
    name: "Identity & Lanyards",
    subtitle: "Satin event lanyards & PVC ID cards",
    href: "/products?category=Corporate%20Identity",
    image: "/images/corporate-work/02-spectrum-labs-ieee-lanyards.webp",
    accentBg: "#B9F4D0", // Mint
    tagColor: "#211B2B",
    tagText: "EVENT ESSENTIALS",
    spanClass: "col-span-12 sm:col-span-6 md:col-span-4",
    aspectClass: "aspect-[4/3]",
  },
  {
    id: "corporate-gifting",
    name: "Corporate Gifting",
    subtitle: "Curated welcome sets & custom drinkware",
    href: "/products?category=Corporate%20Gifting",
    image: "/images/corporate_box.webp",
    accentBg: "#FFD5E5", // Blush
    tagColor: "#211B2B",
    tagText: "CURATED BOXES",
    spanClass: "col-span-12 sm:col-span-6 md:col-span-4",
    aspectClass: "aspect-[4/3]",
  },
  {
    id: "stickers-tags",
    name: "Stickers & Packaging",
    subtitle: "Die-cut labels & kraft garment tags",
    href: "/products?category=Stickers%20%26%20Tags",
    image: "/products/custom-stickers/custom_stickers_1.webp",
    accentBg: "#7353FF", // Electric Violet
    tagColor: "#FFF8EE",
    tagText: "DIE-CUT VINYL",
    spanClass: "col-span-12 md:col-span-4",
    aspectClass: "aspect-[4/3]",
  },
];

export default function CategoryGallery() {
  return (
    <section
      id="shop-by-category"
      className="py-12 sm:py-28 bg-[color:var(--cw-paper4)] text-[color:var(--cw-ink2)] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, var(--cw-glow-1) 0%, var(--cw-glow-2) 65%, var(--cw-glow-3) 100%)",
      }}
      aria-label="Shop merchandise by product category"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-16 gap-4">
          <div>
            <div className="sm:hidden mb-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#655E6B] bg-white/70 border border-[#DCD2C3] px-2.5 py-1 rounded-full">
                Curated Studio Categories
              </span>
            </div>
            <h2 className="font-anton uppercase tracking-tight text-3xl sm:text-4xl md:text-5xl text-[color:var(--cw-ink2)] leading-[1.08]">
              WHAT WOULD YOU LIKE TO{" "}
              <span className="relative inline-block bg-[color:var(--cw-yellow)] px-3.5 py-0.5 text-[color:var(--cw-ink2)]">
                MAKE?
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-caveat text-xl sm:text-2xl text-[#655E6B] rotate-[-2deg] hidden sm:inline-block">
              explore the catalogue ↘
            </span>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[color:var(--cw-ink2)] hover:bg-black text-[#FFF8EE] rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer shrink-0"
            >
              <span>All Products</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        {/* ── MOBILE VIEW (< sm): LUXURIOUS EDITORIAL HORIZONTAL SWIPE LOOKBOOK ── */}
        <div className="sm:hidden">
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-4 pt-1 -mx-4 px-4 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
            {CATEGORIES.map((cat, idx) => (
              <Link
                key={`m-${cat.id}`}
                href={cat.href}
                className="w-[280px] snap-center shrink-0 rounded-2xl overflow-hidden bg-white border border-[#DCD2C3] shadow-[0_8px_24px_rgba(33,27,43,0.08)] flex flex-col justify-between active:scale-[0.98] transition-transform"
              >
                {/* Category Imagery with Badge Overlay */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#FAF6EE]">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="280px"
                    className="object-cover object-center"
                  />
                  <div className="absolute top-2.5 left-2.5 z-10">
                    <span
                      className="inline-block px-2.5 py-0.5 text-[9px] font-mono font-bold tracking-wider rounded-full shadow-xs"
                      style={{ backgroundColor: cat.accentBg, color: cat.tagColor }}
                    >
                      {cat.tagText}
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5 z-10 bg-black/60 backdrop-blur-xs text-white font-mono text-[9px] px-2 py-0.5 rounded-full">
                    0{idx + 1} / 0{CATEGORIES.length}
                  </div>
                </div>

                {/* Bottom Content Card Info */}
                <div className="p-4 flex items-center justify-between gap-3 bg-white border-t border-[#DCD2C3]/60">
                  <div className="min-w-0">
                    <h3 className="font-dm-sans text-base font-bold text-[color:var(--cw-ink2)] leading-snug truncate">
                      {cat.name}
                    </h3>
                    <p className="font-dm-sans text-[11px] text-[#655E6B] mt-0.5 truncate">
                      {cat.subtitle}
                    </p>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-[color:var(--cw-ink2)] text-[#FFF8EE] flex items-center justify-center shrink-0 shadow-xs">
                    <ArrowUpRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 px-1 text-[11px] font-mono text-[#655E6B]">
            <span>← Swipe categories →</span>
            <span className="font-bold text-[color:var(--cw-ink2)]">{CATEGORIES.length} collections</span>
          </div>
        </div>

        {/* ── LAPTOP & DESKTOP VIEW (≥ sm): EXACT BENTO GRID (PRESERVED UNTOUCHED) ── */}
        <div className="hidden sm:grid grid-cols-12 gap-4 sm:gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              className={`${cat.spanClass} group relative rounded-3xl overflow-hidden bg-white border border-[#DCD2C3] shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between`}
            >
              {/* Category Imagery */}
              <div className={`relative w-full ${cat.aspectClass} overflow-hidden bg-[#FAF6EE]`}>
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Bottom Content Card Info */}
              <div className="p-5 sm:p-6 flex items-center justify-between gap-4 bg-white z-10 border-t border-[#DCD2C3]/60">
                <div>
                  <div
                    className="inline-block px-2.5 py-0.5 text-[9px] font-mono font-bold tracking-wider mb-2 rounded-full"
                    style={{ backgroundColor: cat.accentBg, color: cat.tagColor }}
                  >
                    {cat.tagText}
                  </div>
                  <h3 className="font-dm-sans text-lg sm:text-xl font-bold text-[color:var(--cw-ink2)] group-hover:text-[#7353FF] transition-colors leading-snug">
                    {cat.name}
                  </h3>
                  <p className="font-dm-sans text-xs text-[#655E6B] mt-0.5 font-normal">
                    {cat.subtitle}
                  </p>
                </div>

                <div className="w-10 h-10 rounded-full bg-[#FFF8EE] group-hover:bg-[color:var(--cw-ink2)] group-hover:text-[#FFF8EE] flex items-center justify-center shrink-0 transition-all duration-200 text-[color:var(--cw-ink2)] shadow-xs">
                  <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
