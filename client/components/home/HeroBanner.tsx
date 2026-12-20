"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";

/* ─────────────────────────────────────────────────────────────
   HAND-DRAWN EDITORIAL DETAILS & ORGANIC SVG ANNOTATIONS
────────────────────────────────────────────────────────────── */

/**
 * Organic Orange-Red Oval Loop with Tactile Double-Pass & Energy Accent Ticks
 * Encompasses “THAT?” seamlessly without detaching closing quote or crossing glyphs
 */
const OrangeRedLoop = ({
  reducedMotion = false,
  isReady = true,
}: {
  reducedMotion?: boolean;
  isReady?: boolean;
}) => (
  <svg
    viewBox="0 0 320 140"
    fill="none"
    className="absolute -left-1.5 xs:-left-2 sm:-left-8 md:-left-10 -right-4 xs:-right-5 sm:-right-8 md:-right-10 -inset-y-2.5 xs:-inset-y-3 sm:-inset-y-4 md:-inset-y-5 w-[calc(100%+22px)] xs:w-[calc(100%+28px)] sm:w-[calc(100%+64px)] md:w-[calc(100%+80px)] h-[calc(100%+20px)] xs:h-[calc(100%+24px)] sm:h-[calc(100%+36px)] md:h-[calc(100%+44px)] pointer-events-none overflow-visible z-10"
    aria-hidden="true"
  >
    {/* First fluid grease-pencil loop pass with wide perimeter clearance */}
    <motion.path
      d="M 20 70 C 16 26, 120 10, 185 12 C 255 14, 308 32, 305 72 C 302 112, 225 128, 145 126 C 65 124, 14 110, 16 68 C 19 28, 130 12, 205 14"
      stroke="#FF5B40"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
      animate={isReady ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: reducedMotion ? 0 : 0.85 }}
    />
    {/* Second energetic sketchy return pass for tactile studio depth */}
    <motion.path
      d="M 24 78 C 20 36, 108 20, 192 20 C 250 22, 298 40, 294 76 C 288 106, 205 120, 130 118 C 55 116, 24 100, 22 72"
      stroke="#FF5B40"
      strokeWidth="2.2"
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
      animate={isReady ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0 }}
      transition={{ duration: 0.55, ease: "easeOut", delay: reducedMotion ? 0 : 1.1 }}
    />
    {/* Two energetic flick strokes at top-right of loop */}
    <motion.path
      d="M 260 16 L 282 4 M 272 22 L 292 10"
      stroke="#FF5B40"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
      transition={{ duration: 0.3, delay: reducedMotion ? 0 : 1.35 }}
    />
  </svg>
);

/**
 * Electric Lime Highlighter Stroke with Organic Rough Edges
 * Free of artificial strikethrough lines cutting into text
 */
const LimeHighlighterStroke = ({
  children,
  reducedMotion = false,
  isReady = true,
}: {
  children: React.ReactNode;
  reducedMotion?: boolean;
  isReady?: boolean;
}) => (
  <span className="relative inline-block px-3 sm:px-5 md:px-6 py-1 sm:py-1.5 select-none my-0.5">
    {/* Electric Lime Marker Swath with subtle paper texture skew and soft bevel */}
    <motion.span
      initial={reducedMotion ? false : { scaleX: 0 }}
      animate={isReady ? { scaleX: 1 } : { scaleX: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.35 }}
      style={{ originX: 0 }}
      className="absolute inset-0 bg-[color:var(--cw-lime)] -skew-y-0.5 rounded-sm shadow-[0_4px_20px_color-mix(in_srgb,var(--cw-lime)_45%,transparent)]"
    />
    {/* Subtle organic highlighter framing marks at the corners */}
    <svg
      viewBox="0 0 540 70"
      fill="none"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      aria-hidden="true"
    >
      {/* Top and bottom subtle pencil guide lines that do NOT cross the text */}
      <motion.path
        d="M -10 2 Q 270 0, 550 3"
        stroke="#171715"
        strokeWidth="1.2"
        opacity="0.4"
        strokeLinecap="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.5 }}
      />
      <motion.path
        d="M -8 68 Q 270 70, 552 67"
        stroke="#171715"
        strokeWidth="1.2"
        opacity="0.4"
        strokeLinecap="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.55 }}
      />
    </svg>
    <motion.span
      initial={reducedMotion ? false : { scale: 0.98 }}
      animate={isReady ? { scale: 1 } : { scale: 0.98 }}
      transition={{ duration: 0.45, delay: reducedMotion ? 0 : 0.5, ease: "easeOut" }}
      className="relative z-10 block text-[color:var(--cw-ink)]"
    >
      {children}
    </motion.span>
  </span>
);

/**
 * Hand-Drawn Sketch Arrow beneath "into" (Desktop locked)
 * Curves rightward pointing directly into "WHERE DID"
 */
