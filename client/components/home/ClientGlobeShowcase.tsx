"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useSiteContent, TestimonialItem } from "@/lib/site-content";

/* ─────────────────────────────────────────────────────────────
   DEFAULT 18 CLIENT REVIEWS (FALLBACK IF DB IS OFFLINE)
────────────────────────────────────────────────────────────── */
export const DEFAULT_GLOBE_REVIEWS: TestimonialItem[] = [
  {
    id: "client-1",
    name: "IEEE Signal Processing Society",
    role: "Organising Committee",
    review:
      "The print quality was immaculate and delivery was right on schedule. The CustomWorks team made the entire ordering process seamless for our symposium.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/1.webp",
    active: true,
  },
  {
    id: "client-2",
    name: "BOUNCE",
    role: "Brand & Creative Lead",
    review:
      "Flawless color reproduction and premium finish. Our brand merchandise came out looking sharp and received great feedback from everyone.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/2.webp",
    active: true,
  },
  {
    id: "client-3",
    name: "Bright Life Educational Trust",
    role: "Trust Coordinator",
    review:
      "Exceptional attention to detail and reliable service. Everything was neatly packed and delivered within our timeline.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/3.webp",
    active: true,
  },
  {
    id: "client-4",
    name: "MISTA",
    role: "Team Coordinator",
    review:
      "Top-notch fabric quality and solid screen printing. The prints have held up really well even after multiple washes.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/4.webp",
    active: true,
  },
  {
    id: "client-5",
    name: "IRIS Forum NMIT",
    role: "Core Team Member",
    review:
      "CustomWorks handled our bulk order with great care. The print clarity exceeded our expectations and made our event stand out.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/5.webp",
    active: true,
  },
  {
    id: "client-6",
    name: "Utsaha Vaibhava (BMSIT&M)",
    role: "Fest Organising Committee",
    review:
      "CustomWorks handled our college fest merchandise with great care. The print clarity, vibrant colors, and fast delivery made our event coordination completely stress-free.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/6.webp",
    active: true,
  },
  {
    id: "client-7",
    name: "Semiconductors for Optoelectronic Devices",
    role: "Symposium Secretariat",
    review:
      "Professional print standards and elegant cardstock finish. Truly elevated the look of our conference materials.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/7.webp",
    active: true,
  },
  {
    id: "client-8",
    name: "CRCLE",
    role: "Design Lead",
    review:
      "Great communication, sharp execution, and premium feel. Exactly what we envisioned for our studio merchandise.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/8.webp",
    active: true,
  },
  {
    id: "client-9",
    name: "Team Arion",
    role: "Motorsports Team Lead",
    review:
      "Outstanding print durability and comfortable materials. The entire crew loved the finish and detailing.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/9.webp",
    active: true,
  },
  {
    id: "client-10",
    name: "Cuticle Culture",
    role: "Studio Founder",
    review:
      "Loved the quality and clean finish! The colors turned out vibrant and the customer service was quick and supportive.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/10.webp",
    active: true,
  },
  {
    id: "client-11",
    name: "SE Studio",
    role: "Creative Director",
    review:
      "Reliable quality and great value. The team accommodated our specific customisation requests without any hassle.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/11.webp",
    active: true,
  },
  {
    id: "client-12",
    name: "JP Fitness",
    role: "Operations Manager",
    review:
      "Comfortable apparel, breathable fabric, and durable printing. Perfect for our fitness community.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/12.webp",
    active: true,
  },
  {
    id: "client-13",
    name: "MS Fabrications",
    role: "Operations Head",
    review:
      "Durable, high-grade materials and neat finish. Highly recommend CustomWorks for reliable bulk orders.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/13.webp",
    active: true,
  },
  {
    id: "client-14",
    name: "Prathyaksha Fashion",
    role: "Production Manager",
    review:
      "Fine print precision, premium stock, and quick turnaround. A pleasure to collaborate with for custom merchandise.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/14.webp",
    active: true,
  },
  {
    id: "client-15",
    name: "Clayflora.co",
    role: "Artisan Studio Lead",
    review:
      "Beautiful craftsmanship and attention to subtle texture details. Everything arrived safely and beautifully packaged.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/15.webp",
    active: true,
  },
  {
    id: "client-16",
    name: "Brahmagiri Tea & Coffee",
    role: "Retail & Brand Manager",
    review:
      "Rich colors, accurate branding, and sturdy packaging. CustomWorks delivers consistent quality every single time.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/16.webp",
    active: true,
  },
  {
    id: "client-17",
    name: "TEDx BMSITM",
    role: "Convenor & Organising Team",
    review:
      "The delegate deliverables were a huge hit! Crisp printing, vibrant colors, and dependable delivery right before our conference.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/17.webp",
    active: true,
  },
  {
    id: "client-18",
    name: "Vriddhi Vasthram",
    role: "Brand Director",
    review:
      "Superb print quality and excellent fabric touch. They really understand customisation and bulk production standards.",
    rating: 5,
    gender: "neutral",
    avatarUrl: "/customer-list/18.webp",
    active: true,
  },
];

