"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, MessageCircle } from "lucide-react";

export default function FinalCtaSection() {
  return (
    <section
      id="final-cta"
      className="py-16 sm:py-24 bg-[#F5EFE4] text-[#211B2B] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="Ready to make your custom products"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-3xl bg-[#FF6B62] text-[#FFF8EE] py-14 sm:py-20 px-6 sm:px-12 text-center overflow-hidden border-2 border-[#211B2B] shadow-[0_20px_48px_rgba(33,27,43,0.12)]">
          {/* Subtle Ambient Glow Circles */}
          <div
            className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none opacity-25"
            style={{
              background: "radial-gradient(circle, #7353FF 0%, transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full pointer-events-none opacity-30"
            style={{
              background: "radial-gradient(circle, #FFD84D 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 max-w-3xl mx-auto">
            {/* Top Tag Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7353FF] border border-white/25 text-[#FFF8EE] shadow-sm mb-6 sm:mb-8">
              <Sparkles size={13} className="text-[#FFD84D]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                Ready When You Are
              </span>
            </div>

            {/* Big Bold Anton Headline */}
            <h2 className="font-anton uppercase tracking-tight text-4xl sm:text-5xl md:text-6xl text-[#FFF8EE] leading-[1.05]">
              GOT AN IDEA?{" "}
              <span className="relative inline-block bg-[#211B2B] px-4 py-0.5 rounded-[.14em] text-[#FFD84D] shadow-md my-1">
                LET’S MAKE IT.
              </span>
            </h2>

            {/* Supporting Copy */}
            <p className="font-dm-sans text-sm sm:text-base text-[#FFF8EE]/90 max-w-xl mx-auto mt-5 leading-relaxed font-normal">
              Explore our products or tell us what you have in mind. We help you pick the right materials, verify print files, and deliver directly to your doorstep.
            </p>

            {/* CTAs */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#FFF8EE] hover:bg-white text-[#211B2B] rounded-2xl text-sm sm:text-base font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>Shop Products</span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/corporate#quote"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#211B2B] hover:bg-black text-[#FFF8EE] rounded-2xl text-sm sm:text-base font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer border border-white/20"
              >
                <MessageCircle size={17} className="text-[#FFD84D]" />
                <span>Start a Custom Enquiry</span>
              </Link>
            </div>

            {/* Hand-drawn footnote */}
            <div className="mt-8">
              <span className="font-caveat text-xl sm:text-2xl text-[#FFF8EE]/90 inline-block rotate-[-1.5deg]">
                no minimum questions, fast WhatsApp replies 💬
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
