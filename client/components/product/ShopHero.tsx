"use client";

import React, { memo } from "react";
import Image from "next/image";

function ShopHeroComponent() {
  return (
    <section
      id="shop-hero"
      className="relative w-full bg-[#F5F0E6] select-none overflow-hidden"
      aria-label="CustomWorks Shop Banner"
    >
      {/* Compact responsive hero: controlled height so category cards and products stay easily visible above the fold */}
      <div className="w-full max-w-5xl lg:max-w-6xl mx-auto px-3 sm:px-6">
        <div className="relative w-full aspect-[1024/409] max-h-[240px] sm:max-h-[290px] md:max-h-[330px] lg:max-h-[350px] overflow-hidden bg-[#F5F0E6]">
          <Image
            src="/images/shop-hero-banner.png"
            alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1150px"
            className="object-contain w-full h-full select-none pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
