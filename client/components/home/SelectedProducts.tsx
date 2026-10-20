"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { PRODUCTS_CATALOG } from "@/lib/products-catalog";

export default function SelectedProducts() {
  // Select 8 high-demand, diverse products from actual catalogue
  const featuredSlugs = [
    "visiting-card-300gsm",
    "custom-tshirt-round-neck",
    "20mm-polyester-lanyards",
    "custom-ceramic-mugs",
    "custom-stickers",
    "textured-visiting-cards",
    "xxl-pvc-id-cards",
    "hang-tags",
  ];

  const selectedProducts = featuredSlugs
    .map((slug) => PRODUCTS_CATALOG.find((p) => p.slug === slug))
    .filter(Boolean) as typeof PRODUCTS_CATALOG;

  // Fallback if slugs differ slightly
  const displayProducts =
    selectedProducts.length >= 6
      ? selectedProducts
      : PRODUCTS_CATALOG.slice(0, 8);

  return (
    <section
      id="selected-products"
      className="py-20 sm:py-28 bg-[#F5EFE4] text-[#211B2B] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="Selected custom products from our studio catalogue"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#E4DDEA] shadow-3xs mb-3.5">
              <Sparkles size={12} className="text-[#FF6B62]" />
              <span className="font-mono text-[11px] font-semibold text-[#655E6B] uppercase tracking-wider">
                Studio Selected
              </span>
            </div>

            <h2 className="font-anton uppercase tracking-tight text-3xl sm:text-4xl md:text-5xl text-[#211B2B] leading-[1.08]">
              POPULAR IN THE{" "}
              <span className="relative inline-block bg-[#FF6B62] px-3.5 py-0.5 rounded-[.14em] text-[#FFF8EE]">
                CATALOGUE
              </span>
            </h2>

            <p className="font-dm-sans text-xs sm:text-sm text-[#655E6B] mt-2.5 max-w-lg">
              Everyday favourites designed, printed, and quality-checked by our Bangalore studio.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-caveat text-xl sm:text-2xl text-[#655E6B] rotate-[-2deg] hidden sm:inline-block">
              all made to order ✦
            </span>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#211B2B] hover:bg-black text-[#FFF8EE] rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer shrink-0"
            >
              <span>Explore All Products</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Mobile View All CTA */}
        <div className="sm:hidden mt-8 text-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#211B2B] text-[#FFF8EE] rounded-xl text-xs font-semibold shadow-xs"
          >
            <span>Explore All Products</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
