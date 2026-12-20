"use client";

import React, { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

/**
 * CustomWorks Kinetic Typography Preloader
 *
 * Cinematic Pacing (~9.6s total):
 *  1. Scene 1 (0.0s – 1.8s): Opening Hook — "NOT ORDINARY." + Animated Pencil Underline & Studio Proof Tag
 *  2. Scene 2 (1.8s – 3.6s): Dynamic Shift — "THINK DIFFERENT." + Hand-Drawn Arrow, Blue Stroke & Starburst Doodle
 *  3. Scene 3 (3.6s – 5.4s): Staggered Stack — "YOUR IDEA. YOUR RULES." + Neon Lime Block, Hand-Drawn Loop & CMYK Process Swatches
 *  4. Scene 4 (5.4s – 7.2s): Visual Climax — "MAKE IT YOURS." + Orange-Red Marker Swath, Graphic Brackets & Expanding Viewfinder
 *  5. Scene 5 (7.2s – 8.8s): Brand Resolution — Authentic CustomWorks Wordmark + Editorial Studio Stamp Hold
 *  6. Scene 6 (8.8s – 9.6s): Silkscreen Press Lift Reveal into Homepage (Smooth upward curtain wipe)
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
 * Multi-pass organic graphite stroke with natural wobble and varied stroke pressure.
 */
const AnimatedPencilUnderline = ({ className = "w-full max-w-[280px] sm:max-w-md h-5 sm:h-6" }: { className?: string }) => (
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
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
    />
    {/* Second sketchy graphite return pass */}
    <motion.path
      d="M 350 18 Q 240 21, 130 17 T 20 20"
      stroke="#0A0A0A"
      strokeWidth="1.4"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.55 }}
      transition={{ duration: 0.25, ease: "easeOut", delay: 0.22 }}
    />
  </svg>
);

/**
 * Hand-Drawn Sketch Arrow
 * Curved stem and both arrowhead barbs sketching in with realistic timing.
 */
const AnimatedHandDrawnArrow = ({ className = "w-16 sm:w-24 h-8 sm:h-12" }: { className?: string }) => (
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
      transition={{ duration: 0.28, ease: "easeInOut", delay: 0.08 }}
    />
    {/* Top arrowhead barb */}
    <motion.path
      d="M 86 13 L 110 17"
      stroke="#0A0A0A"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.15, ease: "easeOut", delay: 0.28 }}
    />
    {/* Bottom arrowhead barb */}
    <motion.path
      d="M 98 36 L 110 17"
      stroke="#0A0A0A"
      strokeWidth="2.6"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.15, ease: "easeOut", delay: 0.32 }}
    />
  </svg>
);

/**
 * Hand-Drawn Downward Arrow
 * Guides the viewer from "YOUR IDEA." down to "YOUR RULES."
 */
