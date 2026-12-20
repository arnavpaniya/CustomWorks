"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Lightbulb, Palette, Users2, Sparkles } from "lucide-react";

export default function WhyCustomWorks() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, offsetWidth } = scrollRef.current;
    if (offsetWidth === 0) return;
    const cardWidth = offsetWidth * 0.85;
    const newIndex = Math.round(scrollLeft / cardWidth);
    setActiveIndex(Math.min(values.length - 1, Math.max(0, newIndex)));
  };

  const scrollToIndex = (idx: number) => {
    if (!scrollRef.current) return;
    const cardWidth = scrollRef.current.offsetWidth * 0.85;
    scrollRef.current.scrollTo({
      left: idx * cardWidth,
      behavior: "smooth",
    });
  };

  const values = [
    {
      num: "01",
      title: "Ideas welcome",
      tag: "ANY FORMAT OR STAGE",
      tagBg: "#FF6B62",
      tagColor: "#FFF8EE",
      icon: Lightbulb,
      description:
        "Bring a rough concept, napkin doodle, canva link, or vector master file. We guide you through fabric choices, GSM weights, and print possibilities without technical gatekeeping.",
      aside: "no design degree needed :)",
    },
    {
      num: "02",
      title: "Made personal",
      tag: "TRUE BESPOKE CONTROL",
      tagBg: "#211B2B",
      tagColor: "#B9F4D0",
      icon: Palette,
      description:
        "Customise every real parameter: choose bio-wash cotton weights, custom Pantone color matching, textured visiting card grains, custom lanyard hooks, and bespoke packaging.",
      aside: "your details, your specs ✦",
    },
    {
      num: "03",
      title: "For people & teams",
      tag: "FROM 1 TO 5,000+",
      tagBg: "#7353FF",
      tagColor: "#FFF8EE",
      icon: Users2,
      description:
        "Engineered for both worlds: order a single personalised anniversary keepsake or equip a 5,000-attendee college symposium with badges, lanyards, and custom crew hoodies.",
      aside: "flexible MOQ flexibility ↗",
    },
  ];

  return (
    <section
      id="why-customworks"
      className="py-12 sm:py-28 bg-[color:var(--cw-paper4)] text-[color:var(--cw-ink2)] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, var(--cw-glow-1) 0%, var(--cw-glow-2) 65%, var(--cw-glow-3) 100%)",
      }}
      aria-label="Why CustomWorks — creative custom merchandise studio"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-16 gap-3 sm:gap-4">
          <div>
            <h2 className="font-anton uppercase tracking-tight text-[1.85rem] xs:text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.12] text-[color:var(--cw-ink2)]">
              PRINT MERCH WITHOUT THE{" "}
              <span className="relative inline-block bg-[color:var(--cw-coral)] px-2.5 xs:px-3.5 py-0.5 rounded-[.14em] text-[#FFF8EE]">
                FRICTION
              </span>
            </h2>

            <p className="font-dm-sans text-xs sm:text-sm text-[color:var(--cw-ink2)]/80 mt-2.5 sm:mt-3 max-w-lg leading-relaxed font-normal">
              A modern creative merchandise studio built on transparent pricing, meticulous quality calibration, and responsive communication.
            </p>

            {/* Mobile Studio Accent & Swipe Hint */}
            <div className="flex items-center justify-between mt-3 lg:hidden">
              <span className="font-caveat text-lg xs:text-xl text-[color:var(--cw-ink2)]/90 rotate-[-2deg] inline-block">
                crafted with love in Bangalore ✦
              </span>
              <span className="font-mono text-[10.5px] text-[color:var(--cw-ink2)]/50 tracking-wider md:hidden select-none">
                SWIPE &rarr;
              </span>
            </div>
          </div>

          <div className="hidden lg:block shrink-0">
            <span className="font-caveat text-2xl text-[color:var(--cw-ink2)] rotate-[-3deg] inline-block">
              crafted with love in Bangalore ✦
            </span>
          </div>
        </div>

        {/* 3 Truthful Distinct Values in Responsive Asymmetric Editorial Cards */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-4 sm:gap-6 lg:gap-8 pb-3 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]"
        >
          {values.map((v) => {
            const Icon = v.icon;

            return (
              <div
                key={v.num}
                className="w-[84vw] max-w-[335px] shrink-0 md:shrink md:w-auto snap-center bg-[#FFF8EE] rounded-2xl sm:rounded-3xl p-5 sm:p-8 border-2 border-[color:var(--cw-ink2)] shadow-[0_12px_32px_rgba(33,27,43,0.08)] flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  {/* Top Bar with Number and Tag */}
                  <div className="flex items-center justify-between mb-5 sm:mb-6">
                    <span className="font-anton text-2xl text-[color:var(--cw-ink2)]/40 group-hover:text-[color:var(--cw-ink2)] transition-colors">
                      {v.num}
                    </span>
                    <span
                      className="font-mono text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-full whitespace-nowrap"
                      style={{ backgroundColor: v.tagBg, color: v.tagColor }}
                    >
                      {v.tag}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#B9F4D0] border border-[color:var(--cw-ink2)]/20 flex items-center justify-center text-[color:var(--cw-ink2)] shrink-0">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-anton uppercase tracking-wide text-xl sm:text-2xl text-[color:var(--cw-ink2)] leading-tight">
                      {v.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="font-dm-sans text-xs sm:text-[13px] text-[#655E6B] leading-relaxed font-normal">
                    {v.description}
                  </p>
                </div>

                {/* Hand-drawn editorial aside */}
                <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-[#E4DDEA] flex items-center justify-between">
                  <span className="font-caveat text-base sm:text-lg text-[color:var(--cw-ink2)]">
                    {v.aside}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[color:var(--cw-coral)]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile Carousel Active Pill Indicators */}
        <div className="flex md:hidden items-center justify-center gap-2 mt-4 select-none">
          {values.map((v, i) => (
            <button
              key={v.num}
              onClick={() => scrollToIndex(i)}
              aria-label={`Go to slide ${v.num}`}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                activeIndex === i
                  ? "w-7 h-2 bg-[color:var(--cw-coral)]"
                  : "w-2 h-2 bg-[color:var(--cw-ink2)]/20 hover:bg-[color:var(--cw-ink2)]/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
