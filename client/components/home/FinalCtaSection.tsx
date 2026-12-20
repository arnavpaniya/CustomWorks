"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

export default function FinalCtaSection() {
  return (
    <section
      id="final-cta"
      className="py-10 sm:py-24 bg-[color:var(--cw-paper4)] text-[color:var(--cw-ink2)] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, var(--cw-glow-1) 0%, var(--cw-glow-2) 65%, var(--cw-glow-3) 100%)",
      }}
      aria-label="Ready to make your custom products"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-2xl sm:rounded-3xl bg-[color:var(--cw-coral)] text-[#FFF8EE] py-10 sm:py-20 px-5 sm:px-12 text-center overflow-hidden border-2 border-[color:var(--cw-ink2)] shadow-[0_20px_48px_rgba(33,27,43,0.12)]">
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
            {/* Big Bold Anton Headline */}
            <h2 className="font-anton uppercase tracking-tight text-3xl xs:text-4xl sm:text-5xl md:text-6xl text-[#FFF8EE] leading-[1.05]">
              GOT AN IDEA?{" "}
              <span className="relative inline-block bg-[color:var(--cw-ink2)] px-3.5 sm:px-4 py-0.5 text-[color:var(--cw-yellow)] shadow-md my-1">
                LET’S MAKE IT.
              </span>
            </h2>

            {/* Supporting Copy */}
            <p className="font-dm-sans text-xs sm:text-base md:text-lg text-[#FFF8EE]/90 max-w-xl mx-auto mt-3.5 sm:mt-5 leading-relaxed font-normal">
              Explore our products or tell us what you have in mind. We help you pick the right materials, verify print files, and deliver directly to your doorstep.
            </p>

            {/* CTAs */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[#FFF8EE] hover:bg-white text-[color:var(--cw-ink2)] rounded-xl text-sm sm:text-base font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>Shop Products</span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-[color:var(--cw-ink2)] hover:bg-black text-[#FFF8EE] rounded-xl text-sm sm:text-base font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <MessageCircle size={17} className="text-[color:var(--cw-yellow)]" />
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