const AnimatedDownArrow = ({ className = "w-5 sm:w-6 h-7 sm:h-8" }: { className?: string }) => (
  <svg
    viewBox="0 0 40 50"
    fill="none"
    className={`overflow-visible pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <motion.path
      d="M 20 4 Q 24 24, 20 42"
      stroke="#0A0A0A"
      strokeWidth="2.2"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.8 }}
      transition={{ duration: 0.45, delay: 0.15 }}
    />
    <motion.path
      d="M 12 34 L 20 44 L 28 34"
      stroke="#0A0A0A"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.8 }}
      transition={{ duration: 0.35, delay: 0.4 }}
    />
  </svg>
);

/**
 * Hand-Drawn Pencil Circle / Loop
 * Organic, imperfect double-loop around selected words.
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
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
    />
  </svg>
);

/**
 * Hand-Drawn Pencil Starburst / Asterisk Doodle
 */
const AnimatedHandDrawnAsterisk = ({ className = "w-5 h-5 text-[color:var(--cw-black)]" }: { className?: string }) => (
  <svg viewBox="0 0 36 36" fill="none" className={`pointer-events-none ${className}`} aria-hidden="true">
    <motion.line
      x1="18" y1="4" x2="18" y2="32"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    />
    <motion.line
      x1="6" y1="11" x2="30" y2="25"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.2 }}
    />
    <motion.line
      x1="6" y1="25" x2="30" y2="11"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.3 }}
    />
  </svg>
);

/**
 * Electric Blue Hand-Drawn Marker Stroke
 */
const AnimatedBlueStroke = ({ className = "w-full max-w-[280px] sm:max-w-md h-4 sm:h-5" }: { className?: string }) => (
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
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
    />
  </svg>
);

/**
 * Neon Lime Hand-Drawn Marker Block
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
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
    />
  </svg>
);

/**
 * Vivid Orange-Red Paint Swath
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
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
    />
  </svg>
);

/**
 * Quick Organic Graphite Scribble Accent
 */
const AnimatedGraphiteScribble = ({ className = "w-14 sm:w-16 h-5 sm:h-6" }: { className?: string }) => (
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
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.2 }}
    />
  </svg>
);

// In-memory session tracking: resets on full page refresh, persists across Next.js client transitions
let hasSeenPreloaderInMemory = false;

export default function StudioPreloader() {
  const pathname = usePathname();

  // Preloader only applies to the homepage Hero section
  const isHeroRoute = pathname === "/";

  const [scene, setScene] = useState<PreloaderScene>("s01_not_ordinary");
  // Initialize to true strictly for the homepage Hero route, preventing any flash
  const [shouldRender, setShouldRender] = useState(() => isHeroRoute && !hasSeenPreloaderInMemory);

  // Determine Lifecycle & Timeline Orchestration
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check preview / replay triggers
    const searchParams = new URLSearchParams(window.location.search);
    const forceReplay =
      searchParams.get("preloader") === "1" ||
      searchParams.get("preview_preloader") === "true" ||
      searchParams.get("replay") === "1";

    const notifyPreloaderExit = () => {
      hasSeenPreloaderInMemory = true;
      if (typeof window !== "undefined") {
        (window as unknown as { __cw_preloader_done?: boolean }).__cw_preloader_done = true;
        window.dispatchEvent(new CustomEvent("cw_preloader_exit"));
      }
    };

    if (!isHeroRoute && !forceReplay) {
      notifyPreloaderExit();
      const hideFrame = window.requestAnimationFrame(() => setShouldRender(false));
      return () => window.cancelAnimationFrame(hideFrame);
    }

    if (hasSeenPreloaderInMemory && !forceReplay) {
      notifyPreloaderExit();
      const hideFrame = window.requestAnimationFrame(() => setShouldRender(false));
      return () => window.cancelAnimationFrame(hideFrame);
    }

    // Respect reduced-motion preferences with rapid bypass
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion && !forceReplay) {
      notifyPreloaderExit();
      const hideFrame = window.requestAnimationFrame(() => setShouldRender(false));
      return () => window.cancelAnimationFrame(hideFrame);
    }

    let replayFrame: number | undefined;
    if (forceReplay) {
      hasSeenPreloaderInMemory = false;
      replayFrame = window.requestAnimationFrame(() => {
        setShouldRender(true);
        setScene("s01_not_ordinary");
      });
    }

    const exitImmediately = () => {
      notifyPreloaderExit();
      setScene("s06_exit");
      setTimeout(() => {
        setScene("complete");
        setShouldRender(false);
      }, 450);
    };

    // Kinetic Scene Pacing (~5.4s total comfortable, readable pacing):
    // 0.0s – 1.1s: Scene 1 (NOT ORDINARY.)
    // 1.1s – 2.2s: Scene 2 (THINK DIFFERENT.)
    // 2.2s – 3.3s: Scene 3 (YOUR IDEA. YOUR RULES.)
    // 3.3s – 4.4s: Scene 4 (MAKE IT YOURS. - Climax)
    // 4.4s – 5.4s: Scene 5 (Brand Wordmark Reveal & Hold)
    // 5.4s – 5.9s: Scene 6 (Silkscreen Press Lift Reveal into Homepage)
    const t1 = setTimeout(() => setScene("s02_think_different"), 1100);
    const t2 = setTimeout(() => setScene("s03_your_rules"), 2200);
    const t3 = setTimeout(() => setScene("s04_make_it_yours"), 3300);
    const t4 = setTimeout(() => setScene("s05_brand_reveal"), 4400);
    const t5 = setTimeout(() => {
      notifyPreloaderExit();
      setScene("s06_exit");
    }, 5400);
    const t6 = setTimeout(() => {
      setScene("complete");
      setShouldRender(false);
    }, 5900);

    // ESC key or click to dismiss immediately
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        exitImmediately();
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
      if (replayFrame !== undefined) window.cancelAnimationFrame(replayFrame);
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

  if (
    !shouldRender ||
    scene === "complete" ||
    !isHeroRoute ||
    (hasSeenPreloaderInMemory && scene !== "s06_exit")
  ) {
    return null;
  }

  const handleSkip = () => {
    hasSeenPreloaderInMemory = true;
    if (typeof window !== "undefined") {
      (window as unknown as { __cw_preloader_done?: boolean }).__cw_preloader_done = true;
      window.dispatchEvent(new CustomEvent("cw_preloader_exit"));
    }
    setScene("s06_exit");
    setTimeout(() => {
      setScene("complete");
      setShouldRender(false);
    }, 450);
  };

  return (
    <AnimatePresence>
      <motion.aside
        key="customworks-preloader-canvas"
        role="region"
        aria-label="CustomWorks Studio Introduction"
        onClick={handleSkip}
        initial={{ y: "0%", opacity: 1 }}
        animate={{
          // Physical Silkscreen Press Lift Reveal: Canvas smoothly raises upward off the screen
          y: scene === "s06_exit" ? "-100%" : "0%",
          opacity: 1,
        }}
        transition={{
          duration: 0.45,
          ease: [0.76, 0, 0.24, 1], // Custom tactile curve
        }}
        className="fixed inset-0 z-[99999] flex flex-col justify-between overflow-hidden bg-[#F8F7F3] text-[color:var(--cw-black)] select-none shadow-[0_30px_70px_rgba(0,0,0,0.35)] cursor-pointer"
        style={{ willChange: "transform" }}
      >
        {/* ── AUTHENTIC PRINTMAKING STUDIO PAPER CANVAS BACKGROUND ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none -z-0">
          <Image
            src="/images/preloader-bg.webp"
            alt="CustomWorks Studio Print Canvas Texture"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center select-none"
          />
          {/* Subtle warm wash for optimal typography contrast */}
          <div className="absolute inset-0 bg-[#F8F7F3]/10 pointer-events-none" />
        </div>

        {/* ── MINIMAL L-SHAPED CAMERA-FRAME CORNER BRACKETS ── */}
        {/* Mobile-tailored dimensions: spacious (92% width on mobile) to protect text from edge collisions */}
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-3 sm:p-10">
          <motion.div
            animate={{
              width:
                scene === "s01_not_ordinary" ? "92%" :
                scene === "s02_think_different" ? "93%" :
                scene === "s03_your_rules" ? "92%" :
                scene === "s04_make_it_yours" ? "94%" :
                scene === "s05_brand_reveal" ? "92%" : "105%",
              height:
                scene === "s01_not_ordinary" ? "82%" :
                scene === "s02_think_different" ? "80%" :
                scene === "s03_your_rules" ? "84%" :
                scene === "s04_make_it_yours" ? "86%" :
                scene === "s05_brand_reveal" ? "74%" : "105%",
              scale: scene === "s06_exit" ? 1.08 : 1,
            }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-5xl max-h-[700px] flex items-center justify-center"
          >
            {/* Viewfinder Top-Left Bracket */}
            <div className="absolute top-0 left-0 w-5 sm:w-8 h-5 sm:h-8 border-t-2 border-l-2 border-[color:var(--cw-black)]/40" />
            {/* Viewfinder Top-Right Bracket */}
            <div className="absolute top-0 right-0 w-5 sm:w-8 h-5 sm:h-8 border-t-2 border-r-2 border-[color:var(--cw-black)]/40" />
            {/* Viewfinder Bottom-Left Bracket */}
            <div className="absolute bottom-0 left-0 w-5 sm:w-8 h-5 sm:h-8 border-b-2 border-l-2 border-[color:var(--cw-black)]/40" />
            {/* Viewfinder Bottom-Right Bracket */}
            <div className="absolute bottom-0 right-0 w-5 sm:w-8 h-5 sm:h-8 border-b-2 border-r-2 border-[color:var(--cw-black)]/40" />
          </motion.div>
        </div>

        {/* Top spacer to optically center the composition */}
        <div className="w-full h-8 sm:h-12 pointer-events-none" />

        {/* ── CENTER KINETIC TYPOGRAPHY & HAND-DRAWN SCENES ── */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 my-auto w-full max-w-5xl mx-auto overflow-hidden">
          <AnimatePresence mode="wait">
            {/* ── SCENE 1: OPENING HOOK ("NOT ORDINARY.") ── */}
            {scene === "s01_not_ordinary" && (
              <motion.div
                key="scene-01"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 1.02 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-left flex flex-col items-start w-full max-w-2xl px-2 sm:px-6"
              >
                {/* Print Studio Editorial Tag */}
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <span className="font-mono text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#71717A]">
                    [ 210 × 297mm ] &bull; STUDIO PROOF 01
                  </span>
                  <AnimatedHandDrawnAsterisk className="w-4 h-4 text-[#FF4D26]" />
                </div>

                <div className="relative inline-block">
                  <h1 className="font-anton text-[2.7rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-[color:var(--cw-black)]">
                    NOT
                  </h1>
                </div>

                <div className="relative inline-block mt-1 sm:mt-2">
                  <h1 className="font-anton text-[2.7rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-[color:var(--cw-black)]">
                    ORDINARY.
                  </h1>

                  {/* Real hand-drawn rough pencil underline drawing underneath */}
                  <div className="mt-1 sm:mt-2 w-full">
                    <AnimatedPencilUnderline />
                  </div>
                </div>

                {/* Graphite scribble accent + print status */}
                <div className="mt-3 flex items-center gap-3 pl-1">
                  <AnimatedGraphiteScribble />
                  <span className="font-dm-sans text-[11px] sm:text-xs font-bold tracking-wider uppercase text-[#71717A]">
                    BESPOKE PRINT STUDIO
                  </span>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 2: DYNAMIC SHIFT ("THINK DIFFERENT.") ── */}
            {scene === "s02_think_different" && (
              <motion.div
                key="scene-02"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-right flex flex-col items-end w-full max-w-2xl px-2 sm:px-6"
              >
                {/* Hand-drawn arrow sketching in pointing directly towards headline */}
                <div className="mb-1 self-start pl-4 sm:pl-12 flex items-center gap-2">
                  <AnimatedHandDrawnArrow />
                  <span className="font-mono text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#1A60FF]">
                    {"// SHIFT PERSPECTIVE"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <AnimatedHandDrawnAsterisk className="w-5 h-5 text-[color:var(--cw-black)]" />
                  <span className="font-anton text-[2.5rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-[color:var(--cw-black)]">
                    THINK
                  </span>
                </div>

                <div className="relative inline-block mt-1 sm:mt-2">
                  <span className="font-anton text-[2.5rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-[color:var(--cw-black)]">
                    DIFFERENT.
                  </span>
                  {/* Electric blue marker stroke drawing across underneath */}
                  <div className="mt-1 sm:mt-2 w-full">
                    <AnimatedBlueStroke />
                  </div>
                </div>

                {/* Sub-editorial print specs */}
                <div className="mt-3 text-[10px] sm:text-xs font-mono text-[#71717A] tracking-wider uppercase">
                  OFFSET &bull; DIGITAL &bull; EMBOSS &bull; FOIL
                </div>
              </motion.div>
            )}

            {/* ── SCENE 3: STAGGERED EDITORIAL STACK ("YOUR IDEA. YOUR RULES.") ── */}
            {scene === "s03_your_rules" && (
              <motion.div
                key="scene-03"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center text-center max-w-2xl px-2 sm:px-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#71717A]">
                    [ CMYK PROCESS REGISTERED ]
                  </span>
                  {/* Subtle CMYK dot indicators */}
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#00B2FF]" />
                    <span className="w-2 h-2 rounded-full bg-[#FF2A85]" />
                    <span className="w-2 h-2 rounded-full bg-[#FFD600]" />
                    <span className="w-2 h-2 rounded-full bg-[color:var(--cw-black)]" />
                  </div>
                </div>

                <h3 className="font-anton text-[2.2rem] sm:text-5xl md:text-7xl lg:text-8xl font-normal tracking-normal uppercase leading-[0.95] text-[color:var(--cw-black)]">
                  YOUR IDEA.
                </h3>

                {/* Downward guiding sketch arrow */}
                <div className="my-1">
                  <AnimatedDownArrow />
                </div>

                <div className="relative inline-block">
                  {/* Neon Lime Marker Block painting across behind "YOUR RULES." */}
                  <div className="absolute -inset-x-4 sm:-inset-x-8 -top-1.5 -bottom-1.5 pointer-events-none">
                    <AnimatedLimeBlock />
                  </div>

                  <h3 className="relative z-10 font-anton text-[2.2rem] sm:text-5xl md:text-7xl lg:text-8xl font-normal tracking-normal uppercase leading-[0.95] text-[color:var(--cw-black)] px-2.5">
                    YOUR RULES.
                  </h3>

                  {/* Organic hand-drawn pencil circle sketching around the phrase */}
                  <div className="absolute -inset-x-6 sm:-inset-x-8 -inset-y-3 sm:-inset-y-4 pointer-events-none">
                    <AnimatedPencilLoop />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 4: CLIMAX ("MAKE IT YOURS.") ── */}
            {scene === "s04_make_it_yours" && (
              <motion.div
                key="scene-04"
                initial={{ opacity: 0, y: 20, scale: 0.93 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative text-center flex flex-col items-center max-w-2xl px-2 sm:px-4"
              >
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <AnimatedHandDrawnAsterisk className="w-5 h-5 text-[#FF4D26]" />
                  <span className="font-mono text-[10px] sm:text-xs font-bold tracking-widest uppercase text-[#52525B]">
                    WHERE IDEAS TAKE SHAPE
                  </span>
                  <AnimatedHandDrawnAsterisk className="w-5 h-5 text-[#FF4D26]" />
                </div>

                <h2 className="font-anton text-[2.8rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-[color:var(--cw-black)]">
                  MAKE IT
                </h2>

                <div className="relative inline-block mt-2 sm:mt-4">
                  {/* Energetic orange-red marker swath painting across */}
                  <div className="absolute -inset-x-6 sm:-inset-x-8 -top-2 -bottom-2 pointer-events-none">
                    <AnimatedOrangeSwath />
                  </div>

                  <h2 className="relative z-10 font-anton text-[2.8rem] sm:text-6xl md:text-8xl lg:text-9xl font-normal tracking-normal uppercase leading-[0.92] text-white px-3 sm:px-4">
                    YOURS.
                  </h2>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <AnimatedGraphiteScribble />
                  <span className="font-dm-sans text-[11px] sm:text-xs font-bold tracking-widest uppercase text-[#52525B]">
                    INDIVIDUAL &bull; BESPOKE &bull; UNCOMPROMISING
                  </span>
                </div>
              </motion.div>
            )}

            {/* ── SCENE 5: RESOLUTION & BRAND REVEAL (NO FLOATING CARD) ── */}
            {scene === "s05_brand_reveal" && (
              <motion.div
                key="scene-brand-reveal"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-3xl flex flex-col items-center justify-center text-center px-4"
              >
                {/* Authentic CustomWorks Wordmark Logo directly on the clean canvas (Enlarged) */}
                <div className="relative w-[18rem] xs:w-[22rem] sm:w-[28rem] md:w-[36rem] lg:w-[44rem] h-32 xs:h-38 sm:h-48 md:h-60 lg:h-72 max-w-full">
                  <Image
                    src="/images/logo-light-v2.png"
                    alt="CustomWorks"
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 576px, 704px"
                    className="object-contain"
                  />
                </div>

                {/* Elegant Studio Tagline */}
                <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-[color:var(--cw-black)]/10 w-full max-w-xs sm:max-w-md md:max-w-lg flex items-center justify-center gap-2 text-[10px] sm:text-xs md:text-sm font-mono text-[#52525B]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D26]" />
                  <span>EST. 2026 &bull; INDEPENDENT PRINT STUDIO</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ── PERSISTENT UTILITY UI: MINIMAL PROGRESS BAR & PERCENTAGE ONLY ── */}
        <footer className="relative z-20 flex flex-col items-center justify-center pb-5 sm:pb-8 px-4 pointer-events-none">
          <div className="flex items-center gap-3">
            {/* Slim continuous progress track */}
            <div className="w-24 sm:w-36 h-1 bg-[#E5E3DC] rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="h-full bg-[#FF4D26] rounded-full"
              />
            </div>
            {/* Synchronized percentage */}
            <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-widest text-[#71717A] min-w-[32px]">
              {progressPercent}%
            </span>
          </div>
        </footer>
      </motion.aside>
    </AnimatePresence>
  );
}