const DownwardConnectorArrow = ({
  reducedMotion = false,
  isReady = true,
}: {
  reducedMotion?: boolean;
  isReady?: boolean;
}) => (
  <svg
    viewBox="0 0 75 55"
    fill="none"
    className="w-6 xs:w-7 sm:w-10 md:w-11 h-4.5 xs:h-5 sm:h-7 md:h-8 overflow-visible pointer-events-none mt-0.5"
    aria-hidden="true"
  >
    <motion.path
      d="M 12 4 C 10 24, 26 38, 62 34"
      stroke="#171715"
      strokeWidth="2.4"
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
      transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.55 }}
    />
    <motion.path
      d="M 48 24 L 62 34 L 48 42"
      stroke="#171715"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
      transition={{ duration: 0.25, delay: reducedMotion ? 0 : 0.75 }}
    />
  </svg>
);

/**
 * Hand-Drawn Horizontal Connector Arrow (Mobile into ──►)
 * Points horizontally right directly into "WHERE DID"
 */
const HorizontalIntoArrow = ({
  reducedMotion = false,
  isReady = true,
}: {
  reducedMotion?: boolean;
  isReady?: boolean;
}) => (
  <svg
    viewBox="0 0 44 20"
    fill="none"
    className="w-7 xs:w-8 h-3.5 xs:h-4 text-[color:var(--cw-ink)] shrink-0 overflow-visible"
    aria-hidden="true"
  >
    <motion.path
      d="M 2 10 C 12 8, 24 12, 38 10"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
      transition={{ duration: 0.4, delay: reducedMotion ? 0 : 0.55 }}
    />
    <motion.path
      d="M 28 4 L 39 10 L 28 16"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reducedMotion ? false : { pathLength: 0 }}
      animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
      transition={{ duration: 0.25, delay: reducedMotion ? 0 : 0.75 }}
    />
  </svg>
);

/**
 * Print Studio Registration Crosshair Mark
 */
const StudioRegistrationMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 28 28" fill="none" className={`pointer-events-none ${className}`} aria-hidden="true">
    <circle cx="14" cy="14" r="8" stroke="#171715" strokeWidth="1.3" opacity="0.6" />
    <path d="M 14 2 L 14 26 M 2 14 L 26 14" stroke="#171715" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
  </svg>
);

/* ─────────────────────────────────────────────────────────────
   MAIN HERO COMPONENT
────────────────────────────────────────────────────────────── */

