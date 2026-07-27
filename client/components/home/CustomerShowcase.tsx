"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const LOGOS = Array.from({ length: 18 }, (_, i) => `/customer list/${i + 1}.png`);

// Individual card with magnetic hover + 3D tilt effect
function MagneticGridCard({ src, index }: { src: string; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  // Motion values for magnetic pull
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for pull
  const springX = useSpring(x, { stiffness: 120, damping: 12 });
  const springY = useSpring(y, { stiffness: 120, damping: 12 });

  // 3D Tilt values derived from the pull
  const rotateX = useTransform(springY, [-30, 30], [12, -12]);
  const rotateY = useTransform(springX, [-30, 30], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;

    // Limit maximum pull to 25px
    const maxPull = 25;
    const pullX = Math.max(-maxPull, Math.min(maxPull, distanceX * 0.3));
    const pullY = Math.max(-maxPull, Math.min(maxPull, distanceY * 0.3));

    x.set(pullX);
    y.set(pullY);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    x.set(0);
    y.set(0);
  };

  // Randomized float duration and delay so cards bob independently
  const floatDuration = 4.5 + (index % 4) * 1.2;
  const floatDelay = (index % 5) * 0.3;
  const floatOffset = 6 + (index % 3) * 3;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      animate={
        hovered
          ? { y: 0 }
          : {
              y: [0, -floatOffset, 0],
              transition: {
                duration: floatDuration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: floatDelay,
              },
            }
      }
      style={{
        x: springX,
        y: springY,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      whileHover={{
        scale: 1.08,
        zIndex: 20,
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.08)",
      }}
      whileTap={{ scale: 0.96 }}
      className="aspect-square flex items-center justify-center bg-white border border-brand-border/60 rounded-2xl shadow-2xs hover:border-brand-orange/30 p-2 sm:p-3 relative select-none cursor-pointer group transition-colors duration-300"
    >
      {/* Background glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

      {/* Brand logo image */}
      <div className="relative w-full h-full flex items-center justify-center transform translate-z-10 pointer-events-none">
        <Image
          src={src}
          alt={`Customer Brand ${index + 1}`}
          width={130}
          height={130}
          className="object-contain max-h-[85%] max-w-[90%] opacity-75 group-hover:opacity-100 transition-all duration-300 filter grayscale group-hover:grayscale-0"
        />
      </div>
    </motion.div>
  );
}

export default function CustomerShowcase() {
  return (
    <section className="py-24 bg-zinc-50/20 border-t border-brand-border/30 relative overflow-hidden" aria-labelledby="partners-heading">
      {/* Dynamic background element overlays */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-linear-to-r from-transparent via-brand-border/30 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-left mb-16">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
            Our Partners
          </span>
          <h2 id="partners-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black mt-4 tracking-tight">
            Trusted by <span className="italic font-normal">Modern Teams</span>
          </h2>
          <p className="text-sm text-brand-muted mt-3 max-w-lg leading-relaxed">
            We collaborate with businesses across India to bring premium print items and corporate identities to life.
          </p>
        </div>

        {/* Showcase Grid */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 sm:gap-6"
          >
            {LOGOS.map((src, index) => (
              <MagneticGridCard key={src} src={src} index={index} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
