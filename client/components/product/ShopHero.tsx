"use client";

import React, { memo } from "react";
import Image from "next/image";

function ShopHeroComponent() {
  return (
    <div
      id="shop-hero"
      className="relative w-full aspect-[1024/409] rounded-2xl sm:rounded-3xl border border-[#DED8CC] overflow-hidden bg-[#FBF7EF] shadow-[0_2px_10px_rgba(23,23,21,0.03)] h-full min-h-[170px] sm:min-h-[220px] lg:min-h-[270px] flex items-center justify-center select-none"
      aria-label="CustomWorks Shop Banner"
    >
      <Image
        src="/images/shop-hero-banner.png"
        alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
        fill
        priority
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 750px"
        className="object-contain w-full h-full select-none pointer-events-none"
      />
    </div>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
