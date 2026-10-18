"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Layers, MoveHorizontal } from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   VERIFIED CLIENT PROJECTS DATA
────────────────────────────────────────────────────────────── */
export interface ClientProject {
  id: string;
  clientIndex: number;
  logoUrl: string;
  clientName: string;
  description: string;
  images: [string, string];
  category: string;
  tags: string;
  quote?: string;
  author?: string;
  role?: string;
}

const CLIENT_PROJECTS: ClientProject[] = [
  {
    id: "proj-1",
    clientIndex: 0,
    logoUrl: "/customer-list/1.webp",
    clientName: "IEEE Signal Processing Society",
    description:
      "Custom event lanyards produced for their technical event, with branded printing and secure metal fittings.",
    images: [
      "/images/corporate-work/02-spectrum-labs-ieee-lanyards.webp",
      "/images/corporate-work/04-ieee-event-banner.webp",
    ],
    category: "Event Merchandise",
    tags: "Lanyards · ID Cards · Event Kits",
    quote: "The logo print on our event lanyards was incredibly sharp. Everything arrived ahead of our symposium schedule!",
    author: "Dr. Sandeep Kumar",
    role: "Faculty Coordinator",
  },
  {
    id: "proj-2",
    clientIndex: 1,
    logoUrl: "/customer-list/2.webp",
    clientName: "DecodeX",
    description:
      "Custom identity cards for volunteers and organisers, with branded printing and premium finish.",
    images: [
      "/images/corporate-work/11-decodex-volunteer-id-cards.webp",
      "/images/corporate-work/03-decodex-lanyards.webp",
    ],
    category: "Event Identity",
    tags: "ID Cards · Lanyards · Badges",
    quote: "Flawless badge lamination and lanyard printing. Elevated the entire credentialing experience for our team.",
    author: "Kunal Shah",
    role: "Operations Lead",
  },
  {
    id: "proj-3",
    clientIndex: 2,
    logoUrl: "/customer-list/3.webp",
    clientName: "CORLE",
    description:
      "Heavy-duty satin-finish custom lanyards and laminated badges for annual summit attendees.",
    images: [
      "/images/corporate-work/06-core-branded-lanyards.webp",
      "/images/corporate-work/12-core-event-id-cards.webp",
    ],
    category: "Corporate Identity",
    tags: "Satin Lanyards · Badges · Wristbands",
    quote: "The satin finish and custom hardware were unmatched. CustomWorks delivered on our strict brand guidelines.",
    author: "Ramesh Hegde",
    role: "Brand Director",
  },
  {
    id: "proj-4",
    clientIndex: 3,
    logoUrl: "/customer-list/4.webp",
    clientName: "MISTA",
    description:
      "High-density screen-printed cotton tees with custom inner neck labels and drop-shoulder fits.",
    images: [
      "/images/corporate-work/05-custom-black-tshirts.webp",
      "/images/corporate-work/10-custom-white-tshirts.webp",
    ],
    category: "Team Apparel",
    tags: "Crewnecks · Screen Printing · Heavy Cotton",
    quote: "Comfortable 240 GSM combed cotton and vibrant puff printing. Our team absolutely loves wearing these.",
    author: "Anjali Sharma",
    role: "Design Coordinator",
  },
  {
    id: "proj-5",
    clientIndex: 4,
    logoUrl: "/customer-list/5.webp",
    clientName: "Nail of Tales",
    description:
      "Soft-touch laminated business cards with spot UV gloss detailing and gold foil accents.",
    images: [
      "/images/corporate-work/01-nail-of-tales-business-cards.webp",
      "/images/corporate-work/07-personalised-photo-cards.webp",
    ],
    category: "Brand Stationery",
    tags: "Visiting Cards · Gold Foil · Spot UV",
    quote: "Clients always ask where we got our business cards printed. The velvet matte texture makes an instant impression.",
    author: "Pooja Varma",
    role: "Founder",
  },
  {
    id: "proj-6",
    clientIndex: 5,
    logoUrl: "/customer-list/6.webp",
    clientName: "TEDx BMSITM",
    description:
      "Custom conference delegate merchandise, attendee keepsakes, and personalized photo print cards.",
    images: [
      "/images/corporate-work/07-personalised-photo-cards.webp",
      "/images/corporate-work/08-custom-text-printing.webp",
    ],
    category: "Conference Merchandise",
    tags: "Keepsake Cards · Gift Kits · Delegate Badges",
    quote: "Our fest delegate kits came out spectacular! CustomWorks helped us execute tight deadlines with zero compromise on quality.",
    author: "Gaurav Gowda",
    role: "Lead Organizer",
  },
];

