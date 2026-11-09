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
      {/* On mobile: edge-to-edge full width (px-0). On laptop/desktop: expands to match category nav and product catalog layout (max-w-7xl 2xl:max-w-[1440px]) */}
      <div className="w-full max-w-7xl 2xl:max-w-[1440px] mx-auto px-0 sm:px-6 lg:px-8">
        <div className="relative w-full aspect-[1024/409] overflow-hidden bg-[#F5F0E6]">
          <Image
            src="/images/shop-hero-banner.png"
            alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 100vw, 1440px"
            className="object-contain w-full h-full select-none pointer-events-none"
          />
        </div>
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
