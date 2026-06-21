"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export default function OpeningSaleSection() {
  const marqueeWords = Array(15).fill("OPENING SALE • FLAT ₹1.20 PER CARD • LIMITED TIME OFFER");

  return (
    <section className="relative overflow-hidden bg-brand-surface py-12 md:py-16 border-y border-brand-border">
      
      {/* 1. Left-to-Right Continuous Marquee Slider */}
      <div className="w-full bg-[#FF5E36] py-3.5 overflow-hidden select-none border-y border-orange-600/30 flex items-center shadow-xs">
        <div className="flex w-max items-center">
          <div className="flex items-center gap-8 animate-marquee-loop-reverse whitespace-nowrap pr-8">
            {marqueeWords.map((word, idx) => (
              <div key={idx} className="flex items-center gap-8">
                <span className="text-xs md:text-sm font-black tracking-widest text-white uppercase font-sans">
                  {word}
                </span>
                <span className="text-white text-sm select-none font-bold">✦</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 md:mt-16">
        <div className="relative rounded-3xl overflow-hidden bg-linear-to-br from-brand-black via-zinc-950 to-zinc-900 border border-zinc-800 shadow-2xl p-6 sm:p-10 md:p-12 lg:p-16">
          
          {/* Decorative glowing background elements */}
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-orange/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* Left Column: Product Image Placement */}
            <div className="lg:col-span-5 flex justify-center w-full">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-xl group"
              >
                <Image
                  src="/products/visiting-cards/visiting-card-1.png"
                  alt="Premium Visiting Cards"
                  fill
                  className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                
                {/* Visual Badge overlay */}
                <div className="absolute top-4 left-4 bg-brand-orange/95 backdrop-blur-xs text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border border-orange-400/20 shadow-lg">
                  Opening Special
                </div>
              </motion.div>
            </div>

            {/* Right Column: Copy & Pricing details */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Special Tag */}
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-brand-orange/15 border border-brand-orange/30 text-brand-orange text-[10px] font-extrabold uppercase tracking-wider mb-4">
                <Sparkles size={10} className="animate-spin-slow" />
                Featured Product Deal
              </div>

              {/* Title */}
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-white mb-4 leading-tight">
                Premium Visiting Cards <br className="hidden sm:inline" />
                <span className="text-brand-orange font-normal italic">Opening Sale Rate</span>
              </h2>

              {/* Description */}
              <p className="text-zinc-400 text-sm md:text-base leading-relaxed mb-6 max-w-xl">
                Get our most popular business card configuration at an unbeatable price! Crafted from premium 300 GSM card stock with a high-definition matte print, designed to make your first impressions count.
              </p>

              {/* Pricing Grid Card (Vibrant Bright Colors) */}
              <div className="w-full bg-linear-to-r from-brand-orange to-amber-500 rounded-2xl p-6 mb-8 text-white shadow-lg border border-orange-400/20 relative overflow-hidden">
                {/* Diagonal stripes overlay for premium texture */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />

                <div className="flex flex-wrap items-end justify-between gap-6 relative z-10">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-extrabold text-orange-100">
                      Standard Configuration Price
                    </span>
                    <div className="flex items-baseline gap-3 mt-1.5">
                      <span className="text-xl md:text-2xl text-orange-200/80 line-through font-bold">
                        {formatPrice(1.75)}
                      </span>
                      <span className="text-4xl md:text-5xl font-black tracking-tight text-white flex items-center gap-1.5 drop-shadow-sm">
                        {formatPrice(1.20)}
                        <span className="text-xs md:text-sm font-extrabold tracking-normal text-orange-50">/ card</span>
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs border border-white/20 px-4 py-2 rounded-xl text-left shrink-0">
                    <p className="text-[9px] font-black uppercase tracking-wider text-orange-50">
                      Your Configuration
                    </p>
                    <p className="text-xs font-bold mt-1 text-white">
                      300 GSM • Double-Sided • Sharp
                    </p>
                  </div>
                </div>
              </div>

              {/* Bullet Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 mb-8 w-full">
                <div className="flex items-center gap-2.5 text-zinc-300 text-sm">
                  <CheckCircle2 size={16} className="text-brand-orange shrink-0" />
                  <span>300 GSM Premium Cardstock</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300 text-sm">
                  <CheckCircle2 size={16} className="text-brand-orange shrink-0" />
                  <span>Double-Sided Offset Printing</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300 text-sm">
                  <CheckCircle2 size={16} className="text-brand-orange shrink-0" />
                  <span>Sharp Standard Clean Edges</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-300 text-sm">
                  <CheckCircle2 size={16} className="text-brand-orange shrink-0" />
                  <span>Minimum Order Quantity (MOQ): 200</span>
                </div>
              </div>

              {/* Action Button */}
              <Link href="/products/visiting-card-300gsm" className="w-full sm:w-auto">
                <Button
                  variant="accent"
                  size="lg"
                  className="group w-full sm:w-auto px-8 py-6 rounded-xl bg-white text-brand-black hover:bg-brand-orange hover:text-white hover:border-brand-orange hover:shadow-lg transition-all duration-300 font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-3 border border-white active:scale-98"
                >
                  Customise & Order Now
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-1.5 transition-transform duration-300"
                  />
                </Button>
              </Link>
            </div>

          </div>
        </div>
      </div>

    </section>
  );
}
