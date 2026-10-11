"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

/**
 * CustomWorks Kinetic Typography Preloader
 *
 * Choreography (~6.4s total, 5–7s target):
 *  1. Scene 1 (0.0s – 1.2s): Opening Hook — "NOT ORDINARY." + Animated Pencil Underline
 *  2. Scene 2 (1.2s – 2.4s): Dynamic Shift — "THINK DIFFERENT." + Hand-Drawn Arrow & Blue Stroke
 *  3. Scene 3 (2.4s – 3.7s): Staggered Stack — "YOUR IDEA. YOUR RULES." + Neon Lime Stroke & Hand-Drawn Pencil Circle
 *  4. Scene 4 (3.7s – 4.9s): Visual Climax — "MAKE IT YOURS." + Orange-Red Marker Swath & Expanding Brackets
 *  5. Scene 5 (4.9s – 5.9s): Brand Resolution — Direct CustomWorks Wordmark on Clean Canvas (No Cards)
 *  6. Scene 6 (5.9s – 6.4s): Seamless Curtain Reveal into Homepage
 */
export type PreloaderScene =
  | "s01_not_ordinary"
  | "s02_think_different"
  | "s03_your_rules"
  | "s04_make_it_yours"
  | "s05_brand_reveal"
  | "s06_exit"
  | "complete";

/* ─── GENUINE 2D HAND-DRAWN SVG ANIMATIONS (PENCIL & MARKER) ─── */

/**
 * Hand-Drawn Rough Pencil Underline
 * Visibly sketches a primary organic line followed by a quick graphite return pass.
 */
const AnimatedPencilUnderline = ({ className = "w-full h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 380 24"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    {/* First rough pencil stroke drawing across */}
    <motion.path
      d="M 6 13 Q 100 17, 195 12 T 372 15"
      stroke="#0A0A0A"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.95 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
    />
    {/* Second sketchy graphite return pass */}
    <motion.path
      d="M 350 18 Q 240 21, 130 17 T 20 20"
      stroke="#0A0A0A"
      strokeWidth="1.4"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.55 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.38 }}
    />
  </svg>
);

/**
 * Hand-Drawn Sketch Arrow
 * Visibly draws the curved stem and both arrowhead barbs pointing towards the headline.
 */
const AnimatedHandDrawnArrow = ({ className = "w-20 sm:w-28 h-10 sm:h-14" }: { className?: string }) => (
  <svg
    viewBox="0 0 120 60"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    {/* Curved arrow stem */}
    <motion.path
      d="M 8 50 C 35 52, 70 42, 108 18"
      stroke="#0A0A0A"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.42, ease: "easeInOut", delay: 0.2 }}
    />
    {/* Top arrowhead barb */}
    <motion.path
      d="M 86 13 L 110 17"
      stroke="#0A0A0A"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.18, ease: "easeOut", delay: 0.52 }}
    />
    {/* Bottom arrowhead barb */}
    <motion.path
      d="M 98 36 L 110 17"
      stroke="#0A0A0A"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.18, ease: "easeOut", delay: 0.56 }}
    />
  </svg>
);

/**
 * Hand-Drawn Pencil Circle / Loop
 * Visibly sketches an organic, imperfect double-loop around selected words.
 */
const AnimatedPencilLoop = ({ className = "w-full h-full" }: { className?: string }) => (
  <svg
    viewBox="0 0 340 110"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 32 58 C 24 28, 85 12, 175 14 C 265 16, 318 36, 308 66 C 298 94, 208 104, 118 100 C 50 96, 26 70, 52 46 C 78 24, 150 20, 230 22 C 296 24, 322 48, 298 78"
      stroke="#0A0A0A"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.9 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
    />
  </svg>
);

/**
 * Electric Blue Hand-Drawn Marker Stroke
 * Sweeps across cleanly beneath text.
 */
const AnimatedBlueStroke = ({ className = "w-full h-4 sm:h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 360 22"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 6 12 C 70 7, 185 5, 354 11"
      stroke="#1A60FF"
      strokeWidth="8"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.95 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
    />
  </svg>
);

/**
 * Neon Lime Hand-Drawn Marker Block
 * Paints across horizontally behind text.
 */
const AnimatedLimeBlock = ({ className = "w-full h-full" }: { className?: string }) => (
  <svg
    viewBox="0 0 320 64"
    preserveAspectRatio="none"
    className={`pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 8 32 Q 90 26, 170 30 T 312 28"
      stroke="#D4FF00"
      strokeWidth="56"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.95 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
    />
  </svg>
);

/**
 * Vivid Orange-Red Paint Swath
 * Energetic, bold marker sweep behind headline at the climax.
 */
const AnimatedOrangeSwath = ({ className = "w-full h-full" }: { className?: string }) => (
  <svg
    viewBox="0 0 340 76"
    preserveAspectRatio="none"
    className={`pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 10 38 Q 95 30, 185 36 T 330 34"
      stroke="#FF4D26"
      strokeWidth="64"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.96 }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1], delay: 0.14 }}
    />
  </svg>
);

