"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";

export default function ShopHero() {
  const shouldReduceMotion = useReducedMotion();

  const handleScrollToCatalogue = (e: React.MouseEvent) => {
    e.preventDefault();
    const elem = document.getElementById("catalogue");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      className="relative w-full bg-[#F5F0E6] text-[#171715] pt-10 pb-12 sm:pt-14 sm:pb-16 md:pt-16 md:pb-20 border-b border-[#DED8CC] overflow-hidden select-none"
      aria-label="Shop Custom Merchandise Header"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 70% 60% at 50% 40%, #FAF5EA 0%, #F5F0E6 70%, #ECE4D6 100%)",
      }}
    >
      {/* Background subtle graphic dots pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            "radial-gradient(#171715 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-8 lg:gap-12 items-center">
          
          {/* LEFT: EDITORIAL TYPOGRAPHY & BRAND STATEMENT */}
          <div className="text-left max-w-2xl">
            {/* Supporting Eyebrow Annotation */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="inline-flex items-center gap-2 mb-3 sm:mb-4"
            >
              <span className="font-anton uppercase tracking-wider text-xs sm:text-sm bg-[#171715] text-[#FBF7EF] px-2.5 py-1 rounded-md shadow-xs">
                MORE THAN MERCH
              </span>
              <span className="font-caveat text-base sm:text-lg text-[#171715] font-semibold hidden xs:inline-block">
                crafted to be kept &middot; studio grade
              </span>
            </motion.div>

            {/* Main Bold Display Heading: SHOP */}
            <motion.h1
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
              className="font-anton uppercase text-[#171715] tracking-tight leading-[0.92] text-[clamp(4.2rem,11vw,8.5rem)]"
            >
              SHOP
            </motion.h1>

            {/* Supporting Editorial Description */}
            <motion.p
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
              className="font-dm-sans text-sm sm:text-base md:text-lg text-[#4A4843] mt-3 sm:mt-4 max-w-lg leading-relaxed font-normal"
            >
              Everyday essentials, custom made for expressions, teams and brands.
              From single prototypes to full corporate runs.
            </motion.p>

            {/* CTA & Hand-drawn arrow */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: "easeOut" }}
              className="mt-6 sm:mt-8 flex items-center gap-4 flex-wrap"
            >
              <button
                onClick={handleScrollToCatalogue}
                className="inline-flex items-center gap-2.5 bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm px-5 py-3 rounded-xl border border-[#171715]/10 shadow-[0_4px_16px_rgba(201,255,0,0.4)] transition-all duration-200 cursor-pointer active:scale-97"
              >
                <span>Explore Products</span>
                <ArrowDown size={15} className="stroke-[2.5]" />
              </button>

              <div className="flex items-center gap-1.5 font-caveat text-base sm:text-lg text-[#4A4843] select-none">
                <svg
                  viewBox="0 0 32 18"
                  fill="none"
                  className="w-6 h-4 text-[#171715] shrink-0 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 9 C 10 9, 20 5, 28 3 M 20 1 L 29 3 L 26 9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>38 customizable formats ready to produce</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: ART-DIRECTED PRODUCT COLLAGE (REAL ASSETS) */}
          <div className="relative w-full h-[220px] sm:h-[260px] lg:h-[290px] hidden sm:flex items-center justify-center lg:justify-end">
            {/* Ambient Back Glow */}
            <div className="absolute w-[320px] h-[320px] rounded-full bg-[#C9FF00]/15 blur-3xl pointer-events-none -z-0" />

            {/* Layer 1: Left Tilted Visiting Card / Stationery */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, rotate: -12 }}
              animate={{ opacity: 1, scale: 1, rotate: -6 }}
              transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
              className="absolute left-4 lg:left-8 top-6 w-[150px] lg:w-[175px] aspect-4/3 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] p-2 shadow-[0_12px_28px_rgba(23,23,21,0.08)] z-10 group hover:rotate-0 transition-transform duration-300"
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#EAE4D9]">
                <Image
                  src="/products/visiting-cards/visiting-card-1.webp"
                  alt="Custom visiting cards"
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              </div>
              <span className="absolute -top-2 -left-2 bg-[#171715] text-[#FBF7EF] text-[8px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                350 GSM Card
              </span>
            </motion.div>

            {/* Layer 2: Center Hero Apparel Showcase */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: "easeOut" }}
              className="relative w-[180px] lg:w-[210px] aspect-square rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] p-2.5 shadow-[0_16px_36px_rgba(23,23,21,0.12)] z-20 hover:scale-103 transition-transform duration-300"
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#EAE4D9]">
                <Image
                  src="/images/corporate-work/05-custom-black-tshirts.webp"
                  alt="Custom team apparel"
                  fill
                  priority
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-2.5 right-3 bg-[#C9FF00] text-[#171715] text-[9px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm border border-[#171715]/10">
                100% Bio-Wash Cotton
              </div>
            </motion.div>

            {/* Layer 3: Right Tilted Drinkware / Merch */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, rotate: 12 }}
              animate={{ opacity: 1, scale: 1, rotate: 6 }}
              transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
              className="absolute right-2 lg:right-4 bottom-4 w-[140px] lg:w-[165px] aspect-4/3 rounded-2xl bg-[#FBF7EF] border border-[#DED8CC] p-2 shadow-[0_12px_28px_rgba(23,23,21,0.08)] z-15 group hover:rotate-0 transition-transform duration-300"
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#EAE4D9]">
                <Image
                  src="/images/footer/thumb-3-corporate_drinkware.webp"
                  alt="Custom ceramic mugs and bottles"
                  fill
                  sizes="170px"
                  className="object-cover"
                />
              </div>
              <span className="absolute -bottom-2 -left-2 bg-[#FBF7EF] border border-[#DED8CC] text-[#171715] text-[8px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs">
                Laser Engraved
              </span>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
}