// Backwards-compatible export
export const CLIENT_REVIEWS = DEFAULT_GLOBE_REVIEWS;
export type ClientReviewItem = TestimonialItem;

// Total cards on the 3D globe (repeated to create a dense, filled sphere)
const TOTAL_GLOBE_NODES = 32;

/* ─────────────────────────────────────────────────────────────
   3D SPHERICAL DISTRIBUTION (FIBONACCI LATTICE)
────────────────────────────────────────────────────────────── */
interface CardPosition {
  phi: number;
  theta: number;
}

function computeCardPositions(total: number): CardPosition[] {
  const points: CardPosition[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5)); // ~137.508°

  for (let i = 0; i < total; i++) {
    const y = 0.82 * (1 - ((i + 0.5) / total) * 2);
    const azimuthRad = goldenAngle * i;
    const elevationRad = Math.asin(y);

    const phiDeg = (azimuthRad * (180 / Math.PI)) % 360;
    const thetaDeg = elevationRad * (180 / Math.PI);

    points.push({ phi: phiDeg, theta: thetaDeg });
  }

  return points;
}

/* ─────────────────────────────────────────────────────────────
   SIDE TESTIMONIAL REVIEW CARD (CLIENT LOGO + 1-5 STARS + QUOTE)
────────────────────────────────────────────────────────────── */
function TestimonialReviewCard({
  review,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
}: {
  review: TestimonialItem;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const logoSrc = review.avatarUrl || `/customer-list/${(currentIndex % 18) + 1}.webp`;

  return (
    <motion.div
      key={review.id || `review-${currentIndex}`}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="w-full max-w-[320px] sm:max-w-[340px] lg:max-w-[360px] bg-[#FAF6EE] border border-[#DCD2C3] rounded-3xl p-5 sm:p-6 shadow-[0_16px_36px_rgba(33,31,27,0.06),0_2px_6px_rgba(33,31,27,0.03)] flex flex-col justify-between relative group text-[color:var(--cw-ink2)]"
    >
      <div>
        {/* Top Header: Star Rating & Prev/Next Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1">
            {Array.from({ length: review.rating || 5 }).map((_, s) => (
              <Star
                key={s}
                size={14}
                className="fill-amber-400 text-amber-400 stroke-[1.5]"
              />
            ))}
          </div>

          <div className="flex items-center gap-1 text-[#777168]">
            <button
              onClick={onPrev}
              className="p-1 rounded-full hover:bg-black/5 hover:text-[color:var(--cw-ink2)] transition-colors cursor-pointer"
              title="Previous client review"
              aria-label="Previous review"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="font-mono text-[11px] px-1 font-semibold text-[#777168]">
              {currentIndex + 1}/{totalCount}
            </span>
            <button
              onClick={onNext}
              className="p-1 rounded-full hover:bg-black/5 hover:text-[color:var(--cw-ink2)] transition-colors cursor-pointer"
              title="Next client review"
              aria-label="Next review"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Big Stylized Quote Mark + Quote Text */}
        <div className="relative mb-5 min-h-[90px] flex items-center">
          <Quote
            size={28}
            className="text-[color:var(--cw-lime)] absolute -top-1 -left-1 opacity-70 -z-0 pointer-events-none"
          />
          <p className="font-dm-sans text-xs sm:text-[13px] md:text-sm text-[#3E3933] italic leading-relaxed relative z-10 pl-5">
            &ldquo;{review.review}&rdquo;
          </p>
        </div>
      </div>

      {/* Client Identity Block */}
      <div className="flex items-center gap-3 pt-3.5 border-t border-[#DCD2C3]/70">
        <div className="relative h-11 w-20 shrink-0 bg-white border border-[#DCD2C3] rounded-xl p-1.5 flex items-center justify-center overflow-hidden shadow-2xs">
          <Image
            src={logoSrc}
            alt={review.name}
            fill
            sizes="80px"
            className="object-contain p-1 drop-shadow-2xs"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        </div>
        <div className="overflow-hidden">
          <h4 className="font-dm-sans text-xs font-bold text-[color:var(--cw-ink2)] leading-snug truncate">
            {review.name}
          </h4>
          <p className="font-mono text-[10px] text-[#777168] mt-0.5 truncate">
            {review.role}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────────────
   MAIN 3D CLIENT GLOBE & TESTIMONIAL SHOWCASE (DYNAMIC)
────────────────────────────────────────────────────────────── */
export default function ClientGlobeShowcase() {
  const shouldReduceMotion = useReducedMotion();
  const { content } = useSiteContent();

  const [mounted, setMounted] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [activeClientIndex, setActiveClientIndex] = useState<number>(0);
  const [hoveredNodeIndex, setHoveredNodeIndex] = useState<number | null>(null);

  // Rotation angles in degrees
  const [rotationAngle, setRotationAngle] = useState<number>(30);
  const [tiltAngle, setTiltAngle] = useState<number>(14);

  // Drag interaction states
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Responsive dimensions for 3D sphere radius & card size
  const [dimensions, setDimensions] = useState({
    radius: 280,
    cardW: 130,
    cardH: 84,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number>(0);
  const dragStartY = useRef<number>(0);
  const angleOnDragStart = useRef<number>(0);
  const tiltOnDragStart = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // Active dynamic reviews from CMS / DB, fallback to DEFAULT_GLOBE_REVIEWS
  const dynamicReviews = useMemo(() => {
    const list = (content?.testimonials || []).filter((t) => t.active !== false);
    return list.length > 0 ? list : DEFAULT_GLOBE_REVIEWS;
  }, [content?.testimonials]);

  // Repeat reviews across 32 spherical nodes to make the globe dense & filled
  const globeNodes = useMemo(() => {
    return Array.from({ length: TOTAL_GLOBE_NODES }, (_, i) => {
      const client = dynamicReviews[i % dynamicReviews.length];
      const logoUrl = client.avatarUrl || `/customer-list/${(i % 18) + 1}.webp`;
      const isDark = logoUrl.includes("4.webp") || client.name.toLowerCase().includes("mista");

      return {
        nodeKey: `globe-node-${i}`,
        nodeIndex: i,
        clientIndex: i % dynamicReviews.length,
        logoUrl,
        name: client.name,
        role: client.role,
        review: client.review,
        rating: client.rating || 5,
        bgTheme: isDark ? ("dark" as const) : ("light" as const),
      };
    });
  }, [dynamicReviews]);

  // Compute 32 spherical positions
  const cardPositions = useMemo(
    () => computeCardPositions(TOTAL_GLOBE_NODES),
    []
  );

  // Responsive sizing & offscreen pause observer
  useEffect(() => {
    const updateDimensions = () => {
      const w = window.innerWidth;
      if (w < 380) {
        setDimensions({ radius: 138, cardW: 84, cardH: 54 });
      } else if (w < 480) {
        setDimensions({ radius: 155, cardW: 94, cardH: 60 });
      } else if (w < 640) {
        setDimensions({ radius: 185, cardW: 108, cardH: 70 });
      } else if (w < 1024) {
        setDimensions({ radius: 225, cardW: 120, cardH: 78 });
      } else {
        setDimensions({ radius: 285, cardW: 130, cardH: 84 });
      }
    };

    const initialFrame = window.requestAnimationFrame(() => {
      setMounted(true);
      updateDimensions();
    });
    window.addEventListener("resize", updateDimensions);

    let observer: IntersectionObserver | undefined;
    if (sectionRef.current && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting);
        },
        { threshold: 0.1 }
      );
      observer.observe(sectionRef.current);
    }

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener("resize", updateDimensions);
      observer?.disconnect();
    };

    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Continuous 3D Auto-Rotation loop
  useEffect(() => {
    if (!mounted || !isVisible || shouldReduceMotion || isDragging) return;

    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      const speed = isHovered ? 0.035 : 0.13;
      setRotationAngle((prev) => (prev + speed * (delta / 16.66)) % 360);

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [mounted, isVisible, shouldReduceMotion, isDragging, isHovered]);

  // Pointer Drag Handlers (Supports Mouse and Touch)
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

    setRotationAngle((angleOnDragStart.current + deltaX * 0.38) % 360);

    const newTilt = tiltOnDragStart.current - deltaY * 0.25;
    setTiltAngle(Math.max(-42, Math.min(42, newTilt)));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleSelectClient = useCallback((clientIdx: number) => {
    setActiveClientIndex(clientIdx);
  }, []);

  const handlePrevReview = useCallback(() => {
    setActiveClientIndex((prev) =>
      prev === 0 ? dynamicReviews.length - 1 : prev - 1
    );
  }, [dynamicReviews.length]);

  const handleNextReview = useCallback(() => {
    setActiveClientIndex((prev) =>
      (prev + 1) % dynamicReviews.length
    );
  }, [dynamicReviews.length]);

  const activeReview = dynamicReviews[activeClientIndex % dynamicReviews.length] || dynamicReviews[0];

  return (
    <section
      ref={sectionRef}
      id="clients"
      className="relative w-full py-16 sm:py-20 md:py-24 overflow-hidden bg-[#FAF6EE] select-none"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, var(--cw-glow-1) 0%, var(--cw-glow-2) 65%, var(--cw-glow-3) 100%)",
      }}
      aria-label="CustomWorks Client Directory and Testimonials"
    >
      {/* Anchor targets to preserve existing page navigation */}
      <div id="customer-love" className="absolute -top-24" aria-hidden="true" />
      <div id="partners" className="absolute -top-24" aria-hidden="true" />
      <div id="testimonials" className="absolute -top-24" aria-hidden="true" />

      {/* Atmospheric Soft Light Studio Vignette */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] sm:w-[900px] h-[720px] sm:h-[900px] rounded-full pointer-events-none -z-0 opacity-80"
        style={{
          background:
            "radial-gradient(circle, rgba(201, 255, 0, 0.07) 0%, rgba(251, 247, 239, 0.55) 45%, transparent 72%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">
        {/* ── 1. SECTION HEADER ── */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-anton uppercase tracking-tight text-[color:var(--cw-ink2)] leading-[1.08]">
            THE TEAMS BEHIND{" "}
            <span className="relative inline-block bg-[color:var(--cw-lime)] px-3.5 py-0.5 rounded-[.12em] text-[color:var(--cw-ink2)] shadow-xs">
              THE WORK
            </span>
          </h2>

          <p className="font-dm-sans text-xs sm:text-sm md:text-base text-[#777168] max-w-lg mx-auto mt-3.5 leading-relaxed font-normal">
            Click any client on the 3D globe to see what they said about working with CustomWorks.
          </p>
        </div>

        {/* ── 2. 3D ROTATING GLOBE WITH SIDE DYNAMIC TESTIMONIAL REVIEW CARD ── */}
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14 min-h-[460px] sm:min-h-[520px] lg:min-h-[580px]">
          
          {/* Central 3D Globe */}
          <div
            ref={containerRef}
            className="relative w-[290px] xs:w-[340px] sm:w-[460px] md:w-[540px] lg:w-[600px] h-[290px] xs:h-[340px] sm:h-[460px] md:h-[540px] lg:h-[600px] flex items-center justify-center shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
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
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[280px] sm:w-[380px] lg:w-[480px] h-[34px] rounded-full pointer-events-none -z-10"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(33, 31, 27, 0.14) 0%, rgba(33, 31, 27, 0.03) 55%, transparent 75%)",
              }}
            />

            {/* 3D PERSPECTIVE VIEWPORT */}
            <div
              className="w-full h-full relative flex items-center justify-center overflow-visible"
              style={{
                perspective: "1150px",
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
                {/* 32 SPHERICALLY DISTRIBUTED LOGO CARDS */}
                {mounted &&
                  globeNodes.map((node, idx) => {
                    const pos = cardPositions[idx];
                    const { radius, cardW, cardH } = dimensions;
                    const isSelected = activeClientIndex === node.clientIndex;
                    const isHoveredCard = hoveredNodeIndex === idx;

                    return (
                      <div
                        key={node.nodeKey}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectClient(node.clientIndex);
                        }}
                        onMouseEnter={() => setHoveredNodeIndex(idx)}
                        onMouseLeave={() => setHoveredNodeIndex(null)}
                        className="absolute cursor-pointer select-none group"
                        style={{
                          width: `${cardW}px`,
                          height: `${cardH}px`,
                          marginLeft: `-${cardW / 2}px`,
                          marginTop: `-${cardH / 2}px`,
                          transformStyle: "preserve-3d",
                          transform: `rotateY(${pos.phi.toFixed(2)}deg) rotateX(${(-pos.theta).toFixed(2)}deg) translateZ(${(radius + (isSelected || isHoveredCard ? 20 : 0)).toFixed(2)}px)`,
                          transition: "transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            handleSelectClient(node.clientIndex);
                          }
                        }}
                      >
                        {/* ── CARD FRONT FACE (CLEAN LOGO ONLY) ── */}
                        <div
                          className={`absolute inset-0 rounded-2xl flex items-center justify-center p-3 sm:p-3.5 transition-all duration-300 border ${
                            node.bgTheme === "dark"
                              ? "bg-[#18181B] border-[#27272A] shadow-[0_10px_28px_rgba(0,0,0,0.3)]"
                              : "bg-white/95 border-[#DCD2C3] shadow-[0_8px_24px_rgba(33,31,27,0.07)]"
                          } ${
                            isSelected
                              ? "ring-3 ring-[color:var(--cw-lime)] border-[#211F1B] scale-[1.06] shadow-[0_14px_36px_rgba(33,31,27,0.2)]"
                              : isHoveredCard
                              ? "ring-2 ring-[color:var(--cw-lime)] scale-[1.04]"
                              : "hover:border-[#211F1B]/40"
                          }`}
                          style={{
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                        >
                          <div className="relative w-full h-full flex items-center justify-center">
                            <Image
                              src={node.logoUrl}
                              alt={node.name}
                              fill
                              sizes="140px"
                              className="object-contain p-1 drop-shadow-xs"
                            />
                          </div>
                        </div>

                        {/* ── CARD BACK FACE (FROSTED LOGO WATERMARK) ── */}
                        <div
                          className="absolute inset-0 rounded-2xl flex items-center justify-center p-3 sm:p-3.5 bg-[#FAF6EE]/85 backdrop-blur-xs border border-[#DCD2C3] shadow-xs"
                          style={{
                            transform: "rotateY(180deg)",
                            backfaceVisibility: "hidden",
                            WebkitBackfaceVisibility: "hidden",
                          }}
                        >
                          <div className="relative w-full h-full flex items-center justify-center opacity-35">
                            <Image
                              src={node.logoUrl}
                              alt={node.name}
                              fill
                              sizes="140px"
                              className="object-contain p-1.5 grayscale"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Dynamic Side Testimonial Info Card (Connected to CMS / Neon DB) */}
          <div className="shrink-0 flex justify-center w-full lg:w-auto">
            <AnimatePresence mode="wait">
              {activeReview && (
                <TestimonialReviewCard
                  key={activeReview.id || `active-${activeClientIndex}`}
                  review={activeReview}
                  currentIndex={activeClientIndex % dynamicReviews.length}
                  totalCount={dynamicReviews.length}
                  onPrev={handlePrevReview}
                  onNext={handleNextReview}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}