/**
 * Quick Organic Graphite Scribble Accent
 */
const AnimatedGraphiteScribble = ({ className = "w-16 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 90 32"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 6 16 Q 22 6, 38 18 T 68 14 T 84 20"
      stroke="#0A0A0A"
      strokeWidth="1.8"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.6 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: 0.3 }}
    />
  </svg>
);

export default function StudioPreloader() {
  const pathname = usePathname();
  const [scene, setScene] = useState<PreloaderScene>("s01_not_ordinary");
  const [shouldRender, setShouldRender] = useState(false);

  // Determine Lifecycle & Timeline Orchestration
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check preview / replay triggers
    const searchParams = new URLSearchParams(window.location.search);
    const forceReplay =
      searchParams.get("preloader") === "1" ||
      searchParams.get("preview_preloader") === "true" ||
      searchParams.get("replay") === "1";

    // Skip on account, authentication, or checkout transactions
    const isExcludedRoute =
      pathname?.startsWith("/login") ||
      pathname?.startsWith("/register") ||
      pathname?.startsWith("/checkout") ||
      pathname?.startsWith("/orders") ||
      pathname?.startsWith("/dashboard");

    if (isExcludedRoute && !forceReplay) {
      setScene("complete");
      setShouldRender(false);
      return;
    }

    // Check session storage
    const hasSeen = sessionStorage.getItem("cw_preloader_seen");
    if (hasSeen && !forceReplay) {
      setScene("complete");
      setShouldRender(false);
      return;
    }

    // Respect reduced-motion preferences with rapid bypass
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion && !forceReplay) {
      try {
        sessionStorage.setItem("cw_preloader_seen", "true");
      } catch {}
      setScene("complete");
      setShouldRender(false);
      return;
    }

    // Start 5-Scene Kinetic Timeline (~6.4s total)
    setShouldRender(true);
    setScene("s01_not_ordinary");

    // Timeline pacing:
    // 0.0s – 1.2s: Scene 1 (NOT ORDINARY)
    // 1.2s – 2.4s: Scene 2 (THINK DIFFERENT)
    // 2.4s – 3.7s: Scene 3 (YOUR IDEA. YOUR RULES.)
    // 3.7s – 4.9s: Scene 4 (MAKE IT YOURS - Climax)
    // 4.9s – 5.9s: Scene 5 (Direct Wordmark Reveal & Hold)
    // 5.9s – 6.4s: Curtain Exit & Reveal Homepage
    const t1 = setTimeout(() => setScene("s02_think_different"), 1200);
    const t2 = setTimeout(() => setScene("s03_your_rules"), 2400);
    const t3 = setTimeout(() => setScene("s04_make_it_yours"), 3700);
    const t4 = setTimeout(() => setScene("s05_brand_reveal"), 4900);
    const t5 = setTimeout(() => {
      try {
        sessionStorage.setItem("cw_preloader_seen", "true");
      } catch {}
      setScene("s06_exit");
    }, 5900);
    const t6 = setTimeout(() => {
      setScene("complete");
      setShouldRender(false);
    }, 6400);

    // Silent ESC key shortcut for developers/power users
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        try {
          sessionStorage.setItem("cw_preloader_seen", "true");
        } catch {}
        setScene("s06_exit");
        setTimeout(() => {
          setScene("complete");
          setShouldRender(false);
        }, 300);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pathname]);

  // Synchronized Progress Percentage reflecting true animation progression
  const progressPercent = useMemo(() => {
    switch (scene) {
      case "s01_not_ordinary": return 20;
      case "s02_think_different": return 45;
      case "s03_your_rules": return 70;
      case "s04_make_it_yours": return 90;
      case "s05_brand_reveal":
      case "s06_exit":
      case "complete": return 100;
      default: return 100;
    }
  }, [scene]);

  if (!shouldRender || scene === "complete") {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.aside
        key="customworks-preloader-canvas"
        role="region"
        aria-label="CustomWorks Studio Introduction"
        initial={{ opacity: 1, scale: 1 }}
        animate={{
          opacity: scene === "s06_exit" ? 0 : 1,
          scale: scene === "s06_exit" ? 1.025 : 1,
        }}
        transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
        className="fixed inset-0 z-[99999] flex flex-col justify-between overflow-hidden bg-[#F8F7F3] text-[#0A0A0A] select-none"
        style={{ willChange: "transform, opacity" }}
      >
        {/* ── SUBTLE TACTILE PRINT BACKGROUND TEXTURES ── */}
        {/* Fine paper grain / halftone screened dots */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#0A0A0A_1px,transparent_1px)] [background-size:18px_18px]" />

        {/* Oversized abstract print plate watermark in background */}
        <motion.div
          animate={{
            rotate: scene === "s04_make_it_yours" ? 15 : scene === "s02_think_different" ? -10 : 0,
            scale: scene === "s04_make_it_yours" ? 1.08 : 1,
            opacity: scene === "s05_brand_reveal" ? 0 : 0.035,
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute -right-32 -top-32 w-[620px] h-[620px] rounded-full border-[28px] border-[#0A0A0A] pointer-events-none"
          aria-hidden="true"
        />

        {/* ── MINIMAL L-SHAPED CAMERA-FRAME CORNER BRACKETS ── */}
        {/* Only 4 clean L-brackets that adapt dimensions to frame the active scene */}
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-6 sm:p-12">
          <motion.div
            animate={{
              width:
                scene === "s01_not_ordinary" ? "76%" :
                scene === "s02_think_different" ? "82%" :
                scene === "s03_your_rules" ? "75%" :
                scene === "s04_make_it_yours" ? "88%" :
                scene === "s05_brand_reveal" ? "54%" : "105%",
              height:
                scene === "s01_not_ordinary" ? "64%" :
                scene === "s02_think_different" ? "58%" :
                scene === "s03_your_rules" ? "72%" :
                scene === "s04_make_it_yours" ? "76%" :
                scene === "s05_brand_reveal" ? "42%" : "105%",
              opacity: scene === "s06_exit" ? 0 : 1,
              scale: scene === "s06_exit" ? 1.15 : 1,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-5xl max-h-[640px] flex items-center justify-center"
          >
            {/* Viewfinder Top-Left Bracket */}
            <div className="absolute top-0 left-0 w-6 sm:w-9 h-6 sm:h-9 border-t-2 border-l-2 border-[#0A0A0A]/40" />
            {/* Viewfinder Top-Right Bracket */}
            <div className="absolute top-0 right-0 w-6 sm:w-9 h-6 sm:h-9 border-t-2 border-r-2 border-[#0A0A0A]/40" />
            {/* Viewfinder Bottom-Left Bracket */}
            <div className="absolute bottom-0 left-0 w-6 sm:w-9 h-6 sm:h-9 border-b-2 border-l-2 border-[#0A0A0A]/40" />
            {/* Viewfinder Bottom-Right Bracket */}
            <div className="absolute bottom-0 right-0 w-6 sm:w-9 h-6 sm:h-9 border-b-2 border-r-2 border-[#0A0A0A]/40" />
          </motion.div>
        </div>

        {/* Spacer to optically balance the center typography */}
        <div className="w-full h-8 sm:h-12 pointer-events-none" />

        {/* ── CENTER KINETIC TYPOGRAPHY & HAND-DRAWN SCENES ── */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 my-auto w-full max-w-6xl mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            {/* ── SCENE 1: OPENING HOOK ("NOT ORDINARY.") ── */}
            {scene === "s01_not_ordinary" && (
              <motion.div
                key="scene-01"
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 1.02 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-left flex flex-col items-start w-full max-w-3xl px-4 sm:px-8"
              >
                <div className="relative inline-block">
                  <h1 className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight sm:tracking-tighter uppercase leading-[0.9] text-[#0A0A0A]">
                    NOT
                  </h1>
                </div>

                <div className="relative inline-block mt-1 sm:mt-2">
                  <h1 className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight sm:tracking-tighter uppercase leading-[0.9] text-[#0A0A0A]">
                    ORDINARY.
                  </h1>

                  {/* Real hand-drawn rough pencil underline drawing underneath */}
                  <div className="mt-1 sm:mt-2 w-full max-w-md">
                    <AnimatedPencilUnderline />
                  </div>
                </div>

                {/* Subtle graphite scribble accent */}
                <div className="mt-3 pl-2 opacity-75">
                  <AnimatedGraphiteScribble />
                </div>
              </motion.div>
            )}

            {/* ── SCENE 2: DYNAMIC SHIFT ("THINK DIFFERENT.") ── */}
            {scene === "s02_think_different" && (
              <motion.div
                key="scene-02"
                initial={{ opacity: 0, x: -35, skewX: -3 }}
                animate={{ opacity: 1, x: 0, skewX: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-right flex flex-col items-end w-full max-w-3xl px-4 sm:px-8"
              >
                {/* Hand-drawn arrow sketching in pointing directly towards "THINK DIFFERENT." */}
                <div className="mb-2 self-start pl-8 sm:pl-16">
                  <AnimatedHandDrawnArrow />
                </div>

                <span className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight uppercase leading-[0.9] text-[#0A0A0A]">
                  THINK
                </span>

                <div className="relative inline-block mt-1 sm:mt-2">
                  <span className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight uppercase leading-[0.9] text-[#0A0A0A]">
                    DIFFERENT.
                  </span>
                  {/* Electric blue marker stroke drawing across underneath */}
                  <div className="mt-1 sm:mt-2 w-full">
                    <AnimatedBlueStroke />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 3: STAGGERED EDITORIAL STACK ("YOUR IDEA. YOUR RULES.") ── */}
            {scene === "s03_your_rules" && (
              <motion.div
                key="scene-03"
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center text-center max-w-4xl px-2"
              >
                <h3 className="font-syne text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight uppercase leading-[0.95] text-[#0A0A0A]">
                  YOUR IDEA.
                </h3>

                <div className="relative inline-block mt-3 sm:mt-5">
                  {/* Neon Lime Marker Block painting across behind "YOUR RULES." */}
                  <div className="absolute -inset-x-6 sm:-inset-x-8 -top-2 -bottom-2 pointer-events-none">
                    <AnimatedLimeBlock />
                  </div>

                  <h3 className="relative z-10 font-syne text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight uppercase leading-[0.95] text-[#0A0A0A] px-3">
                    YOUR RULES.
                  </h3>

                  {/* Organic hand-drawn pencil circle sketching around the phrase */}
                  <div className="absolute -inset-x-8 -inset-y-4 pointer-events-none">
                    <AnimatedPencilLoop />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 4: CLIMAX ("MAKE IT YOURS.") ── */}
            {scene === "s04_make_it_yours" && (
              <motion.div
                key="scene-04"
                initial={{ opacity: 0, y: 22, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-center flex flex-col items-center max-w-4xl px-2"
              >
                <h2 className="font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight uppercase leading-[0.9] text-[#0A0A0A]">
                  MAKE IT
                </h2>

                <div className="relative inline-block mt-3 sm:mt-4">
                  {/* Energetic orange-red marker swath painting across */}
                  <div className="absolute -inset-x-8 -top-2 -bottom-2 pointer-events-none">
                    <AnimatedOrangeSwath />
                  </div>

                  <h2 className="relative z-10 font-syne text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-tight uppercase leading-[0.9] text-white px-4">
                    YOURS.
                  </h2>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 5: RESOLUTION & BRAND REVEAL (NO FLOATING CARD) ── */}
            {scene === "s05_brand_reveal" && (
              <motion.div
                key="scene-brand-reveal"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 1, scale: 1.02 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg flex flex-col items-center justify-center text-center px-4"
              >
                {/* Authentic CustomWorks Wordmark Logo directly on the canvas */}
                <div className="relative w-64 sm:w-80 md:w-96 h-20 sm:h-24 md:h-28">
                  <Image
                    src="/images/Customworks light theme logo-v2.png"
                    alt="CustomWorks"
                    fill
                    priority
                    className="object-contain"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ── PERSISTENT UTILITY UI: MINIMAL PROGRESS BAR & PERCENTAGE ONLY ── */}
        <footer className="relative z-20 flex flex-col items-center justify-center pb-6 sm:pb-8 px-6 pointer-events-none">
          <div className="flex items-center gap-3">
            {/* Slim continuous progress track */}
            <div className="w-28 sm:w-36 h-1 bg-[#E5E3DC] rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="h-full bg-[#FF4D26] rounded-full"
              />
            </div>
            {/* Synchronized percentage */}
            <span className="font-mono text-[11px] font-bold tracking-widest text-[#71717A] min-w-[32px]">
              {progressPercent}%
            </span>
          </div>
        </footer>
      </motion.aside>
    </AnimatePresence>
  );
}
