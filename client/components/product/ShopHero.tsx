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
      <div className="relative w-full max-w-[880px] lg:max-w-[960px] xl:max-w-[1024px] mx-auto aspect-[1024/409] overflow-hidden bg-[#F5F0E6]">
        <Image
          src="/images/shop-hero-banner.png"
          alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1024px"
          className="object-contain w-full h-full select-none pointer-events-none"
        />
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
