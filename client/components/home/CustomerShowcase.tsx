"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const LOGOS = Array.from({ length: 18 }, (_, i) => `/customer list/${i + 1}.png`);

// Individual card with smooth hover effect
function ShowcaseCard({ src, index }: { src: string; index: number }) {
  return (
    <div className="w-32 h-32 sm:w-36 sm:h-36 flex-shrink-0 flex items-center justify-center bg-white border border-brand-border/60 rounded-2xl shadow-3xs hover:border-brand-orange/30 p-4 select-none cursor-pointer group relative transition-all duration-300 hover:scale-105 hover:shadow-2xs">
      {/* Background glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-orange/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

      {/* Brand logo image */}
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <Image
          src={src}
          alt={`Customer Brand ${index + 1}`}
          width={110}
          height={110}
          className="object-contain max-h-[85%] max-w-[90%] opacity-100 transition-all duration-300"
        />
      </div>
    </div>
  );
}

export default function CustomerShowcase() {
  const row1 = LOGOS.slice(0, 9);
  const row2 = LOGOS.slice(9, 18);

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
      </div>

      {/* Showcase Scrolling Marquee Container */}
      <div className="relative space-y-6 w-full py-4 overflow-hidden">
        {/* Gradient overlays for smooth fading edges */}
        <div className="absolute inset-y-0 left-0 w-16 sm:w-36 bg-gradient-to-r from-[#FCFCFD] via-[#FCFCFD]/90 to-transparent z-20 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-36 bg-gradient-to-l from-[#FCFCFD] via-[#FCFCFD]/90 to-transparent z-20 pointer-events-none" />

        {/* Row 1: Right to Left (Faster) */}
        <div className="flex w-full overflow-hidden">
          <div 
            className="flex w-max gap-6 animate-marquee-loop hover:[animation-play-state:paused] pr-6 select-none"
            style={{ animationDuration: "25s" }}
          >
            {[...row1, ...row1].map((src, index) => (
              <ShowcaseCard key={`row1-${index}`} src={src} index={index} />
            ))}
          </div>
        </div>

        {/* Row 2: Left to Right (Faster) */}
        <div className="flex w-full overflow-hidden">
          <div 
            className="flex w-max gap-6 animate-marquee-loop-reverse hover:[animation-play-state:paused] pr-6 select-none"
            style={{ animationDuration: "25s" }}
          >
            {[...row2, ...row2].map((src, index) => (
              <ShowcaseCard key={`row2-${index}`} src={src} index={index + 9} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
