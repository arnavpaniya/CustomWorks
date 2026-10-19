"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

export default function CustomPromoBanner() {
  return (
    <section
      className="w-full mt-16 sm:mt-20 mb-8 sm:mb-12 select-none"
      aria-label="Custom studio enquiry banner"
    >
      <div className="relative rounded-3xl overflow-hidden bg-[#171715] text-[#FBF7EF] border border-[#2D2C28] shadow-[0_16px_40px_rgba(23,23,21,0.14)] p-6 sm:p-8 md:p-10 lg:p-12">
        {/* Subtle ambient lime illumination in top-right */}
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-[#C9FF00]/12 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-[#3478F6]/10 blur-3xl pointer-events-none" />

        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-8 items-center relative z-10">
          
          {/* LEFT: EDITORIAL COPY & CTA */}
          <div className="text-left max-w-xl">
            {/* Top Eyebrow */}
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="h-2 w-2 rounded-full bg-[#C9FF00] ring-4 ring-[#C9FF00]/20" />
              <span className="font-mono text-xs uppercase tracking-widest text-[#C9FF00] font-semibold">
                STUDIO PRODUCTION & BESPOKE RUNS
              </span>
            </div>

            {/* Main Headline */}
            <h3 className="font-anton uppercase text-2xl sm:text-3xl md:text-4xl lg:text-[42px] tracking-tight leading-[1.08] text-[#FBF7EF]">
              LOOKING FOR SOMETHING{" "}
              <span className="text-[#C9FF00]">CUSTOM?</span>
            </h3>

            {/* Description */}
            <p className="font-dm-sans text-sm sm:text-base text-[#DED8CC] mt-3 leading-relaxed font-normal">
              Bring your idea. Let’s figure out how to make it real. Whether it&rsquo;s custom packaging, bespoke event merchandise, or tailored uniform kits.
            </p>

            {/* CTA & Caveat annotation */}
            <div className="mt-6 sm:mt-8 flex items-center gap-4 flex-wrap">
              <Link
                href="/corporate#quote"
                className="inline-flex items-center gap-2.5 bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm px-5 py-3 rounded-xl border border-[#C9FF00]/20 shadow-[0_4px_16px_rgba(201,255,0,0.35)] transition-all duration-200 active:scale-97"
              >
                <span>Start Customising</span>
                <ArrowRight size={15} className="stroke-[2.5]" />
              </Link>

              <div className="flex items-center gap-1.5 font-caveat text-base sm:text-lg text-[#DED8CC]/80">
                <svg
                  viewBox="0 0 24 16"
                  fill="none"
                  className="w-5 h-3.5 text-[#C9FF00] shrink-0 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 8 C 8 8, 16 5, 22 3 M 16 1 L 23 3 L 20 8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>studio quote in 24 hours</span>
              </div>
            </div>
          </div>

          {/* RIGHT: REAL PRODUCT WORK SHOWCASE COLLAGE */}
          <div className="relative w-full h-[180px] sm:h-[220px] hidden sm:flex items-center justify-end">
            {/* Left Card: Custom Event Lanyards */}
            <div className="absolute right-32 top-2 w-[140px] sm:w-[160px] aspect-4/3 rounded-xl overflow-hidden bg-[#242320] border border-[#3E3C36] shadow-xl rotate-[-6deg] group hover:rotate-0 transition-transform duration-300">
              <Image
                src="/images/corporate-work/02-spectrum-labs-ieee-lanyards.webp"
                alt="Custom lanyards and badges"
                fill
                sizes="160px"
                className="object-cover"
              />
              <span className="absolute bottom-1.5 left-1.5 bg-[#171715]/90 text-[#FBF7EF] text-[8px] font-mono px-1.5 py-0.5 rounded">
                Event Merch
              </span>
            </div>

            {/* Right Card: Custom Volunteer ID Cards */}
            <div className="relative w-[150px] sm:w-[170px] aspect-4/3 rounded-xl overflow-hidden bg-[#242320] border border-[#3E3C36] shadow-2xl rotate-[4deg] hover:scale-103 transition-transform duration-300">
              <Image
                src="/images/corporate-work/11-decodex-volunteer-id-cards.webp"
                alt="Custom printed cards"
                fill
                sizes="170px"
                className="object-cover"
              />
              <span className="absolute bottom-1.5 right-1.5 bg-[#C9FF00] text-[#171715] text-[8px] font-mono font-bold px-1.5 py-0.5 rounded">
                Verified Run
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
