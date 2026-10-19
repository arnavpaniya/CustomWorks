"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCw, X } from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   FACTUAL & VERIFIED CLIENT DATA ONLY
   (No invented testimonials, quotes, stars, or unverified claims)
────────────────────────────────────────────────────────────── */
export interface ClientItem {
  id: string;
  index: number;
  logoUrl: string;
  name: string;
  category: string;
  scopeTitle?: string;
  factualNote?: string;
  images?: string[];
}

export const CLIENT_DIRECTORY: ClientItem[] = [
  {
    id: "client-1",
    index: 0,
    logoUrl: "/customer-list/1.webp",
    name: "IEEE Signal Processing Society",
    category: "Event Merchandise",
    scopeTitle: "Event Lanyards & Signage",
    factualNote: "Spectrum Labs · IEEE Signal Processing Society symposium materials and branded satin lanyards.",
    images: [
      "/images/corporate-work/02-spectrum-labs-ieee-lanyards.webp",
      "/images/corporate-work/04-ieee-event-banner.webp",
    ],
  },
  {
    id: "client-2",
    index: 1,
    logoUrl: "/customer-list/2.webp",
    name: "BOUNCE",
    category: "Brand Merchandise",
    scopeTitle: "Brand Merchandise",
    factualNote: "Custom-printed merchandise, promotional collateral, and studio print runs.",
  },
  {
    id: "client-3",
    index: 2,
    logoUrl: "/customer-list/3.webp",
    name: "Bright Life Educational Trust",
    category: "Institutional Print",
    scopeTitle: "Educational Essentials",
    factualNote: "Educational stationery, delegate certificates, and institutional organization essentials.",
  },
  {
    id: "client-4",
    index: 3,
    logoUrl: "/customer-list/4.webp",
    name: "MISTA",
    category: "Team Apparel",
    scopeTitle: "Custom Printed Apparel",
    factualNote: "Custom crew apparel, bio-washed cotton t-shirts, and precision garment screen printing.",
    images: [
      "/images/corporate-work/05-custom-black-tshirts.webp",
      "/images/corporate-work/10-custom-white-tshirts.webp",
    ],
  },
  {
    id: "client-5",
    index: 4,
    logoUrl: "/customer-list/5.webp",
    name: "IRIS Forum NMIT",
    category: "Campus Events",
    scopeTitle: "Student Forum Materials",
    factualNote: "Technical forum identity, custom event badges, and symposium essentials.",
  },
  {
    id: "client-6",
    index: 5,
    logoUrl: "/customer-list/6.webp",
    name: "DecodeX",
    category: "Event Identity",
    scopeTitle: "Volunteer ID Cards & Lanyards",
    factualNote: "Custom volunteer identity cards, lanyard printing, and technical event collateral.",
    images: [
      "/images/corporate-work/11-decodex-volunteer-id-cards.webp",
      "/images/corporate-work/03-decodex-lanyards.webp",
    ],
  },
  {
    id: "client-7",
    index: 6,
    logoUrl: "/customer-list/7.webp",
    name: "Semiconductors for Optoelectronic Devices",
    category: "Academic & Tech",
    scopeTitle: "Conference Print",
    factualNote: "Academic symposium print assets, delegate certificates, and conference folders.",
  },
  {
    id: "client-8",
    index: 7,
    logoUrl: "/customer-list/8.webp",
    name: "CRCLE",
    category: "Brand Identity",
    scopeTitle: "Identity Collateral",
    factualNote: "Bespoke print collateral, brand packaging inserts, and studio promotional print.",
  },
  {
    id: "client-9",
    index: 8,
    logoUrl: "/customer-list/9.webp",
    name: "Team Arion",
    category: "Teamwear",
    scopeTitle: "Racing Team Gear",
    factualNote: "Motorsport team apparel, custom uniforms, and promotional vehicle graphics.",
  },
  {
    id: "client-10",
    index: 9,
    logoUrl: "/customer-list/10.webp",
    name: "Cuticle Culture",
    category: "Studio Branding",
    scopeTitle: "Studio Stationery",
    factualNote: "Artisan salon stationery, promotional loyalty cards, and custom packaging.",
  },
  {
    id: "client-11",
    index: 10,
    logoUrl: "/customer-list/11.webp",
    name: "SE Studio",
    category: "Custom Merchandise",
    scopeTitle: "Custom Merch",
    factualNote: "Bespoke custom merchandise collaboration and limited-run studio prints.",
  },
  {
    id: "client-12",
    index: 11,
    logoUrl: "/customer-list/12.webp",
    name: "JP Fitness",
    category: "Fitness & Apparel",
    scopeTitle: "Athletic Merch",
    factualNote: "Fitness apparel, gym community merchandise, and performance gear printing.",
  },
  {
    id: "client-13",
    index: 12,
    logoUrl: "/customer-list/13.webp",
    name: "MS Fabrications",
    category: "Corporate Essentials",
    scopeTitle: "Industrial Uniforms",
    factualNote: "Industrial workforce apparel, branded staff uniforms, and safety collateral.",
  },
  {
    id: "client-14",
    index: 13,
    logoUrl: "/customer-list/14.webp",
    name: "Prathyaksha Fashion",
    category: "Fashion Branding",
    scopeTitle: "Tags & Packaging",
    factualNote: "Garment hang tags, kraft packaging stationery, and custom woven label production.",
  },
  {
    id: "client-15",
    index: 14,
    logoUrl: "/customer-list/15.webp",
    name: "Clayflora.co",
    category: "Bespoke Print",
    scopeTitle: "Artisan Stationery",
    factualNote: "Custom business cards, textured packaging inserts, and botanical studio print.",
    images: ["/images/corporate-work/01-nail-of-tales-business-cards.webp"],
  },
  {
    id: "client-16",
    index: 15,
    logoUrl: "/customer-list/16.webp",
    name: "Brahmagiri Tea & Coffee",
    category: "Retail Packaging",
    scopeTitle: "Packaging & Retail Collateral",
    factualNote: "Branded retail packaging, kraft product boxes, and specialty bean pouches.",
  },
  {
    id: "client-17",
    index: 16,
    logoUrl: "/customer-list/17.webp",
    name: "TEDx BMSITM",
    category: "Conference Merchandise",
    scopeTitle: "Delegate Keepsakes",
    factualNote: "Personalised delegate photo cards, speaker keepsakes, and symposium assets.",
    images: [
      "/images/corporate-work/07-personalised-photo-cards.webp",
      "/images/corporate-work/08-custom-text-printing.webp",
    ],
  },
  {
    id: "client-18",
    index: 17,
    logoUrl: "/customer-list/18.webp",
    name: "Vriddhi Vasthram",
    category: "Textile Branding",
    scopeTitle: "Textile & Apparel",
    factualNote: "Textile branding, garment care tags, and corporate bulk production runs.",
  },
];

