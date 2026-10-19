"use client";

import React, { memo } from "react";
import Image from "next/image";

function ShopHeroComponent() {
  return (
    <section
      id="shop-hero"
      className="relative w-full bg-[#F5F0E6] pt-4 pb-3 sm:pt-6 sm:pb-5 lg:pt-8 lg:pb-6 select-none"
      aria-label="CustomWorks Shop Banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative w-full aspect-[1024/409] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#DED8CC] shadow-[0_4px_24px_rgba(23,23,21,0.05)] bg-[#F5F0E6]">
          <Image
            src="/images/shop-hero-banner.png"
            alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 95vw, 1280px"
            className="object-cover object-center w-full h-full select-none pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