// All 18 Client Logos distributed on the 3D Sphere
const ALL_GLOBE_LOGOS = Array.from({ length: 18 }, (_, i) => ({
  id: `logo-${i + 1}`,
  index: i,
  logoUrl: `/customer-list/${i + 1}.webp`,
  name:
    i === 0
      ? "IEEE Signal Processing Society"
      : i === 1
      ? "DecodeX"
      : i === 2
      ? "CORLE"
      : i === 3
      ? "MISTA"
      : i === 4
      ? "Nail of Tales"
      : i === 5
      ? "TEDx BMSITM"
      : i === 6
      ? "BOUNCE"
      : i === 7
      ? "IRIS"
      : i === 8
      ? "Prathyaksha Fashion"
      : i === 9
      ? "Clayflora"
      : i === 10
      ? "Team Arion"
      : i === 11
      ? "Brahmagiri"
      : i === 12
      ? "Cluticle Culture"
      : i === 13
      ? "Barabari"
      : i === 14
      ? "Spectrum Labs"
      : i === 15
      ? "Volunteer ID"
      : i === 16
      ? "Core Summit"
      : "Tech Society",
}));

/* ─────────────────────────────────────────────────────────────
   3D FIBONACCI SPHERE COORDINATES COMPUTATION
────────────────────────────────────────────────────────────── */
interface SpherePoint {
  x: number;
  y: number;
  z: number;
}

function getFibonacciSpherePoints(samples: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle in radians

  for (let i = 0; i < samples; i++) {
    const y = 1 - (i / (samples - 1)) * 2; // y goes from 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = phi * i;

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    points.push({ x, y, z });
  }

  return points;
}

