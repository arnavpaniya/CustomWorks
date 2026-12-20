"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

export default function CorporateBulkSection() {
  const corporateCapabilities = [
    {
      title: "Employee Welcome Kits",
      desc: "Custom apparel, diaries, insulated tumblers, and branded tech accessories curated in custom gift boxes.",
    },
    {
      title: "Symposium & Event Merch",
      desc: "High-definition satin lanyards, delegate badges, stage banners, and attendee keepsake cards.",
    },
    {
      title: "Custom Teamwear & Apparel",
      desc: "100% bio-washed cotton round necks, premium polos, and embroidered hoodies for clubs and companies.",
    },
    {
      title: "Corporate Stationery & Cards",
      desc: "Heavyweight 350-400 GSM visiting cards, bespoke letterheads, certificates, and presentation folders.",
    },
  ];

  return (
    <section
      id="corporate-bulk"
      className="py-12 sm:py-28 bg-[color:var(--cw-paper4)] text-[color:var(--cw-ink2)] relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, var(--cw-glow-1) 0%, var(--cw-glow-2) 65%, var(--cw-glow-3) 100%)",
      }}
      aria-label="Corporate, Bulk, and Team Merchandise"
    >
      {/* Background Soft Studio Ambient Vignette */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full pointer-events-none opacity-30 -z-0"
        style={{
          background: "radial-gradient(circle, rgba(53, 104, 255, 0.1) 0%, transparent 70%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Bold Typography & Service Points */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-anton uppercase tracking-tight text-3xl sm:text-4xl md:text-5xl lg:text-[52px] leading-[1.08] text-[color:var(--cw-ink2)]">
              EQUIP YOUR TEAM.{" "}
              <span className="relative inline-block bg-[color:var(--cw-blue)] px-3.5 py-0.5 rounded-[.14em] text-[#FFF8EE]">
                BRAND YOUR EVENT.
              </span>
            </h2>

            <p className="font-dm-sans text-sm sm:text-base text-[#655E6B] max-w-lg leading-relaxed font-normal">
              Whether you need 25 customized hoodies for a college club or 2,000 welcome kits for your company summit, we handle print calibration, material sourcing, and nationwide doorstep logistics.
            </p>

            {/* Service Pillars */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {corporateCapabilities.map((cap, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white border border-[#DCD2C3] shadow-xs"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <CheckCircle2 size={16} className="text-[color:var(--cw-blue)] shrink-0" />
                    <h3 className="font-dm-sans text-xs font-bold text-[color:var(--cw-ink2)]">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="font-dm-sans text-[11px] text-[#655E6B] leading-relaxed font-normal">
                    {cap.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Action CTA Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Link
                href="/corporate#quote"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[color:var(--cw-blue)] hover:bg-[color:var(--cw-blue-hover)] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-[0.98]"
              >
                <span>Discuss a Bulk Order</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/products?category=Corporate%20Gifting"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold text-[color:var(--cw-ink2)] hover:text-[color:var(--cw-blue)] transition-colors"
              >
                <span>View Corporate Catalog</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Right Column: Dynamic Asymmetric Photo Spread */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 relative">
            {/* Top Left Image: Welcome Box */}
            <div className="relative aspect-4/3 rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-[#DCD2C3] shadow-md group">
              <Image
                src="/images/corporate_box.webp"
                alt="CustomWorks branded corporate gift box"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-[9px] sm:text-[10px] font-mono text-[#FFF8EE]">
                GIFT SETS
              </div>
            </div>

            {/* Top Right Image: Custom Team Apparel */}
            <div className="relative aspect-4/3 rounded-2xl sm:rounded-3xl overflow-hidden bg-white border border-[#DCD2C3] shadow-md group sm:translate-y-4">
              <Image
                src="/images/corporate_apparel.webp"
                alt="Custom crew printed apparel and uniforms"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-[9px] sm:text-[10px] font-mono text-[#FFF8EE]">
                TEAMWEAR
              </div>
            </div>

            {/* Bottom Left Image: IEEE Satin Lanyards (Hidden on mobile to keep mobile view tight & luxury, visible on sm and up) */}
            <div className="hidden sm:block relative aspect-4/3 rounded-3xl overflow-hidden bg-white border border-[#DCD2C3] shadow-md group sm:-translate-y-2">
              <Image
                src="/images/corporate-work/02-spectrum-labs-ieee-lanyards.webp"
                alt="Custom satin lanyards printed for IEEE symposium"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-[10px] font-mono text-[#FFF8EE]">
                EVENT IDENTITY
              </div>
            </div>

            {/* Bottom Right Image: Personalised Photo Cards (Hidden on mobile to keep mobile view tight & luxury, visible on sm and up) */}
            <div className="hidden sm:block relative aspect-4/3 rounded-3xl overflow-hidden bg-white border border-[#DCD2C3] shadow-md group sm:translate-y-2">
              <Image
                src="/images/corporate-work/07-personalised-photo-cards.webp"
                alt="Custom printed attendee photo cards"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-xs text-[10px] font-mono text-[#FFF8EE]">
                KEEPSAKES
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
