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
      {/* Full-bleed edge-to-edge across all screen sizes with zero side space */}
      <div className="relative w-full aspect-[1024/409] overflow-hidden bg-[#F5F0E6]">
        <Image
          src="/images/shop-hero-banner.png"
          alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
          fill
          priority
          sizes="100vw"
          className="object-cover w-full h-full select-none pointer-events-none"
        />
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