export default function HeroBanner() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { content } = useSiteContent();

  // Synchronize entrance animations with preloader completion so animations play in full view
  const [isReady, setIsReady] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !!(window as unknown as { __cw_preloader_done?: boolean }).__cw_preloader_done;
  });

  React.useEffect(() => {
    if (isReady) return;

    const onExit = () => setIsReady(true);
    window.addEventListener("cw_preloader_exit", onExit);

    // Safety fallback timeout in case event is missed or preloader is skipped
    const timeout = setTimeout(() => setIsReady(true), 6500);

    return () => {
      window.removeEventListener("cw_preloader_exit", onExit);
      clearTimeout(timeout);
    };
  }, [isReady]);

  return (
    <section
      id="home-hero"
      className="relative w-full min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] select-none -mt-[64px] sm:-mt-[72px] lg:-mt-[80px] pt-[72px] sm:pt-[84px] lg:pt-[96px] pb-5 xs:pb-7 sm:pb-12 md:pb-16 px-4 sm:px-8 md:px-12"
      aria-label="CustomWorks Creative Merch Campaign"
    >
      {/* ─────────────────────────────────────────────────────────────
          1. BACKGROUND TEXTURE LAYERS (SEAMLESS VIEWPORT FIT)
      ────────────────────────────────────────────────────────────── */}

      {/* Mobile Background: Portrait Texture */}
      <div className="absolute inset-0 md:hidden z-0 pointer-events-none select-none">
        <Image
          src="/images/hero/hero-bg-mobile.jpg"
          alt="CustomWorks Studio Background Mobile"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 0vw"
          className="object-cover object-center"
        />
      </div>

      {/* Desktop & Tablet Background: Landscape Texture */}
      <div className="absolute inset-0 hidden md:block z-0 pointer-events-none select-none">
        <Image
          src="/images/hero/hero-bg-desktop.jpg"
          alt="CustomWorks Studio Background Desktop"
          fill
          priority
          sizes="(min-width: 768px) 100vw, 0vw"
          className="object-cover object-center"
        />
      </div>

      {/* Christmas: same background with the splashes in red, green and gold (shown only during the season) */}
      <div aria-hidden="true" className="cw-xmas-hero-bg absolute inset-0 z-0 pointer-events-none select-none" />

      {/* ─────────────────────────────────────────────────────────────
          2. PRODUCT CUTOUTS (TACTILE FLAT-LAY PLACEMENT ENTRANCE)
      ────────────────────────────────────────────────────────────── */}

      {/* A. Upper-Left: Custom Dad Cap (Floats higher with enlarged presence above T-shirt) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: -24, x: -16, rotate: -8 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: -4 } : { opacity: 0, scale: 0.94, y: -24, x: -16, rotate: -8 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-3 sm:top-4 md:top-5 lg:top-6 xl:top-7 left-2 sm:left-3 md:left-5 lg:left-7 xl:left-8 w-[155px] sm:w-[185px] md:w-[215px] lg:w-[245px] xl:w-[275px] z-12 select-none pointer-events-none hidden sm:block transform-gpu"
      >
        <Image
          src="/images/hero/cap-v2.webp"
          alt="Custom Embroidered Cap"
          width={500}
          height={500}
          loading="eager"
          className="w-full h-auto object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.24)] drop-shadow-[0_4px_10px_rgba(0,0,0,0.12)]"
        />
      </motion.div>

      {/* B. Mid-Left: Custom Cream Crewneck T-Shirt (Enlarged main hero piece, tilted toward the left) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.05, y: -20, x: -20, rotate: -2 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: -5 } : { opacity: 0, scale: 1.05, y: -20, x: -20, rotate: -2 }}
        transition={{ duration: 0.85, delay: shouldReduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-[20%] sm:top-[21%] md:top-[21%] lg:top-[22%] xl:top-[22%] -left-10 sm:-left-8 md:-left-6 lg:-left-4 xl:-left-2 w-[285px] sm:w-[310px] md:w-[375px] lg:w-[435px] xl:w-[485px] z-10 select-none pointer-events-none hidden sm:block transform-gpu"
      >
        <div className="relative w-full h-auto">
          <Image
            src="/images/hero/tshirt-v2.webp"
            alt="Custom Printed T-Shirt"
            width={500}
            height={500}
            loading="eager"
            className="w-full h-auto object-contain drop-shadow-[0_22px_40px_rgba(0,0,0,0.26)] drop-shadow-[0_6px_14px_rgba(0,0,0,0.14)]"
          />

          {/* Die-Cut Peel Sticker: Slapped at the bottom-left corner of the T-shirt with further enlarged size, shifted lower */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.4, y: 15, rotate: -12 }}
            animate={isReady ? { opacity: 1, scale: 1, y: 0, rotate: 10 } : { opacity: 0, scale: 0.4, y: 15, rotate: -12 }}
            transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.42, type: "spring", stiffness: 240, damping: 16 }}
            className="absolute bottom-[1%] sm:bottom-[2%] md:bottom-[2%] lg:bottom-[3%] xl:bottom-[3%] left-[4%] sm:left-[6%] md:left-[6%] lg:left-[7%] xl:left-[7%] w-[105px] sm:w-[130px] md:w-[155px] lg:w-[185px] xl:w-[210px] z-15 select-none pointer-events-none transform-gpu"
          >
            <Image
              src="/images/hero/sticker.webp"
              alt="Hackathon Die-Cut Custom Sticker"
              width={400}
              height={320}
              loading="eager"
              className="w-full h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.28)] drop-shadow-[0_4px_8px_rgba(0,0,0,0.14)] hover:rotate-6 transition-transform"
            />
          </motion.div>
        </div>
      </motion.div>

      {/* C. Lower-Left: Custom Insulated Water Bottle (Enlarged substantially, shifted slightly lower and rightward with softened rightward tilt) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 30, x: -20, rotate: 8 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: 16 } : { opacity: 0, scale: 0.95, y: 30, x: -20, rotate: 8 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-4 sm:-bottom-5 md:-bottom-6 lg:-bottom-7 xl:-bottom-8 left-10 sm:left-14 md:left-20 lg:left-28 xl:left-36 w-[195px] sm:w-[255px] md:w-[300px] lg:w-[340px] xl:w-[385px] z-13 select-none pointer-events-none hidden sm:block transform-gpu"
      >
        <Image
          src="/images/hero/bottle_cutout-v2.webp"
          alt="Custom Insulated Water Bottle"
          width={500}
          height={500}
          loading="eager"
          className="w-full h-auto object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.30)] drop-shadow-[0_8px_18px_rgba(0,0,0,0.18)]"
        />
      </motion.div>

      {/* E. Upper-Right: Kraft Spiral Notebook (Desktop & Tablet only — hidden on mobile to free up space) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.08, y: -28, x: 30, rotate: 22 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: 16 } : { opacity: 0, scale: 1.08, y: -28, x: 30, rotate: 22 }}
        transition={{ duration: 0.85, delay: shouldReduceMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -top-5 xs:-top-6 sm:-top-3 lg:top-0 xl:top-2 -right-5 xs:-right-6 sm:-right-3 lg:right-1 xl:right-4 w-[145px] xs:w-[170px] sm:w-[280px] md:w-[360px] lg:w-[430px] xl:w-[480px] z-10 select-none pointer-events-none hidden sm:block transform-gpu"
      >
        <Image
          src="/images/hero/notebook.webp"
          alt="Custom Spiral Notebook"
          width={500}
          height={500}
          loading="eager"
          className="w-full h-auto object-contain drop-shadow-[0_20px_36px_rgba(0,0,0,0.25)] drop-shadow-[0_6px_14px_rgba(0,0,0,0.14)]"
        />
      </motion.div>

      {/* F. Lower-Right: Screenprinted Canvas Tote Bag (Desktop locked) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 40, x: 30, rotate: -10 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: -6 } : { opacity: 0, scale: 0.95, y: 40, x: 30, rotate: -10 }}
        transition={{ duration: 0.85, delay: shouldReduceMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="absolute sm:-bottom-6 lg:bottom-[-2%] sm:-right-3 lg:right-1 xl:right-4 sm:w-[310px] md:w-[400px] lg:w-[480px] xl:w-[540px] z-10 select-none pointer-events-none hidden sm:block transform-gpu"
      >
        <Image
          src="/images/hero/tote-v2.webp"
          alt="Screenprinted Canvas Tote"
          width={500}
          height={500}
          loading="eager"
          className="w-full h-auto object-contain drop-shadow-[0_22px_40px_rgba(0,0,0,0.25)] drop-shadow-[0_7px_16px_rgba(0,0,0,0.16)]"
        />
      </motion.div>

      {/* ── MOBILE MERCHANDISE SHOWCASE (Curated Flat-Lay Architecture, Cleared from CTA & Free of Collisions) ── */}

      {/* 1. Mobile Cream Crewneck T-Shirt (Clean Left-Side Anchor) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9, y: 30, x: -25, rotate: 2 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, x: 0, rotate: 3 } : { opacity: 0, scale: 0.9, y: 30, x: -25, rotate: 2 }}
        transition={{ duration: 0.85, delay: shouldReduceMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="sm:hidden absolute -bottom-6 xs:-bottom-4 -left-16 xs:-left-20 w-[240px] xs:w-[280px] z-10 select-none pointer-events-none transform-gpu"
      >
        <Image
          src="/images/hero/tshirt-v2.webp"
          alt="Custom Printed T-Shirt"
          width={500}
          height={500}
          loading="eager"
          sizes="(max-width: 640px) 280px, 0px"
          className="w-full h-auto object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.36)]"
        />
      </motion.div>


      {/* 3. Mobile Custom Insulated Water Bottle (Shifted further right, top tilted slightly left, size enlarged) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85, x: 30, y: 15, rotate: -12 }}
        animate={isReady ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: -7 } : { opacity: 0, scale: 0.85, x: 30, y: 15, rotate: -12 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="sm:hidden absolute top-[36%] xs:top-[38%] -right-28 xs:-right-32 w-[280px] xs:w-[335px] z-10 select-none pointer-events-none transform-gpu"
      >
        <Image
          src="/images/hero/bottle_cutout-v2.webp"
          alt="Custom Insulated Water Bottle"
          width={500}
          height={500}
          loading="eager"
          sizes="(max-width: 640px) 335px, 0px"
          className="w-full h-auto object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.44)]"
        />
      </motion.div>

      {/* 4. Mobile Lower-Left: Kraft Spiral Notebook (Tucked higher with dedicated depth, eliminating collision) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85, x: -30, y: 25, rotate: -22 }}
        animate={isReady ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: -16 } : { opacity: 0, scale: 0.85, x: -30, y: 25, rotate: -22 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="sm:hidden absolute bottom-[90px] xs:bottom-[105px] -left-18 xs:-left-22 w-[210px] xs:w-[250px] z-9 select-none pointer-events-none transform-gpu"
      >
        <Image
          src="/images/hero/notebook.webp"
          alt="Custom Spiral Notebook"
          width={500}
          height={500}
          loading="eager"
          sizes="(max-width: 640px) 250px, 0px"
          className="w-full h-auto object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.36)]"
        />
      </motion.div>

      {/* 5. Mobile Lower-Right: Screenprinted Canvas Tote Bag (Enlarged, Tilted outwards to the right) */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.85, x: 30, y: 25, rotate: 20 }}
        animate={isReady ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: 13 } : { opacity: 0, scale: 0.85, x: 30, y: 25, rotate: 20 }}
        transition={{ duration: 0.8, delay: shouldReduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="sm:hidden absolute bottom-[60px] xs:bottom-[70px] -right-16 xs:-right-20 w-[280px] xs:w-[335px] z-10 select-none pointer-events-none transform-gpu"
      >
        <Image
          src="/images/hero/tote.webp"
          alt="Screenprinted Canvas Tote"
          width={500}
          height={500}
          loading="eager"
          sizes="(max-width: 640px) 335px, 0px"
          className="w-full h-auto object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.36)]"
        />
      </motion.div>



      {/* G. Studio Taped Paper Note: Desktop locked */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.7, y: 22, rotate: 8 }}
        animate={isReady ? { opacity: 1, scale: 1, y: 0, rotate: 4 } : { opacity: 0, scale: 0.7, y: 22, rotate: 8 }}
        transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.5, type: "spring", stiffness: 240, damping: 15 }}
        className="absolute sm:bottom-7 md:bottom-9 lg:bottom-11 sm:right-[12%] md:right-[14%] lg:right-[16%] xl:right-[18%] z-15 hidden md:block select-none pointer-events-none"
      >
        <div className="relative w-32 sm:w-36 md:w-40 bg-[#EDE4D0] px-3.5 pt-4 pb-3 rounded-[2px] border border-[#D5C9AE] shadow-[0_12px_24px_rgba(0,0,0,0.16),0_3px_8px_rgba(0,0,0,0.08)] font-caveat text-[color:var(--cw-ink)]">
          {/* Frosted Translucent Masking Tape at Top */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-14 sm:w-16 h-5 bg-[#FAF4E6]/80 backdrop-blur-[1px] border-t border-b border-[#E2D8BF]/60 rotate-1 shadow-[0_2px_4px_rgba(0,0,0,0.05)] pointer-events-none" />

          {/* Paper Texture Lighting Gradient */}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/[0.04] via-transparent to-white/40 pointer-events-none rounded-[2px]" />

          <div className="relative z-10">
            <div className="flex items-start justify-between">
              <p className="font-extrabold text-lg sm:text-xl md:text-2xl leading-[0.95] tracking-tight uppercase">
                YOUR<br />IDEA.
              </p>
              {/* Hand-drawn circled smiley face */}
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border-[1.8px] border-[color:var(--cw-ink)] flex items-center justify-center -rotate-12 shrink-0 ml-1">
                <span className="font-bold text-xs sm:text-sm leading-none">:&#41;</span>
              </div>
            </div>

            <div className="mt-1">
              <p className="font-extrabold text-lg sm:text-xl md:text-2xl leading-[0.95] tracking-tight uppercase">
                OUR<br />PRINT.
              </p>
              {/* Energetic orange accent line */}
              <div className="w-12 h-1 bg-[#FF5B40] rounded-full mt-1 -rotate-1 opacity-90" />
            </div>

            {/* Tiny registration crosshair at the bottom right */}
            <div className="flex justify-end mt-1 text-[color:var(--cw-ink)]/60 text-xs font-mono">
              <span>+</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          3. EDITORIAL CENTER HERO CONTENT (CENTERED ALIGNMENT)
      ────────────────────────────────────────────────────────────── */}
      <div className="relative z-20 w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center px-4 sm:px-6 md:px-8 pb-28 xs:pb-32 sm:pb-0">


        {/* ── LINE 1: "+ We turn +" (CENTERED WITH STUDIO MARGIN NOTE) ── */}
        <div className="relative flex items-center justify-center">
          <div className="overflow-hidden py-1">
            <motion.div
              initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
              animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
              transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-center gap-3 sm:gap-5"
            >
              {/* Left registration mark */}
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0, rotate: -90, opacity: 0 }}
                animate={isReady ? { scale: 1, rotate: 0, opacity: 0.6 } : { scale: 0, rotate: -90, opacity: 0 }}
                transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <StudioRegistrationMark className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
              </motion.div>

              {/* "We turn" in bold Anton display typography */}
              <h1 className="font-anton text-[2.6rem] xs:text-[3.2rem] sm:text-6xl md:text-7xl lg:text-[4.75rem] xl:text-[5.5rem] tracking-tight text-[color:var(--cw-ink)] leading-none drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)]">
                We turn
              </h1>

              {/* Right registration mark */}
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0, rotate: 90, opacity: 0 }}
                animate={isReady ? { scale: 1, rotate: 0, opacity: 0.6 } : { scale: 0, rotate: 90, opacity: 0 }}
                transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <StudioRegistrationMark className="w-4 h-4 sm:w-6 sm:h-6 md:w-7 md:h-7" />
              </motion.div>
            </motion.div>
          </div>

          {/* Top-Right Handwritten Studio Category Note (Desktop locked) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8, rotate: -4 }}
            animate={isReady ? { opacity: 1, scale: 1, rotate: -12 } : { opacity: 0, scale: 0.8, rotate: -4 }}
            transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.7, type: "spring", stiffness: 200 }}
            className="hidden xl:flex absolute -right-36 2xl:-right-44 -top-3 flex-col items-start select-none font-caveat text-[color:var(--cw-ink)]/85 text-sm xl:text-base font-bold leading-tight"
          >
            <p>APPAREL</p>
            <p>DRINKWARE</p>
            <p>STATIONERY</p>
            <p>ACCESSORIES</p>
            <p className="border-b-[1.5px] border-[#FF5B40] pb-0.5">CORPORATE &amp; BULK</p>
            {/* Small curved studio sketch arrow pointing downward */}
            <svg viewBox="0 0 50 35" fill="none" className="w-5 h-4 xl:w-6 xl:h-5 mt-1 text-[color:var(--cw-ink)]/80 overflow-visible">
              <path d="M 8 4 Q 32 14, 24 30 M 24 30 L 15 23 M 24 30 L 31 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>

          {/* Mobile Handwritten Studio Category Note: Placed directly BESIDE "We turn" */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8, rotate: -4 }}
            animate={isReady ? { opacity: 1, scale: 1, rotate: -8 } : { opacity: 0, scale: 0.8, rotate: -4 }}
            transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.45, type: "spring", stiffness: 200 }}
            className="sm:hidden absolute left-[calc(100%+6px)] xs:left-[calc(100%+10px)] -top-2 xs:-top-3 flex flex-col items-start select-none font-caveat text-[color:var(--cw-ink)]/90 text-[10.5px] xs:text-xs font-bold leading-[1.08] pointer-events-none z-20 whitespace-nowrap"
          >
            <p>APPAREL</p>
            <p>DRINKWARE</p>
            <p>STATIONERY</p>
            <p>ACCESSORIES</p>
            <p className="border-b-[1.5px] border-[#FF5B40] pb-0.5">CORPORATE &amp; BULK</p>
            {/* Curved studio sketch arrow pointing downward */}
            <svg viewBox="0 0 50 35" fill="none" className="w-4 h-3 xs:w-4.5 xs:h-3.5 mt-0.5 text-[color:var(--cw-ink)]/80 overflow-visible">
              <path d="M 8 4 Q 32 14, 24 30 M 24 30 L 15 23 M 24 30 L 31 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </div>

        {/* ── LINE 2: “CAN YOU MAKE THIS?” WITH ORGANIC LIME HIGHLIGHT ── */}
        <div className="overflow-hidden py-1 mt-1.5 sm:mt-2 -rotate-0.5">
          <motion.div
            initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
            animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
            transition={{ duration: 0.7, delay: shouldReduceMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center"
          >
            <LimeHighlighterStroke reducedMotion={shouldReduceMotion} isReady={isReady}>
              <span className="block font-anton uppercase text-[2.45rem] xs:text-[3rem] sm:text-5xl md:text-6xl lg:text-[4rem] xl:text-[4.75rem] tracking-tight text-[color:var(--cw-ink)] leading-none">
                “CAN YOU MAKE THIS?”
              </span>
            </LimeHighlighterStroke>
          </motion.div>
        </div>

        {/* ── MOBILE LINE 3: into ──► “WHERE DID / YOU GET THAT?” (sm:hidden) ── */}
        <div className="sm:hidden flex flex-col items-center justify-center text-center mt-3 xs:mt-4 w-full">
          {/* Row 1: into ──► “WHERE DID */}
          <div className="flex items-center justify-center gap-2 xs:gap-3">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.7, x: -8 }}
              animate={isReady ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.7, x: -8 }}
              transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : 0.7, type: "spring", stiffness: 220, damping: 14 }}
              className="flex items-center gap-1.5 xs:gap-2 select-none"
            >
              <span className="font-anton lowercase text-[1.65rem] xs:text-[2rem] text-[color:var(--cw-ink)] leading-none">
                into
              </span>
              <HorizontalIntoArrow reducedMotion={shouldReduceMotion} isReady={isReady} />
            </motion.div>

            <div className="overflow-hidden leading-none py-1 px-1 -mx-1">
              <motion.span
                initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
                animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
                transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="block font-anton uppercase text-[2.35rem] xs:text-[3.1rem] tracking-tight text-[color:var(--cw-ink)] drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)] leading-none whitespace-nowrap"
              >
                “WHERE DID
              </motion.span>
            </div>
          </div>

          {/* Row 2: YOU GET THAT?” */}
          <div className="flex items-center justify-center gap-x-1.5 xs:gap-x-2.5 sm:gap-x-3 mt-1.5 xs:mt-2">
            <div className="overflow-hidden leading-none py-1 px-1 -mx-1">
              <motion.span
                initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
                animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
                transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 1.05, ease: [0.16, 1, 0.3, 1] }}
                className="block font-anton uppercase text-[2.35rem] xs:text-[3.1rem] tracking-tight text-[color:var(--cw-ink)] drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)] leading-none whitespace-nowrap"
              >
                YOU GET
              </motion.span>
            </div>

            {/* THAT? encircled in Orange-Red Loop */}
            <motion.span
              initial={shouldReduceMotion ? false : { scale: 0.8, y: 18, opacity: 0 }}
              animate={isReady ? { scale: 1, y: 0, opacity: 1 } : { scale: 0.8, y: 18, opacity: 0 }}
              transition={{ duration: 0.55, delay: shouldReduceMotion ? 0 : 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative inline-block font-anton uppercase text-[2.35rem] xs:text-[3.1rem] tracking-tight text-[color:var(--cw-ink)] px-2 xs:px-2.5 leading-none whitespace-nowrap"
            >
              THAT?
              <OrangeRedLoop reducedMotion={shouldReduceMotion} isReady={isReady} />
            </motion.span>

            {/* Attached Closing Quotation Mark */}
            <motion.span
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.5 }}
              animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : 1.3, type: "spring" }}
              className="font-anton uppercase text-[2.35rem] xs:text-[3.1rem] tracking-tight text-[color:var(--cw-ink)] -ml-1 select-none drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)] leading-none"
            >
              ”
            </motion.span>
          </div>
        </div>

        {/* ── DESKTOP LINE 3: "into" (LEFT) + “WHERE DID YOU GET THAT?” (RIGHT) (hidden sm:flex — LOCKED) ── */}
        <div className="hidden sm:flex flex-row items-center justify-center sm:gap-4 md:gap-6 sm:mt-3.5">
          
          {/* Left Block: "into" + Curved Arrow Swoosh */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.7, rotate: -12, y: 18 }}
            animate={isReady ? { opacity: 1, scale: 1, rotate: -2, y: 0 } : { opacity: 0, scale: 0.7, rotate: -12, y: 18 }}
            transition={{ duration: 0.55, delay: shouldReduceMotion ? 0 : 0.75, type: "spring", stiffness: 220, damping: 14 }}
            className="flex flex-col items-center justify-center gap-0.5 sm:gap-1 select-none pt-0.5 sm:pt-1"
          >
            <span className="font-anton lowercase text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-[color:var(--cw-ink)] leading-none">
              into
            </span>
            <DownwardConnectorArrow reducedMotion={shouldReduceMotion} isReady={isReady} />
          </motion.div>

          {/* Right Block: “WHERE DID YOU GET THAT?” (Typographic Payoff in Anton) */}
          <div className="flex flex-col items-start text-left leading-[0.92]">
            {/* Top row: “WHERE DID */}
            <div className="overflow-hidden leading-none py-0.5">
              <motion.span
                initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
                animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
                transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="block font-anton uppercase text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] tracking-tight text-[color:var(--cw-ink)] drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)]"
              >
                “WHERE DID
              </motion.span>
            </div>

            {/* Bottom row: YOU GET THAT?” with Encircled THAT? and attached quote */}
            <div className="flex items-center justify-start flex-wrap gap-x-2.5 xs:gap-x-3.5 sm:gap-x-4 mt-0.5 xs:mt-1">
              <div className="overflow-hidden leading-none py-0.5">
                <motion.span
                  initial={shouldReduceMotion ? false : { y: "115%", opacity: 0 }}
                  animate={isReady ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }}
                  transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="block font-anton uppercase text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] tracking-tight text-[color:var(--cw-ink)] drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)]"
                >
                  YOU GET
                </motion.span>
              </div>

              {/* THAT? encircled in Orange-Red Loop */}
              <motion.span
                initial={shouldReduceMotion ? false : { scale: 0.8, y: 18, opacity: 0 }}
                animate={isReady ? { scale: 1, y: 0, opacity: 1 } : { scale: 0.8, y: 18, opacity: 0 }}
                transition={{ duration: 0.55, delay: shouldReduceMotion ? 0 : 1.25, ease: [0.16, 1, 0.3, 1] }}
                className="relative inline-block font-anton uppercase text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] tracking-tight text-[color:var(--cw-ink)] px-1.5 xs:px-2 sm:px-3 ml-1 sm:ml-0"
              >
                THAT?
                <OrangeRedLoop reducedMotion={shouldReduceMotion} isReady={isReady} />
              </motion.span>

              {/* Attached Closing Quotation Mark */}
              <motion.span
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.5 }}
                animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : 1.35, type: "spring" }}
                className="font-anton uppercase text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.25rem] tracking-tight text-[color:var(--cw-ink)] -ml-1 sm:-ml-2 select-none drop-shadow-[0_2px_2px_rgba(23,23,21,0.15)]"
              >
                ”
              </motion.span>
            </div>
          </div>
        </div>

        {/* ── LINE 4: SUPPORTING COPY ── */}
        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={isReady ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 14, filter: "blur(6px)" }}
          transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : 1.35, ease: "easeOut" }}
          className="relative z-20 font-dm-sans font-semibold sm:font-medium text-xs xs:text-sm sm:text-base md:text-lg lg:text-xl text-[color:var(--cw-ink)] sm:text-[color:var(--cw-ink)]/85 max-w-xs xs:max-w-md sm:max-w-xl text-center mx-auto mt-2.5 xs:mt-3.5 sm:mt-5 leading-snug px-3 sm:px-0 drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)] sm:drop-shadow-none"
        >
          {content.hero?.subtitle || (
            <>
              Custom printed products for your ideas,
              <br className="hidden xs:inline sm:inline" /> your people and your moments.
            </>
          )}
        </motion.p>

        {/* ── LINE 5: CTA BUTTONS ── */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
          animate={isReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 1.5, type: "spring", stiffness: 180, damping: 16 }}
          className="flex flex-row items-center justify-center gap-2 xs:gap-2.5 sm:gap-4 mt-3 xs:mt-3.5 sm:mt-7 w-full sm:w-auto z-20 mx-auto px-2 sm:px-0"
        >
          {/* Primary CTA — Shop Products */}
          <Link
            href={content.hero?.primaryCtaLink || "/products"}
            className="w-auto group relative inline-flex items-center justify-center gap-1.5 xs:gap-2 sm:gap-3 px-3.5 xs:px-5 sm:px-8 py-2 xs:py-2.5 sm:py-4 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs xs:text-sm sm:text-base select-none cursor-pointer whitespace-nowrap
            shadow-[6px_10px_24px_color-mix(in_srgb,var(--cw-lime)_50%,transparent),-3px_-3px_12px_rgba(255,255,255,0.85),inset_2px_2px_3px_rgba(255,255,255,0.7),inset_-2px_-2px_3px_rgba(20,25,0,0.2)]
            hover:shadow-[8px_14px_30px_color-mix(in_srgb,var(--cw-lime)_65%,transparent),-4px_-4px_16px_rgba(255,255,255,0.95),inset_2px_2px_4px_rgba(255,255,255,0.85)]
            active:scale-[0.98] active:shadow-[inset_2px_3px_5px_rgba(20,25,0,0.25),0_2px_4px_color-mix(in_srgb,var(--cw-lime)_30%,transparent)]
            transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--cw-paper3)]"
          >
            <span>{content.hero?.primaryCtaText || "Shop Products"}</span>
            
            {/* Claymorphic dark badge with animated diagonal arrow inside */}
            <span className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-[color:var(--cw-ink)] flex items-center justify-center text-[color:var(--cw-lime)] shrink-0 shadow-[inset_0_1px_2px_rgba(255,255,255,0.2),0_2px_4px_rgba(0,0,0,0.25)] group-hover:scale-105 transition-transform duration-200 overflow-hidden">
              <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110">
                <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-[color:var(--cw-lime)]" />
              </span>
            </span>
          </Link>

          {/* Secondary CTA — Bulk & Corporate Orders */}
          <Link
            href={content.hero?.secondaryCtaLink || "/corporate"}
            className="w-auto group relative inline-flex items-center justify-center gap-1.5 xs:gap-2 sm:gap-2.5 px-3 xs:px-4 sm:px-8 py-2 xs:py-2.5 sm:py-4 rounded-full bg-[#F4F0E6] text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs xs:text-sm sm:text-base border border-[color:var(--cw-ink)]/10 select-none cursor-pointer whitespace-nowrap
            shadow-[5px_7px_16px_rgba(20,20,25,0.08),-4px_-4px_12px_rgba(255,255,255,0.95),inset_1.5px_1.5px_2.5px_rgba(255,255,255,0.95),inset_-1.5px_-1.5px_2.5px_rgba(20,20,25,0.06)]
            hover:bg-white hover:shadow-[7px_10px_20px_rgba(20,20,25,0.12),-5px_-5px_14px_rgba(255,255,255,1)]
            active:scale-[0.98] active:shadow-[inset_2px_3px_4px_rgba(20,20,25,0.12),0_2px_4px_rgba(20,20,25,0.04)]
            transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--cw-paper3)]"
          >
            <span>{content.hero?.secondaryCtaText || "Bulk & Corporate Orders"}</span>
            
            {/* Animated diagonal arrow icon */}
            <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110">
              <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-[color:var(--cw-ink)]" />
            </span>
          </Link>
        </motion.div>

      </div>

      {/* ── STEP 3: MOBILE SEMI-CIRCLE CLAYMORPHIC CATALOGUE PRODUCT PLOT (Anchored at Bottom of Hero Section) ── */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 35 }}
        animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
        transition={{ duration: 0.7, delay: shouldReduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="sm:hidden absolute bottom-0 left-0 right-0 z-30 w-full select-none pointer-events-auto"
      >
        {/* Vibrant Claymorphic straight tray shelf */}
        <div className="relative w-full rounded-t-2xl bg-gradient-to-b from-[#FFFDF2] via-[#FAF4E5] to-[#F5ECE0] px-2 xs:px-3 pt-3.5 pb-3 border-t border-[color:var(--cw-ink)]/15 shadow-[0_-8px_24px_rgba(20,20,25,0.08),inset_0_1.5px_3px_rgba(255,255,255,1)]">
          {/* 5 Category Plots in a Completely Straight Horizontal Row */}
          <div className="grid grid-cols-5 gap-1 xs:gap-1.5 items-center justify-items-center">
            {[
              {
                label: "Apparels",
                href: "/products?category=Apparel+%26+Uniforms",
                image: "/images/hero/tshirt-v2.webp",
              },
              {
                label: "Corporate Identity",
                href: "/products?category=Corporate+Identity",
                image: "/images/hero/cap-v2.webp",
              },
              {
                label: "Marketing",
                href: "/products?category=Marketing+%26+Promotions",
                image: "/images/hero/notebook.webp",
              },
              {
                label: "Gifting",
                href: "/products?category=Corporate+Gifting",
                image: "/images/hero/bottle_cutout-v2.webp",
              },
              {
                label: "Stickers",
                href: "/products?category=Stickers+%26+Tags",
                image: "/images/hero/sticker.webp",
              },
            ].map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className="group flex flex-col items-center justify-center transition-transform duration-200 active:scale-95"
              >
                {/* Vibrant Claymorphic Porcelain/Clay Round Pod */}
                <div className="w-[52px] h-[52px] xs:w-[60px] xs:h-[60px] rounded-full bg-gradient-to-br from-white to-[#FDF9EE] p-2 flex items-center justify-center border border-[color:var(--cw-ink)]/10 shadow-[5px_8px_16px_rgba(20,20,25,0.1),-4px_-4px_12px_rgba(255,255,255,1),inset_2px_2px_3px_rgba(255,255,255,1),inset_-2px_-2px_3px_rgba(20,20,25,0.07)] group-hover:shadow-[7px_10px_20px_rgba(20,20,25,0.14),-5px_-5px_14px_rgba(255,255,255,1),inset_2px_2px_4px_rgba(255,255,255,1)] group-active:shadow-[inset_2.5px_2.5px_5px_rgba(20,20,25,0.16),inset_-1.5px_-1.5px_4px_rgba(255,255,255,0.9)] transition-all">
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    width={52}
                    height={52}
                    className="w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.16)] group-hover:scale-110 transition-transform duration-200"
                  />
                </div>

                {/* Label */}
                <span className="mt-1 text-[9px] xs:text-[10px] font-dm-sans font-bold text-[color:var(--cw-ink)] tracking-tight text-center leading-[1.05] max-w-[62px]">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
