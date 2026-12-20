"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function AboutHeroVisual() {
  const reduced = useReducedMotion();

  return (
    <div className="relative w-full max-w-[520px] mx-auto flex items-center justify-center select-none py-6 lg:py-0">
      {/* Top Studio Handwritten Annotation with Curved Sketched Arrow */}
      <div className="absolute -top-7 xs:-top-9 left-2 sm:left-6 z-30 flex items-center gap-1.5 sm:gap-2 font-caveat text-xl xs:text-2xl lg:text-[1.75rem] text-[color:var(--cw-ink)] rotate-[-4deg] pointer-events-none">
        <span>from screen to physical object</span>
        <svg viewBox="0 0 45 28" fill="none" className="w-7 sm:w-9 h-4 sm:h-5 text-[color:var(--cw-ink)] overflow-visible">
          <path d="M 4 22 C 16 22, 28 14, 38 6 M 28 4 L 39 6 L 35 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Main Studio Specimen Board */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: 1.5 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[400px] xs:max-w-[440px] lg:max-w-[460px] bg-[#FAF5EB] p-3 xs:p-4 rounded-2xl sm:rounded-3xl border-2 border-[#D8CEBA] shadow-[0_26px_56px_rgba(23,23,21,0.13),0_8px_20px_rgba(23,23,21,0.06)] group hover:rotate-0 transition-transform duration-500"
      >
        {/* Frosted Studio Masking Tape at Top */}
        <div className="absolute -top-3 sm:-top-3.5 left-1/2 -translate-x-1/2 w-20 sm:w-28 h-5 sm:h-6 bg-[#FAF4E6]/90 backdrop-blur-[1px] border-t border-b border-[#E2D8BF] rotate-[-1deg] shadow-[0_2px_4px_rgba(0,0,0,0.06)] pointer-events-none z-30" />

        {/* Top Header inside Specimen Board */}
        <div className="flex items-center justify-between pb-2.5 xs:pb-3 border-b border-[#E5DCB] text-[color:var(--cw-ink)]">
          <div className="flex items-center gap-1.5 font-mono text-[8.5px] xs:text-[9.5px] font-bold tracking-[.18em] uppercase text-[color:var(--cw-ink)]/70">
            <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-ink)]" />
            <span>STUDIO SPECIMEN // 01</span>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-mono text-[8px] xs:text-[9px] font-bold tracking-wider uppercase border border-[color:var(--cw-ink)]/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-ink)] animate-pulse" />
            <span>IN-HOUSE CRAFT</span>
          </div>
        </div>

        {/* Central Physical Photo Showcase */}
        <div className="relative mt-2.5 xs:mt-3 aspect-[1.3] w-full rounded-xl overflow-hidden bg-[#EAE2D2] border border-[#DDD3BF]">
          <Image
            src="/images/corporate-work/01-nail-of-tales-business-cards.webp"
            alt="Physical print proof specimen"
            fill
            sizes="(max-width: 640px) 85vw, 420px"
            priority
            className="object-cover group-hover:scale-105 transition-transform duration-700"
          />

          {/* Cinematic Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 pointer-events-none" />

          {/* Registration Mark Crosshair */}
          <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-white/80 backdrop-blur-sm border border-black/20 flex items-center justify-center font-mono text-[8px] text-black/70 pointer-events-none">
            +
          </div>

          {/* Floating Live Badge inside Photo */}
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[color:var(--cw-ink)]/85 backdrop-blur-md text-[color:var(--cw-paper)] border border-white/15">
            <Sparkles size={11} className="text-[color:var(--cw-lime)]" />
            <span className="font-mono text-[8px] xs:text-[9px] tracking-wider uppercase font-semibold">
              FOIL STAMP & EMBOSS PROOF
            </span>
          </div>
        </div>

        {/* Micro Spec Pills */}
        <div className="pt-3 flex flex-wrap gap-1.5 xs:gap-2">
          {["APPAREL", "DRINKWARE", "STATIONERY", "PACKAGING"].map((spec) => (
            <span
              key={spec}
              className="font-mono text-[8px] xs:text-[9px] font-semibold tracking-wider uppercase bg-[#EFE9DC] text-[#4A4843] px-2 py-0.5 rounded border border-[#DFD6C4]"
            >
              {spec}
            </span>
          ))}
        </div>

        {/* Board Editorial Footer */}
        <div className="pt-2.5 mt-2 border-t border-[#EAE1D0] flex items-center justify-between text-[color:var(--cw-ink)]/60 font-mono text-[7.5px] xs:text-[8.5px] tracking-widest uppercase">
          <span>NO MINIMUMS ON SELECT ITEMS</span>
          <span>BENGALURU, KA</span>
        </div>
      </motion.div>

      {/* Layered Merchandise Cutout 1: Dad Cap at Top-Right */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -15, rotate: 2 }}
        animate={{ opacity: 1, y: 0, rotate: 7 }}
        whileHover={reduced ? undefined : { scale: 1.06, rotate: 10, y: -4 }}
        transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -top-6 xs:-top-8 -right-3 xs:-right-6 lg:-right-8 w-[125px] xs:w-[145px] lg:w-[165px] z-20 pointer-events-auto cursor-pointer"
      >
        <div className="relative aspect-square w-full drop-shadow-[0_16px_22px_rgba(0,0,0,0.26)]">
          <Image
            src="/images/hero/cap-v2.webp"
            alt="Custom embroidered dad cap"
            fill
            sizes="165px"
            className="object-contain"
          />
        </div>
      </motion.div>

      {/* Layered Merchandise Cutout 2: Insulated Water Bottle on Left */}
      <motion.div
        initial={reduced ? false : { opacity: 0, x: -20, rotate: -6 }}
        animate={{ opacity: 1, x: 0, rotate: -12 }}
        whileHover={reduced ? undefined : { scale: 1.06, rotate: -8, y: -4 }}
        transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[28%] -left-6 xs:-left-8 lg:-left-12 w-[110px] xs:w-[125px] lg:w-[145px] z-30 pointer-events-auto cursor-pointer"
      >
        <div className="relative aspect-square w-full drop-shadow-[0_20px_28px_rgba(0,0,0,0.34)]">
          <Image
            src="/images/hero/bottle_cutout-v2.webp"
            alt="Custom printed insulated explorer bottle"
            fill
            sizes="145px"
            className="object-contain"
          />
        </div>
      </motion.div>

      {/* Layered Merchandise Cutout 3: Organic Canvas Tote Bag at Bottom-Right */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20, rotate: 3 }}
        animate={{ opacity: 1, y: 0, rotate: 9 }}
        whileHover={reduced ? undefined : { scale: 1.05, rotate: 6, y: -4 }}
        transition={{ duration: 0.65, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-6 xs:-bottom-8 -right-4 xs:-right-6 lg:-right-8 w-[155px] xs:w-[180px] lg:w-[205px] z-30 pointer-events-auto cursor-pointer"
      >
        <div className="relative aspect-square w-full drop-shadow-[0_18px_26px_rgba(0,0,0,0.28)]">
          <Image
            src="/images/hero/tote-v2.webp"
            alt="Custom screenprinted canvas tote bag"
            fill
            sizes="205px"
            className="object-contain"
          />
        </div>
      </motion.div>

      {/* Layered Accent 4: Die-Cut Slapped Sticker */}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.8, rotate: 5 }}
        animate={{ opacity: 1, scale: 1, rotate: 16 }}
        whileHover={reduced ? undefined : { scale: 1.12, rotate: 20 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className="absolute bottom-[28%] left-[22%] xs:left-[24%] w-[72px] xs:w-[84px] z-30 pointer-events-auto cursor-pointer"
      >
        <div className="relative aspect-square w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.24)]">
          <Image
            src="/images/hero/sticker.webp"
            alt="Custom peel sticker"
            fill
            sizes="84px"
            className="object-contain"
          />
        </div>
      </motion.div>
    </div>
  );
}