/* ─────────────────────────────────────────────────────────────
   PROJECT SHOWCASE CARD COMPONENT
────────────────────────────────────────────────────────────── */
function ProjectShowcaseCard({
  project,
  indexNum,
  totalNum,
  isReceding = false,
  recedingDirection = "left",
}: {
  project: ClientProject;
  indexNum: number;
  totalNum: number;
  isReceding?: boolean;
  recedingDirection?: "left" | "right";
}) {
  const formattedIndex = String(indexNum + 1).padStart(2, "0");
  const formattedTotal = String(totalNum).padStart(2, "0");

  if (isReceding) {
    return (
      <div
        className={`w-[300px] sm:w-[340px] md:w-[370px] bg-[#FBF7EF] border border-[#DCD2C3] rounded-3xl p-6 sm:p-7 shadow-[0_8px_24px_rgba(33,31,27,0.04)] pointer-events-none select-none transition-all duration-500 ${
          recedingDirection === "left"
            ? "scale-[0.84] opacity-35 -rotate-y-[24deg] translate-x-12"
            : "scale-[0.84] opacity-35 rotate-y-[24deg] -translate-x-12"
        }`}
        aria-hidden="true"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="relative h-10 w-28">
            <Image
              src={project.logoUrl}
              alt={project.clientName}
              fill
              className="object-contain object-left filter grayscale"
            />
          </div>
          <span className="text-xs font-mono font-medium text-[#777168]">
            {formattedIndex} / {formattedTotal}
          </span>
        </div>
        <p className="text-xs text-[#777168] leading-relaxed line-clamp-2 mb-4">
          {project.description}
        </p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {project.images.map((img, i) => (
            <div
              key={i}
              className="relative aspect-4/3 rounded-xl overflow-hidden bg-[#E8DDCC]/30 border border-[#DCD2C3]/60"
            >
              <Image src={img} alt={project.clientName} fill className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      key={project.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full max-w-[340px] sm:max-w-[370px] md:max-w-[400px] bg-[#FBF7EF] border border-[#DCD2C3] rounded-3xl p-6 sm:p-7 shadow-[0_16px_40px_rgba(33,31,27,0.06),0_2px_8px_rgba(33,31,27,0.03)] flex flex-col justify-between group transition-all duration-300 hover:shadow-[0_20px_48px_rgba(33,31,27,0.08)]"
    >
      <div>
        {/* Top Header: Client Logo & Step Counter */}
        <div className="flex items-center justify-between mb-4">
          <div className="relative h-11 w-36">
            <Image
              src={project.logoUrl}
              alt={project.clientName}
              fill
              className="object-contain object-left"
            />
          </div>
          <span className="text-xs font-mono font-semibold text-[#777168]">
            {formattedIndex} <span className="opacity-40">/</span> {formattedTotal}
          </span>
        </div>

        {/* Project Description */}
        <p className="text-xs sm:text-sm text-[#777168] leading-relaxed mb-5 font-normal">
          {project.description}
        </p>

        {/* Dual Project Photo Gallery */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {project.images.map((img, idx) => (
            <div
              key={idx}
              className="relative aspect-4/3 rounded-xl overflow-hidden bg-[#E8DDCC]/30 border border-[#DCD2C3]/70 group-hover:border-[#DCD2C3] transition-colors"
            >
              <Image
                src={img}
                alt={`${project.clientName} work ${idx + 1}`}
                fill
                sizes="(max-width: 768px) 150px, 180px"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Category Pill & Action Link */}
      <Link
        href="/corporate"
        className="w-full bg-[#F2ECE0] border border-[#DCD2C3] hover:border-brand-black/20 rounded-full px-4 py-2.5 flex items-center justify-between transition-colors group/pill"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-6 h-6 rounded-md bg-[#E8DDCC] flex items-center justify-center shrink-0 text-[#211F1B]">
            <Layers size={13} className="stroke-[2.2]" />
          </div>
          <div className="text-left overflow-hidden">
            <p className="text-xs font-bold text-[#211F1B] leading-none truncate">
              {project.category}
            </p>
            <p className="text-[10px] text-[#777168] leading-tight truncate mt-0.5">
              {project.tags}
            </p>
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-white border border-[#DCD2C3] flex items-center justify-center text-[#211F1B] shrink-0 group-hover/pill:bg-[#C9FF00] group-hover/pill:border-[#C9FF00] transition-colors ml-2">
          <ArrowRight size={13} className="stroke-[2.5]" />
        </div>
      </Link>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN CLIENT GLOBE SHOWCASE COMPONENT
────────────────────────────────────────────────────────────── */
export default function ClientGlobeShowcase() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [rotationAngle, setRotationAngle] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const dragStartX = useRef<number>(0);
  const initialAngleOnDrag = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const lastXRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Fibonacci Sphere base positions
  const spherePoints = useMemo(() => getFibonacciSpherePoints(ALL_GLOBE_LOGOS.length), []);

  // Current active project
  const currentProject = CLIENT_PROJECTS[selectedIndex % CLIENT_PROJECTS.length];
  // Next project for the right side card
  const nextProjectIndex = (selectedIndex + 1) % CLIENT_PROJECTS.length;
  const nextProject = CLIENT_PROJECTS[nextProjectIndex];
  // Previous project for left receding card
  const prevProjectIndex = (selectedIndex - 1 + CLIENT_PROJECTS.length) % CLIENT_PROJECTS.length;
  const prevProject = CLIENT_PROJECTS[prevProjectIndex];
  // Far right project for right receding card
  const farNextProjectIndex = (selectedIndex + 2) % CLIENT_PROJECTS.length;
  const farNextProject = CLIENT_PROJECTS[farNextProjectIndex];

  // Automatic Rotation Animation Loop (~45s per full revolution)
  useEffect(() => {
    if (shouldReduceMotion) return;

    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      if (!isDragging) {
        // Slow rotation: ~0.0035 radians per frame (smooth cinematic speed)
        // If hovered, slow down by 75% for deliberate contemplation
        const speed = isHovered ? 0.0003 : 0.0012;
        setRotationAngle((prev) => prev + speed * (delta / 16.6));
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isDragging, isHovered, shouldReduceMotion]);

  // Handle Drag Interaction (Mouse & Touch)
  const handlePointerDown = (clientX: number) => {
    setIsDragging(true);
    dragStartX.current = clientX;
    initialAngleOnDrag.current = rotationAngle;
    lastXRef.current = clientX;
    velocityRef.current = 0;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDragging) return;
    const deltaX = clientX - dragStartX.current;
    // 0.0055 radians per pixel moved
    setRotationAngle(initialAngleOnDrag.current + deltaX * 0.0055);
    velocityRef.current = clientX - lastXRef.current;
    lastXRef.current = clientX;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Projected 3D Card Positions
  const radius = 195; // Radius of the 3D globe in pixels
  const focalLength = 620; // Perspective focal depth
  const tiltAngle = (12 * Math.PI) / 180; // 12-degree fixed orbital tilt

  const projectedCards = useMemo(() => {
    return ALL_GLOBE_LOGOS.map((logo, i) => {
      const point = spherePoints[i];

      // Rotate around Y axis by rotationAngle
      const cosA = Math.cos(rotationAngle);
      const sinA = Math.sin(rotationAngle);

      const x1 = point.x * cosA + point.z * sinA;
      const y1 = point.y;
      const z1 = -point.x * sinA + point.z * cosA;

      // Apply subtle tilt around X axis
      const cosT = Math.cos(tiltAngle);
      const sinT = Math.sin(tiltAngle);

      const x2 = x1;
      const y2 = y1 * cosT - z1 * sinT;
      const z2 = y1 * sinT + z1 * cosT;

      // Unprojected 3D position
      const px = x2 * radius;
      const py = y2 * radius;
      const pz = z2 * radius;

      // Perspective projection
      const perspectiveScale = focalLength / (focalLength - pz);
      const screenX = px * perspectiveScale;
      const screenY = py * perspectiveScale;

      // Depth attenuation
      const isFront = pz > -30;
      const depthFactor = (pz + radius) / (2 * radius); // 0 (back) to 1 (front)
      const opacity = Math.max(0.3, Math.min(1, 0.4 + 0.6 * depthFactor));
      const cardScale = Math.max(0.65, Math.min(1.05, perspectiveScale * (0.8 + 0.25 * depthFactor)));
      const zIndex = Math.round(pz + radius);

      const isCurrentSelected = i === selectedIndex % CLIENT_PROJECTS.length;

      return {
        ...logo,
        screenX,
        screenY,
        cardScale,
        opacity,
        zIndex,
        isFront,
        isCurrentSelected,
      };
    });
  }, [rotationAngle, selectedIndex, spherePoints, radius, focalLength, tiltAngle]);

  const selectProjectByIndex = useCallback((idx: number) => {
    setSelectedIndex(idx % CLIENT_PROJECTS.length);
  }, []);

  return (
    <section
      id="testimonials"
      className="relative py-20 sm:py-24 overflow-hidden bg-[#F5EFE4] text-[#211F1B] select-none"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="CustomWorks Client Showcase and Projects"
    >
      {/* Anchor targets to preserve existing anchor links seamlessly */}
      <div id="customer-love" className="absolute -top-24" aria-hidden="true" />
      <div id="partners" className="absolute -top-24" aria-hidden="true" />

      {/* Subtle Ambient Studio Lighting Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none -z-0"
        style={{
          background:
            "radial-gradient(circle, rgba(201, 255, 0, 0.08) 0%, rgba(251, 247, 239, 0.5) 45%, transparent 70%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── SECTION HEADER ── */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="font-serif font-light text-3xl sm:text-4xl md:text-5xl lg:text-[56px] text-[#211F1B] tracking-tight leading-[1.15]">
            The teams behind{" "}
            <span className="relative inline-block italic font-normal">
              our journey
              <span className="absolute left-0 bottom-1 sm:bottom-1.5 w-full h-[6px] sm:h-[8px] bg-[#C9FF00] -z-10 rounded-xs" />
            </span>
          </h2>
          <p className="text-[#777168] text-xs sm:text-sm md:text-base max-w-xl mx-auto mt-4 leading-relaxed font-normal">
            From college chapters and startups to growing businesses, we&apos;ve had the
            opportunity to work with some amazing teams.
          </p>
        </div>

        {/* ── 3D SHOWCASE & CLIENT GLOBE STAGE ── */}
        <div className="relative flex items-center justify-center min-h-[440px] sm:min-h-[480px] lg:min-h-[520px]">
          
          {/* Left Receding Perspective Card (Desktop Only) */}
          <div className="hidden 2xl:block absolute left-[-40px] z-0">
            <ProjectShowcaseCard
              project={prevProject}
              indexNum={prevProjectIndex}
              totalNum={CLIENT_PROJECTS.length}
              isReceding={true}
              recedingDirection="left"
            />
          </div>

          {/* Left Active Card (Desktop / Tablet) */}
          <div className="hidden lg:block relative z-20 shrink-0 mr-4 xl:mr-8">
            <AnimatePresence mode="wait">
              <ProjectShowcaseCard
                key={currentProject.id}
                project={currentProject}
                indexNum={selectedIndex % CLIENT_PROJECTS.length}
                totalNum={CLIENT_PROJECTS.length}
              />
            </AnimatePresence>
          </div>

          {/* ── CENTER ROTATING 3D CLIENT GLOBE ── */}
          <div
            className="relative w-[340px] sm:w-[420px] md:w-[460px] h-[340px] sm:h-[420px] md:h-[460px] flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing touch-none select-none my-6 lg:my-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
              setIsHovered(false);
              setIsDragging(false);
            }}
            onMouseDown={(e) => handlePointerDown(e.clientX)}
            onMouseMove={(e) => handlePointerMove(e.clientX)}
            onMouseUp={handlePointerUp}
            onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
            onTouchMove={(e) => handlePointerMove(e.touches[0].clientX)}
            onTouchEnd={handlePointerUp}
            style={{ perspective: "1000px" }}
          >
            {/* Subtle Delicate Orbital SVG Rings around Sphere */}
            <svg
              viewBox="0 0 460 460"
              fill="none"
              className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
              aria-hidden="true"
            >
              {/* Primary tilted orbital ellipse */}
              <ellipse
                cx="230"
                cy="230"
                rx="215"
                ry="80"
                stroke="rgba(201, 255, 0, 0.28)"
                strokeWidth="1.2"
                transform="rotate(-18 230 230)"
                strokeDasharray="4 6"
              />
              {/* Secondary delicate background ring */}
              <ellipse
                cx="230"
                cy="230"
                rx="205"
                ry="72"
                stroke="rgba(220, 210, 195, 0.45)"
                strokeWidth="1"
                transform="rotate(22 230 230)"
              />
            </svg>

            {/* Spherical Logo Cards in 3D Space */}
            {projectedCards.map((card) => {
              return (
                <div
                  key={card.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectProjectByIndex(card.index);
                  }}
                  className={`absolute transition-shadow duration-300 rounded-2xl flex items-center justify-center p-2.5 sm:p-3 cursor-pointer ${
                    card.isCurrentSelected
                      ? "border-2 border-[#C9FF00] bg-white shadow-[0_0_24px_rgba(201,255,0,0.5),0_10px_24px_rgba(33,31,27,0.1)] ring-4 ring-[#C9FF00]/15"
                      : "border border-[#DCD2C3] bg-[#FBF7EF] hover:border-brand-black/25 shadow-[0_4px_14px_rgba(33,31,27,0.05)]"
                  }`}
                  style={{
                    width: card.isCurrentSelected ? "106px" : "96px",
                    height: card.isCurrentSelected ? "72px" : "64px",
                    transform: `translate3d(${card.screenX}px, ${card.screenY}px, 0) scale(${card.cardScale})`,
                    opacity: card.opacity,
                    zIndex: card.zIndex,
                    pointerEvents: card.isFront ? "auto" : "none",
                    willChange: "transform, opacity",
                  }}
                  title={card.name}
                >
                  <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
                    <Image
                      src={card.logoUrl}
                      alt={card.name}
                      width={84}
                      height={50}
                      loading="lazy"
                      className="object-contain max-h-[85%] max-w-[90%]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Active Card (Desktop / Tablet) */}
          <div className="hidden lg:block relative z-20 shrink-0 ml-4 xl:ml-8">
            <AnimatePresence mode="wait">
              <ProjectShowcaseCard
                key={nextProject.id}
                project={nextProject}
                indexNum={nextProjectIndex}
                totalNum={CLIENT_PROJECTS.length}
              />
            </AnimatePresence>
          </div>

          {/* Right Receding Perspective Card (Desktop Only) */}
          <div className="hidden 2xl:block absolute right-[-40px] z-0">
            <ProjectShowcaseCard
              project={farNextProject}
              indexNum={farNextProjectIndex}
              totalNum={CLIENT_PROJECTS.length}
              isReceding={true}
              recedingDirection="right"
            />
          </div>
        </div>

        {/* ── MOBILE / TABLET DEDICATED PROJECT CARD ── */}
        <div className="lg:hidden mt-6 flex justify-center">
          <AnimatePresence mode="wait">
            <ProjectShowcaseCard
              key={`mobile-${currentProject.id}`}
              project={currentProject}
              indexNum={selectedIndex % CLIENT_PROJECTS.length}
              totalNum={CLIENT_PROJECTS.length}
            />
          </AnimatePresence>
        </div>

        {/* ── BOTTOM CONTROLS & INTERACTION GUIDE ── */}
        <div className="mt-12 sm:mt-14 flex flex-col items-center gap-4">
          {/* Progress Slider Track with Lime Dot */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-semibold text-[#777168]">
              {String((selectedIndex % CLIENT_PROJECTS.length) + 1).padStart(2, "0")}
            </span>
            <div className="relative w-36 sm:w-48 h-1 bg-[#DCD2C3] rounded-full overflow-hidden">
              <motion.div
                className="absolute top-0 bottom-0 left-0 bg-[#C9FF00] rounded-full"
                animate={{
                  width: `${
                    (((selectedIndex % CLIENT_PROJECTS.length) + 1) / CLIENT_PROJECTS.length) * 100
                  }%`,
                }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
            <span className="text-xs font-mono font-semibold text-[#777168]">
              {String(CLIENT_PROJECTS.length).padStart(2, "0")}
            </span>
          </div>

          {/* Interaction Guide Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FBF7EF] border border-[#DCD2C3] text-xs font-medium text-[#777168] shadow-3xs">
            <MoveHorizontal size={14} className="text-[#211F1B]" />
            <span>Drag to explore</span>
          </div>
        </div>
      </div>
    </section>
  );
}
