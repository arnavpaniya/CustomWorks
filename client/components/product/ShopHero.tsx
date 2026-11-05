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
      <div className="relative w-full aspect-[1024/409] sm:aspect-[1024/380] md:aspect-[1024/340] lg:aspect-[1024/230] xl:aspect-[1024/200] max-h-[250px] sm:max-h-[290px] lg:max-h-[260px] xl:max-h-[290px] overflow-hidden bg-[#F5F0E6]">
        <Image
          src="/images/shop-hero-banner.png"
          alt="CustomWorks Shop — Everyday essentials, custom made for expressions, teams and brands. More than merch."
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_45%] w-full h-full select-none pointer-events-none"
        />
      </div>
    </section>
  );
}

const ShopHero = memo(ShopHeroComponent);
export default ShopHero;
