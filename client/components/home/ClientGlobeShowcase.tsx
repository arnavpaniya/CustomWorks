"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCw, ExternalLink, X } from "lucide-react";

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
    factualNote: "Spectrum Labs · IEEE Signal Processing Society symposium materials and branded lanyards.",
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
    factualNote: "Custom-printed merchandise and promotional materials.",
  },
  {
    id: "client-3",
    index: 2,
    logoUrl: "/customer-list/3.webp",
    name: "Bright Life Educational Trust",
    category: "Institutional Print",
    scopeTitle: "Educational Essentials",
    factualNote: "Educational stationery and organization essentials.",
  },
  {
    id: "client-4",
    index: 3,
    logoUrl: "/customer-list/4.webp",
    name: "MISTA",
    category: "Team Apparel",
    scopeTitle: "Custom Printed Apparel",
    factualNote: "Custom team apparel and personalised garment printing.",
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
    factualNote: "Technical forum identity and event essentials for engineering students.",
  },
  {
    id: "client-6",
    index: 5,
    logoUrl: "/customer-list/6.webp",
    name: "DecodeX",
    category: "Event Identity",
    scopeTitle: "Volunteer ID Cards & Lanyards",
    factualNote: "DecodeX event materials including custom volunteer identity cards and satin lanyards.",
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
    factualNote: "BMSIT & M academic symposium print and delegate identity assets.",
  },
  {
    id: "client-8",
    index: 7,
    logoUrl: "/customer-list/8.webp",
    name: "CRCLE",
    category: "Brand Identity",
    scopeTitle: "Identity Collateral",
    factualNote: "Custom print merchandise and identity collateral.",
  },
  {
    id: "client-9",
    index: 8,
    logoUrl: "/customer-list/9.webp",
    name: "Team Arion",
    category: "Teamwear",
    scopeTitle: "Racing Team Gear",
    factualNote: "Motorsport teamwear and promotional team graphics.",
  },
  {
    id: "client-10",
    index: 9,
    logoUrl: "/customer-list/10.webp",
    name: "Cuticle Culture",
    category: "Studio Branding",
    scopeTitle: "Studio Stationery",
    factualNote: "Custom brand print, promotional cards, and studio merchandise.",
  },
  {
    id: "client-11",
    index: 10,
    logoUrl: "/customer-list/11.webp",
    name: "SE Studio",
    category: "Custom Merchandise",
    scopeTitle: "Custom Merch",
    factualNote: "Bespoke custom merchandise collaboration.",
  },
  {
    id: "client-12",
    index: 11,
    logoUrl: "/customer-list/12.webp",
    name: "JP Fitness",
    category: "Fitness & Apparel",
    scopeTitle: "Athletic Merch",
    factualNote: "Fitness apparel and custom community merchandise.",
  },
  {
    id: "client-13",
    index: 12,
    logoUrl: "/customer-list/13.webp",
    name: "MS Fabrications",
    category: "Corporate Essentials",
    scopeTitle: "Industrial Uniforms",
    factualNote: "Corporate apparel and workplace essentials.",
  },
  {
    id: "client-14",
    index: 13,
    logoUrl: "/customer-list/14.webp",
    name: "Prathyaksha Fashion",
    category: "Fashion Branding",
    scopeTitle: "Tags & Packaging",
    factualNote: "Garment tags, packaging stationery, and custom labels.",
  },
  {
    id: "client-15",
    index: 14,
    logoUrl: "/customer-list/15.webp",
    name: "Clayflora.co",
    category: "Bespoke Print",
    scopeTitle: "Artisan Stationery",
    factualNote: "Custom business cards, packaging inserts, and floral studio print.",
    images: ["/images/corporate-work/01-nail-of-tales-business-cards.webp"],
  },
  {
    id: "client-16",
    index: 15,
    logoUrl: "/customer-list/16.webp",
    name: "Brahmagiri Tea & Coffee",
    category: "Retail Packaging",
    scopeTitle: "Packaging & Retail Collateral",
    factualNote: "Branded retail packaging, promotional cards, and product labels.",
  },
  {
    id: "client-17",
    index: 16,
    logoUrl: "/customer-list/17.webp",
    name: "TEDx BMSITM",
    category: "Conference Merchandise",
    scopeTitle: "Delegate Keepsakes",
    factualNote: "Personalised photo cards, attendee keepsakes, and custom print cards.",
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
    factualNote: "Custom garment labeling and corporate bulk orders.",
  },
];

