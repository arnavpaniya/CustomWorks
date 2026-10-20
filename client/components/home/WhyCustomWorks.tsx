"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Lightbulb, Palette, Users2, Sparkles } from "lucide-react";

export default function WhyCustomWorks() {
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
      className="py-20 sm:py-28 bg-[#F5EFE4] text-[#211B2B] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="Why CustomWorks — creative custom merchandise studio"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 border border-[#211B2B]/10 shadow-3xs mb-3.5">
              <Sparkles size={12} className="text-[#FF6B62]" />
              <span className="font-mono text-[11px] font-semibold text-[#211B2B] uppercase tracking-wider">
                The CustomWorks Difference
              </span>
            </div>

            <h2 className="font-anton uppercase tracking-tight text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.08] text-[#211B2B]">
              PRINT MERCH WITHOUT THE{" "}
              <span className="relative inline-block bg-[#FF6B62] px-3.5 py-0.5 rounded-[.14em] text-[#FFF8EE]">
                FRICTION
              </span>
            </h2>

            <p className="font-dm-sans text-xs sm:text-sm text-[#211B2B]/80 mt-3 max-w-lg leading-relaxed font-normal">
              A modern creative merchandise studio built on transparent pricing, meticulous quality calibration, and responsive communication.
            </p>
          </div>

          <div className="hidden lg:block shrink-0">
            <span className="font-caveat text-2xl text-[#211B2B] rotate-[-3deg] inline-block">
              crafted with love in Bangalore ✦
            </span>
          </div>
        </div>

        {/* 3 Truthful Distinct Values in Asymmetric Editorial Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {values.map((v) => {
            const Icon = v.icon;

            return (
              <div
                key={v.num}
                className="bg-[#FFF8EE] rounded-3xl p-6 sm:p-8 border-2 border-[#211B2B] shadow-[0_12px_32px_rgba(33,27,43,0.08)] flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  {/* Top Bar with Number and Tag */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-anton text-2xl text-[#211B2B]/40 group-hover:text-[#211B2B] transition-colors">
                      {v.num}
                    </span>
                    <span
                      className="font-mono text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: v.tagBg, color: v.tagColor }}
                    >
                      {v.tag}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#B9F4D0] border border-[#211B2B]/20 flex items-center justify-center text-[#211B2B] shrink-0">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-anton uppercase tracking-wide text-xl sm:text-2xl text-[#211B2B] leading-tight">
                      {v.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="font-dm-sans text-xs sm:text-[13px] text-[#655E6B] leading-relaxed font-normal">
                    {v.description}
                  </p>
                </div>

                {/* Hand-drawn editorial aside */}
                <div className="pt-6 mt-6 border-t border-[#E4DDEA] flex items-center justify-between">
                  <span className="font-caveat text-base sm:text-lg text-[#211B2B]">
                    {v.aside}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#FF6B62]" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