// Documented project references for secondary contextual card
const DOCUMENTED_PROJECT_INDICES = [0, 3, 5, 16, 14];

/* ─────────────────────────────────────────────────────────────
   3D SPHERICAL CARD POSITION LATTICE (FIBONACCI DISTRIBUTION)
────────────────────────────────────────────────────────────── */
interface CardPosition {
  phi: number; // Longitude / azimuth angle in degrees
  theta: number; // Latitude / elevation angle in degrees
}

function computeCardPositions(total: number): CardPosition[] {
  const points: CardPosition[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.5 deg

  for (let i = 0; i < total; i++) {
    // Avoid exact pole pinching: scale y from +0.82 to -0.82
    const y = 0.82 * (1 - ((i + 0.5) / total) * 2);
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const azimuthRad = goldenAngle * i;
    const elevationRad = Math.asin(y);

    const phiDeg = (azimuthRad * (180 / Math.PI)) % 360;
    const thetaDeg = elevationRad * (180 / Math.PI);

    points.push({ phi: phiDeg, theta: thetaDeg });
  }

  return points;
}

/* ─────────────────────────────────────────────────────────────
   CONTEXTUAL SIDE STORY CARD (FACTUAL & EDITORIAL)
────────────────────────────────────────────────────────────── */
function ContextualStoryCard({
  client,
  titleBadge,
  badgeType = "lime",
  onDeselect,
}: {
  client: ClientItem;
  titleBadge: string;
  badgeType?: "lime" | "dark";
  onDeselect?: () => void;
}) {
  const hasPhotos = client.images && client.images.length > 0;

  return (
    <motion.div
      key={client.id}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="w-full max-w-[280px] xl:max-w-[310px] bg-[#FAF6EE] border border-[#DCD2C3] rounded-2xl p-4 sm:p-5 shadow-[0_12px_32px_rgba(33,31,27,0.06),0_2px_6px_rgba(33,31,27,0.02)] flex flex-col justify-between transition-all duration-300 relative group"
    >
      <div>
        {/* Top Header Badge & Optional Deselect */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                badgeType === "lime"
                  ? "bg-[#C9FF00] ring-2 ring-[#211F1B]/15"
                  : "bg-[#211F1B]"
              }`}
            />
            <span className="font-mono text-[10px] font-semibold text-[#777168] uppercase tracking-wider">
              {titleBadge}
            </span>
          </div>

          {onDeselect && (
            <button
              onClick={onDeselect}
              className="text-[#777168] hover:text-[#211F1B] p-1 rounded-md hover:bg-[#EAE2D3] transition-colors cursor-pointer"
              title="Resume rotation"
              aria-label="Resume rotation"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Client Logo & Verified Name */}
        <div className="flex items-center gap-3 mb-3.5 pb-3 border-b border-[#DCD2C3]/70">
          <div className="relative h-10 w-24 shrink-0 bg-white border border-[#DCD2C3] rounded-lg p-1 flex items-center justify-center overflow-hidden">
            <Image
              src={client.logoUrl}
              alt={client.name}
              fill
              sizes="96px"
              className="object-contain p-1"
            />
          </div>
          <div className="overflow-hidden">
            <h4 className="font-dm-sans text-xs font-bold text-[#211F1B] leading-snug line-clamp-2">
              {client.name}
            </h4>
            <p className="text-[10px] font-mono text-[#777168] mt-0.5 truncate">
              {client.category}
            </p>
          </div>
        </div>

        {/* Factual Scope & Description */}
        <div className="mb-3.5">
          <p className="font-dm-sans text-xs font-semibold text-[#211F1B] mb-1">
            {client.scopeTitle || "Custom Merchandise"}
          </p>
          <p className="font-dm-sans text-[11px] text-[#777168] leading-relaxed line-clamp-3 font-normal">
            {client.factualNote || "Custom branded merchandise and studio print production."}
          </p>
        </div>

        {/* Project Photography Preview (Only genuine production photos) */}
        {hasPhotos && (
          <div className="grid grid-cols-2 gap-2 mb-3.5">
            {client.images!.slice(0, 2).map((img, idx) => (
              <div
                key={idx}
                className="relative aspect-4/3 rounded-lg overflow-hidden bg-[#E8DDCC]/40 border border-[#DCD2C3]"
              >
                <Image
                  src={img}
                  alt={`${client.name} production preview ${idx + 1}`}
                  fill
                  sizes="140px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Link to Corporate Quote / Enquiries */}
      <Link
        href="/corporate#quote"
        className="mt-1 w-full bg-[#EFE9DC] hover:bg-[#E5DDCB] border border-[#DCD2C3] rounded-lg px-3 py-2 flex items-center justify-between text-xs font-medium text-[#211F1B] transition-colors"
      >
        <span className="truncate">Discuss Similar Order</span>
        <ArrowRight size={13} className="shrink-0 ml-1.5" />
      </Link>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN 3D CLIENT GLOBE SHOWCASE COMPONENT
────────────────────────────────────────────────────────────── */
export default function ClientGlobeShowcase() {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [rotationAngle, setRotationAngle] = useState<number>(20); // Initial 3D angle in degrees
  const [tiltAngle, setTiltAngle] = useState<number>(10); // ~10 deg fixed orbital tilt in degrees
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);

  // Responsive dimensions for 3D sphere radius & cards
  const [dimensions, setDimensions] = useState({
    radius: 265,
    cardW: 126,
    cardH: 78,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number>(0);
  const dragStartY = useRef<number>(0);
  const angleOnDragStart = useRef<number>(0);
  const tiltOnDragStart = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // Mount detection, responsive dimension sync & off-screen pausing
  useEffect(() => {
    setMounted(true);

    const updateDims = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setDimensions({ radius: 150, cardW: 86, cardH: 54 });
      } else if (w < 1024) {
        setDimensions({ radius: 215, cardW: 110, cardH: 70 });
      } else {
        setDimensions({ radius: 265, cardW: 126, cardH: 78 });
      }
    };

    updateDims();
    window.addEventListener("resize", updateDims);

    // Pause animation when off-screen to preserve GPU/CPU resources
    if (sectionRef.current && typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.1 }
      );
      observer.observe(sectionRef.current);
      return () => {
        window.removeEventListener("resize", updateDims);
        observer.disconnect();
      };
    }

    return () => window.removeEventListener("resize", updateDims);
  }, []);

  // Fibonacci Sphere unit coordinates for all 18 cards
  const cardPositions = useMemo(
    () => computeCardPositions(CLIENT_DIRECTORY.length),
    []
  );

  // Currently focused client
  const activeClientIndex = selectedIndex !== null ? selectedIndex : 0;
  const activeClient = CLIENT_DIRECTORY[activeClientIndex];

  // Secondary documented client for right card
  const secondaryIndex = useMemo(() => {
    const list = DOCUMENTED_PROJECT_INDICES.filter((idx) => idx !== activeClientIndex);
    return list.length > 0 ? list[0] : (activeClientIndex + 3) % CLIENT_DIRECTORY.length;
  }, [activeClientIndex]);
  const secondaryClient = CLIENT_DIRECTORY[secondaryIndex];

  // Automatic Slow Continuous 3D Rotation (paused off-screen or on select)
  useEffect(() => {
    if (!mounted || !isVisible || shouldReduceMotion || isUserPaused) return;

    let lastTime = performance.now();

    const loop = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      if (!isDragging) {
        // Normal speed: ~0.15 deg per 16ms frame (approx 38s for 360 deg revolution)
        // Hover speed: ~0.03 deg per frame for easy inspection
        const step = isHovered ? 0.03 : 0.15;
        setRotationAngle((prev) => (prev + step * (delta / 16.6)) % 360);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [mounted, isVisible, shouldReduceMotion, isDragging, isHovered, isUserPaused]);

  // Handle Dragging (Mouse & Touch)
  const handlePointerDown = (clientX: number, clientY: number) => {
    setIsDragging(true);
    dragStartX.current = clientX;
    dragStartY.current = clientY;
    angleOnDragStart.current = rotationAngle;
    tiltOnDragStart.current = tiltAngle;
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    const deltaX = clientX - dragStartX.current;
    const deltaY = clientY - dragStartY.current;

    // 0.35 degrees per pixel horizontal drag
    setRotationAngle((angleOnDragStart.current + deltaX * 0.35) % 360);
    // Vertical tilt clamped between -35 deg and +35 deg
    const newTilt = tiltOnDragStart.current - deltaY * 0.22;
    setTiltAngle(Math.max(-35, Math.min(35, newTilt)));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleSelectClient = useCallback((index: number) => {
    setSelectedIndex(index);
    setIsUserPaused(true);
  }, []);

  const handleResumeRotation = useCallback(() => {
    setIsUserPaused(false);
  }, []);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative py-20 sm:py-24 overflow-hidden bg-[#F5EFE4] text-[#211F1B] select-none"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="CustomWorks Client Directory and Project Showcase"
    >
      {/* Anchor targets to preserve existing page navigation */}
      <div id="customer-love" className="absolute -top-24" aria-hidden="true" />
      <div id="partners" className="absolute -top-24" aria-hidden="true" />

      {/* Atmospheric Soft Studio Ambient Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none -z-0"
        style={{
          background:
            "radial-gradient(circle, rgba(201, 255, 0, 0.07) 0%, rgba(251, 247, 239, 0.55) 45%, transparent 72%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── 1. BOLD EDITORIAL SECTION HEADING (ANTON + DM SANS) ── */}
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-anton uppercase tracking-tight text-3xl sm:text-4xl md:text-5xl lg:text-[52px] text-[#211F1B] leading-[1.08]">
            THE TEAMS BEHIND{" "}
            <span className="relative inline-block bg-[#C9FF00] px-3.5 py-0.5 rounded-[.12em] text-[#211F1B] shadow-xs">
              THE WORK
            </span>
          </h2>
          <p className="font-dm-sans text-xs sm:text-sm md:text-base text-[#777168] max-w-xl mx-auto mt-3.5 leading-relaxed font-normal">
            Explore verified organisations and custom production partnerships connected to CustomWorks studio.
          </p>
        </div>

        {/* ── 2. VISUALLY DOMINANT 3D GLOBE & CONNECTED SIDE CARDS ── */}
        <div className="relative flex items-center justify-center min-h-[460px] sm:min-h-[520px] lg:min-h-[580px]">
          
          {/* Left Contextual Story Card (Desktop) */}
          <div className="hidden lg:flex flex-col items-end relative z-20 shrink-0 mr-2 xl:mr-6">
            <AnimatePresence mode="wait">
              <ContextualStoryCard
                key={`left-${activeClient.id}`}
                client={activeClient}
                titleBadge={isUserPaused ? "Selected Partner" : "Active Story"}
                badgeType="lime"
                onDeselect={isUserPaused ? handleResumeRotation : undefined}
              />
            </AnimatePresence>
            {/* Delicate Connecting Hairline to Globe */}
            <div className="w-12 h-px bg-[#DCD2C3] mt-4 self-end mr-4 hidden xl:block" />
          </div>

          {/* ── 3D CENTRAL SPHERICAL CLIENT GLOBE (40–50% DESKTOP CENTREPIECE) ── */}
          <div
            ref={containerRef}
            className="relative w-[340px] sm:w-[460px] md:w-[520px] lg:w-[600px] h-[340px] sm:h-[460px] md:h-[520px] lg:h-[600px] flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing touch-none select-none my-4 lg:my-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
              setIsHovered(false);
              setIsDragging(false);
            }}
            onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
            onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
            onMouseUp={handlePointerUp}
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 1) {
                handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onTouchEnd={handlePointerUp}
          >
            {/* Soft Ambient Ground Shadow beneath the 3D Sphere */}
            <div
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[280px] sm:w-[380px] lg:w-[460px] h-[32px] rounded-full pointer-events-none -z-10"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(33, 31, 27, 0.14) 0%, rgba(33, 31, 27, 0.03) 55%, transparent 75%)",
              }}
            />

            {/* Faint Spatial Depth Guide Rings */}
            <div
              className="absolute w-[280px] sm:w-[380px] lg:w-[450px] h-[280px] sm:h-[380px] lg:h-[450px] rounded-full pointer-events-none opacity-20 z-0"
              style={{
                border: "1px dashed #8C7F6B",
              }}
            />
            <div
              className="absolute w-[200px] sm:w-[280px] lg:w-[340px] h-[200px] sm:h-[280px] lg:h-[340px] rounded-full pointer-events-none opacity-10 z-0"
              style={{
                border: "1px solid #8C7F6B",
              }}
            />

            {/* 3D PERSPECTIVE VIEWPORT */}
            <div
              className="w-full h-full relative flex items-center justify-center overflow-visible"
              style={{
                perspective: "1200px",
                perspectiveOrigin: "center center",
              }}
            >
              {/* 3D ROTATING SPHERE STAGE */}
              <div
                className="relative"
                style={{
                  width: 0,
                  height: 0,
                  transformStyle: "preserve-3d",
                  transform: `rotateX(${tiltAngle.toFixed(2)}deg) rotateY(${rotationAngle.toFixed(2)}deg)`,
                  transition: isDragging ? "none" : "transform 0.08s linear",
                }}
              >
                {/* 3D SURFACE-MOUNTED CLIENT DELIVERABLE CARDS */}
                {mounted &&
                  CLIENT_DIRECTORY.map((client, idx) => {
                    const pos = cardPositions[idx];
                    const isSelected = selectedIndex === idx;
                    const { radius, cardW, cardH } = dimensions;

                    return (
                      <div
                        key={client.id}
                        suppressHydrationWarning
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectClient(idx);
                        }}
                        className={`absolute rounded-xl flex flex-col justify-between cursor-pointer select-none transition-all duration-300 ${
                          isSelected
                            ? "bg-white border-2 border-[#C9FF00] shadow-[0_0_28px_rgba(201,255,0,0.85),0_14px_32px_rgba(33,31,27,0.2)] ring-4 ring-[#C9FF00]/25 z-50"
                            : "bg-white/95 border border-[#DCD2C3] hover:border-[#211F1B]/40 shadow-[0_8px_24px_rgba(33,31,27,0.07)] hover:shadow-[0_12px_30px_rgba(33,31,27,0.12)]"
                        }`}
                        style={{
                          width: `${cardW}px`,
                          height: `${cardH}px`,
                          marginLeft: `-${cardW / 2}px`,
                          marginTop: `-${cardH / 2}px`,
                          transformStyle: "preserve-3d",
                          transform: `rotateY(${pos.phi.toFixed(2)}deg) rotateX(${(-pos.theta).toFixed(2)}deg) translateZ(${(radius + (isSelected ? 20 : 0)).toFixed(2)}px)`,
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                        }}
                        title={`${client.name} — ${client.scopeTitle || client.category}`}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            handleSelectClient(idx);
                          }
                        }}
                      >
                        {/* Card Header: Client Logo + Category Badge */}
                        <div className="flex items-center justify-between gap-1 w-full px-2 pt-2">
                          <div className="relative h-6 w-16 bg-[#FAF7EF] rounded px-1 border border-[#E8DDCC] flex items-center justify-center overflow-hidden">
                            <Image
                              src={client.logoUrl}
                              alt={client.name}
                              fill
                              sizes="64px"
                              className="object-contain p-0.5"
                            />
                          </div>
                          <span className="font-mono text-[7.5px] uppercase tracking-wider text-[#777168] bg-[#EFE9DC] px-1 py-0.5 rounded shrink-0">
                            {client.category.split(" ")[0]}
                          </span>
                        </div>

                        {/* Card Middle: Title & Project Scope */}
                        <div className="w-full px-2 my-0.5">
                          <h4 className="font-dm-sans font-bold text-[10px] sm:text-[11px] text-[#211F1B] leading-tight line-clamp-1">
                            {client.name}
                          </h4>
                          <p className="font-mono text-[7.5px] text-[#777168] truncate mt-0.5 font-normal">
                            {client.scopeTitle || client.factualNote || "Custom Production"}
                          </p>
                        </div>

                        {/* Card Footer: Production Stamp & Verified Delivered Indicator */}
                        <div className="flex items-center justify-between px-2 pb-1.5 pt-1 border-t border-[#EAE2D3] text-[7px] font-mono text-[#8C7F6B]">
                          <span className="tracking-wide">CW STUDIO</span>
                          <span className="font-semibold text-[#211F1B]">DELIVERED</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Right Contextual Story Card (Desktop) */}
          <div className="hidden lg:flex flex-col items-start relative z-20 shrink-0 ml-2 xl:ml-6">
            <AnimatePresence mode="wait">
              <ContextualStoryCard
                key={`right-${secondaryClient.id}`}
                client={secondaryClient}
                titleBadge="Featured Deliverable"
                badgeType="dark"
              />
            </AnimatePresence>
            {/* Delicate Connecting Hairline to Globe */}
            <div className="w-12 h-px bg-[#DCD2C3] mt-4 self-start ml-4 hidden xl:block" />
          </div>
        </div>

        {/* ── MOBILE / TABLET CONTEXTUAL CARD (BELOW GLOBE) ── */}
        <div className="lg:hidden mt-4 flex justify-center">
          <AnimatePresence mode="wait">
            <ContextualStoryCard
              key={`mobile-${activeClient.id}`}
              client={activeClient}
              titleBadge={isUserPaused ? "Selected Partner" : "Active Story"}
              badgeType="lime"
              onDeselect={isUserPaused ? handleResumeRotation : undefined}
            />
          </AnimatePresence>
        </div>

        {/* ── 3. RESTRAINED INTERACTION GUIDANCE ── */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="text-xs text-[#777168] font-mono tracking-tight text-center">
            Drag to orbit sphere &middot; Select any card to inspect deliverables
          </div>

          {isUserPaused && (
            <button
              onClick={handleResumeRotation}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#DCD2C3] hover:border-[#211F1B]/30 text-xs text-[#211F1B] font-medium transition-colors shadow-3xs cursor-pointer"
            >
              <RotateCw size={12} className="text-[#777168]" />
              <span>Resume rotation</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