// Documented project references for secondary contextual card
const DOCUMENTED_PROJECT_INDICES = [0, 3, 5, 16, 14];

/* ─────────────────────────────────────────────────────────────
   3D SPHERICAL FIBONACCI POINT LATTICE
────────────────────────────────────────────────────────────── */
interface SpherePoint {
  x: number;
  y: number;
  z: number;
  azimuth: number;
  elevation: number;
}

function computeFibonacciSpherePoints(total: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~2.39996 rad

  for (let i = 0; i < total; i++) {
    // Avoid exact poles by biasing i
    const y = 1 - ((i + 0.5) / total) * 2; // +1 to -1
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    const azimuth = Math.atan2(x, z);
    const elevation = Math.asin(y);

    points.push({ x, y, z, azimuth, elevation });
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
  isInteractive = false,
}: {
  client: ClientItem;
  titleBadge: string;
  badgeType?: "lime" | "dark";
  onDeselect?: () => void;
  isInteractive?: boolean;
}) {
  const hasPhotos = client.images && client.images.length > 0;

  return (
    <motion.div
      key={client.id}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="w-full max-w-[280px] xl:max-w-[310px] bg-[#FAF6EE] border border-[#DCD2C3] rounded-2xl p-4 sm:p-5 shadow-[0_12px_32px_rgba(33,31,27,0.06),0_2px_6px_rgba(33,31,27,0.02)] flex flex-col justify-between transition-all duration-300 relative group"
    >
      <div>
        {/* Top Header Badge & Optional Deselect */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                badgeType === "lime"
                  ? "bg-[#C9FF00] ring-2 ring-[#211F1B]/10"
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
              className="text-[#777168] hover:text-[#211F1B] p-1 rounded-md hover:bg-[#EAE2D3] transition-colors"
              title="Deselect client"
              aria-label="Deselect client"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Client Logo & Verified Name */}
        <div className="flex items-center gap-3 mb-3.5 pb-3 border-b border-[#DCD2C3]/70">
          <div className="relative h-10 w-24 shrink-0 bg-white border border-[#DCD2C3] rounded-lg p-1 flex items-center justify-center">
            <Image
              src={client.logoUrl}
              alt={client.name}
              fill
              className="object-contain p-1"
            />
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-[#211F1B] leading-snug line-clamp-2">
              {client.name}
            </h4>
            <p className="text-[10px] font-mono text-[#777168] mt-0.5 truncate">
              {client.category}
            </p>
          </div>
        </div>

        {/* Factual Scope & Description */}
        <div className="mb-3.5">
          <p className="text-xs font-semibold text-[#211F1B] mb-1">
            {client.scopeTitle || "Custom Merchandise"}
          </p>
          <p className="text-[11px] text-[#777168] leading-relaxed line-clamp-3">
            {client.factualNote || "Custom branded merchandise and print production."}
          </p>
        </div>

        {/* Project Photography Preview (Only when genuine photos exist) */}
        {hasPhotos && (
          <div className="grid grid-cols-2 gap-2 mb-3.5">
            {client.images!.slice(0, 2).map((img, idx) => (
              <div
                key={idx}
                className="relative aspect-4/3 rounded-lg overflow-hidden bg-[#E8DDCC]/40 border border-[#DCD2C3]"
              >
                <Image
                  src={img}
                  alt={`${client.name} work preview ${idx + 1}`}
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
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0);
  const [rotationAngle, setRotationAngle] = useState<number>(0.2); // Initial gentle angle
  const [tiltAngle, setTiltAngle] = useState<number>(0.18); // ~10 deg fixed orbital tilt
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isUserPaused, setIsUserPaused] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number>(0);
  const dragStartY = useRef<number>(0);
  const angleOnDragStart = useRef<number>(0);
  const tiltOnDragStart = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // Fibonacci Sphere unit coordinates
  const spherePoints = useMemo(
    () => computeFibonacciSpherePoints(CLIENT_DIRECTORY.length),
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

  // Automatic Slow Continuous 3D Rotation
  useEffect(() => {
    if (!mounted || shouldReduceMotion || isUserPaused) return;

    let lastTime = performance.now();

    const loop = (time: number) => {
      const delta = time - lastTime;
      lastTime = time;

      if (!isDragging) {
        // Slow rotation: ~48 seconds per full revolution
        // Slow down by 80% on hover for easy inspection
        const step = isHovered ? 0.0002 : 0.0011;
        setRotationAngle((prev) => (prev + step * (delta / 16.6)) % (Math.PI * 2));
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [shouldReduceMotion, isDragging, isHovered, isUserPaused]);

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

    // 0.004 radians per px horizontal drag
    setRotationAngle(angleOnDragStart.current + deltaX * 0.004);
    // Subtle vertical tilt clamped between -0.35 and 0.35 rad
    const newTilt = tiltOnDragStart.current - deltaY * 0.002;
    setTiltAngle(Math.max(-0.35, Math.min(0.35, newTilt)));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // 3D Sphere Geometry Constants
  const desktopRadius = 225; // Globe radius in px
  const focalLength = 650; // Perspective camera focal depth

  // Calculate 3D projected position, orientation, and visibility for every logo
  const projectedLogos = useMemo(() => {
    const cosY = Math.cos(rotationAngle);
    const sinY = Math.sin(rotationAngle);
    const cosX = Math.cos(tiltAngle);
    const sinX = Math.sin(tiltAngle);

    return CLIENT_DIRECTORY.map((client, idx) => {
      const p = spherePoints[idx];

      // 1. Rotate around Y axis by rotationAngle
      const x1 = p.x * cosY + p.z * sinY;
      const y1 = p.y;
      const z1 = -p.x * sinY + p.z * cosY;

      // 2. Rotate around X axis by tiltAngle
      const x2 = x1;
      const y2 = y1 * cosX - z1 * sinX;
      const z2 = y1 * sinX + z1 * cosX;

      // Surface normal vector components in camera space
      const normalZ = z2; // Dot product with camera vector (0, 0, 1)
      const normalX = x2;

      // Unprojected 3D coordinates in sphere volume
      const px = x2 * desktopRadius;
      const py = y2 * desktopRadius;
      const pz = z2 * desktopRadius;

      // Perspective projection
      const perspective = focalLength / (focalLength - pz);
      const screenX = px * perspective;
      const screenY = py * perspective;

      // Facing calculation:
      // normalZ > 0 means the logo is on the front-facing hemisphere.
      // normalZ < 0 means it curves toward the rear.
      const isFront = normalZ > 0.05;
      const depthFactor = (pz + desktopRadius) / (2 * desktopRadius); // 0 (back) to 1 (front)

      // Front logos are crisp, large, and fully opaque.
      // Back logos naturally fade behind the 3D core sphere.
      const opacity = isFront
        ? Math.min(1, 0.45 + 0.55 * Math.pow(normalZ, 0.8))
        : Math.max(0, 0.25 * (normalZ + 0.3));

      // Perspective scale factor
      const scale = Math.max(0.65, Math.min(1.08, perspective * (0.8 + 0.25 * depthFactor)));

      // 3D Tangent angle tilt:
      // When a logo moves toward the left/right rim, it foreshortens naturally in perspective
      const tangentTiltY = Math.asin(Math.max(-1, Math.min(1, normalX))) * (180 / Math.PI) * 0.45;

      const isSelected = selectedIndex === idx;

      return {
        ...client,
        screenX,
        screenY,
        pz,
        scale,
        opacity,
        normalZ,
        isFront,
        tangentTiltY,
        isSelected,
        zIndex: Math.round(pz + desktopRadius + (isSelected ? 100 : 0)),
      };
    });
  }, [rotationAngle, tiltAngle, selectedIndex, spherePoints, desktopRadius, focalLength]);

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

      {/* Atmospheric Soft Studio Ambient Light */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none -z-0"
        style={{
          background:
            "radial-gradient(circle, rgba(201, 255, 0, 0.09) 0%, rgba(251, 247, 239, 0.55) 45%, transparent 72%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── 1. CONCISE EDITORIAL SECTION HEADING ── */}
        <div className="text-center mb-10 sm:mb-14">
          <h2 className="font-serif font-light text-3xl sm:text-4xl md:text-5xl lg:text-[52px] text-[#211F1B] tracking-tight leading-[1.15]">
            The teams behind the{" "}
            <span className="relative inline-block italic font-normal">
              work
              <span className="absolute left-0 bottom-1 sm:bottom-1.5 w-full h-[5px] sm:h-[7px] bg-[#C9FF00] -z-10 rounded-xs" />
            </span>
          </h2>
          <p className="text-[#777168] text-xs sm:text-sm md:text-base max-w-xl mx-auto mt-3 leading-relaxed font-normal">
            Explore the organisations and projects connected to CustomWorks.
          </p>
        </div>

        {/* ── 2. VISUALLY DOMINANT 3D GLOBE & CONNECTED SIDE CARDS ── */}
        <div className="relative flex items-center justify-center min-h-[460px] sm:min-h-[500px] lg:min-h-[540px]">
          
          {/* Left Contextual Story Card (Desktop) */}
          <div className="hidden lg:flex flex-col items-end relative z-20 shrink-0 mr-2 xl:mr-6">
            <AnimatePresence mode="wait">
              <ContextualStoryCard
                key={`left-${activeClient.id}`}
                client={activeClient}
                titleBadge={isUserPaused ? "Selected Client" : "Active Story"}
                badgeType="lime"
                onDeselect={isUserPaused ? handleResumeRotation : undefined}
                isInteractive={true}
              />
            </AnimatePresence>
            {/* Delicate Sand Connecting Hairline to Globe */}
            <div className="w-12 h-px bg-[#DCD2C3] mt-4 self-end mr-4 hidden xl:block" />
          </div>

          {/* ── 3D CENTRAL SPHERICAL CLIENT GLOBE ── */}
          <div
            ref={containerRef}
            className="relative w-[340px] sm:w-[440px] md:w-[480px] lg:w-[520px] h-[340px] sm:h-[440px] md:h-[480px] lg:h-[520px] flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing touch-none select-none my-4 lg:my-0"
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
            {/* Ground Contact Shadow beneath the physical sphere */}
            <div
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[280px] sm:w-[380px] lg:w-[420px] h-[28px] rounded-full pointer-events-none -z-10"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(33, 31, 27, 0.16) 0%, rgba(33, 31, 27, 0.04) 50%, transparent 75%)",
              }}
            />

            {/* Central 3D Spherical Core Body with Specular & Ambient Rim Lighting */}
            <div
              className="absolute w-[270px] sm:w-[360px] md:w-[400px] h-[270px] sm:h-[360px] md:h-[400px] rounded-full pointer-events-none z-10 transition-transform duration-500"
              style={{
                background:
                  "radial-gradient(circle at 35% 28%, #FFFFFF 0%, #FAF5EC 35%, #E9DFC9 75%, #D6C7AE 100%)",
                boxShadow:
                  "inset -26px -26px 52px rgba(55, 45, 30, 0.15), inset 16px 16px 32px rgba(255, 255, 255, 0.95), 0 24px 50px -12px rgba(33, 31, 27, 0.14)",
              }}
            >
              {/* Internal 3D Meridian & Equator Ring Lines */}
              <svg
                viewBox="0 0 400 400"
                fill="none"
                className="w-full h-full opacity-35 overflow-visible"
                aria-hidden="true"
              >
                {/* Equator parallel */}
                <ellipse
                  cx="200"
                  cy="200"
                  rx="195"
                  ry="48"
                  stroke="#8C7F6B"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                {/* Upper latitude */}
                <ellipse
                  cx="200"
                  cy="125"
                  rx="165"
                  ry="38"
                  stroke="#8C7F6B"
                  strokeWidth="0.8"
                />
                {/* Lower latitude */}
                <ellipse
                  cx="200"
                  cy="275"
                  rx="165"
                  ry="38"
                  stroke="#8C7F6B"
                  strokeWidth="0.8"
                />
                {/* Central vertical meridian ellipse */}
                <ellipse
                  cx="200"
                  cy="200"
                  rx="75"
                  ry="195"
                  stroke="#8C7F6B"
                  strokeWidth="1"
                  strokeDasharray="6 8"
                />
              </svg>
            </div>

            {/* 3D Surface-Mounted Logos */}
            {mounted &&
              projectedLogos.map((logo) => {
                if (logo.opacity <= 0.02) return null;

                return (
                  <div
                    key={logo.id}
                    suppressHydrationWarning
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectClient(logo.index);
                    }}
                    className={`absolute transition-shadow duration-200 rounded-xl flex items-center justify-center cursor-pointer select-none ${
                      logo.isSelected
                        ? "border-2 border-[#C9FF00] bg-white shadow-[0_0_20px_rgba(201,255,0,0.7),0_8px_20px_rgba(33,31,27,0.12)] ring-4 ring-[#C9FF00]/20"
                        : "border border-[#DCD2C3] bg-white/95 hover:border-brand-black/30 shadow-[0_3px_10px_rgba(33,31,27,0.06)]"
                    }`}
                    style={{
                      width: logo.isSelected ? "78px" : "68px",
                      height: logo.isSelected ? "48px" : "42px",
                      transform: `translate3d(${logo.screenX.toFixed(2)}px, ${logo.screenY.toFixed(2)}px, 0) rotateY(${logo.tangentTiltY.toFixed(2)}deg) scale(${logo.scale.toFixed(2)})`,
                      opacity: Number(logo.opacity.toFixed(3)),
                      zIndex: logo.zIndex,
                      pointerEvents: logo.isFront ? "auto" : "none",
                      willChange: "transform, opacity",
                    }}
                    title={logo.name}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleSelectClient(logo.index);
                      }
                    }}
                  >
                    <div className="relative w-full h-full flex items-center justify-center p-1 pointer-events-none">
                      <Image
                        src={logo.logoUrl}
                        alt={logo.name}
                        width={62}
                        height={36}
                        loading="lazy"
                        className="object-contain max-h-[85%] max-w-[90%]"
                      />
                    </div>
                  </div>
                );
              })}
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
            {/* Delicate Sand Connecting Hairline to Globe */}
            <div className="w-12 h-px bg-[#DCD2C3] mt-4 self-start ml-4 hidden xl:block" />
          </div>
        </div>

        {/* ── MOBILE / TABLET CONTEXTUAL CARD (BELOW GLOBE) ── */}
        <div className="lg:hidden mt-4 flex justify-center">
          <AnimatePresence mode="wait">
            <ContextualStoryCard
              key={`mobile-${activeClient.id}`}
              client={activeClient}
              titleBadge={isUserPaused ? "Selected Client" : "Active Story"}
              badgeType="lime"
              onDeselect={isUserPaused ? handleResumeRotation : undefined}
              isInteractive={true}
            />
          </AnimatePresence>
        </div>

        {/* ── 3. RESTRAINED INTERACTION GUIDANCE ── */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="text-xs text-[#777168] font-mono tracking-tight text-center">
            Drag to rotate sphere &middot; Click any logo to inspect
          </div>

          {isUserPaused && (
            <button
              onClick={handleResumeRotation}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#DCD2C3] hover:border-[#211F1B]/30 text-xs text-[#211F1B] font-medium transition-colors shadow-3xs"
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
