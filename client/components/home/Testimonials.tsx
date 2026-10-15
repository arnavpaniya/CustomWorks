"use client";

import React from "react";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Dr. Sandeep Kumar",
    role: "Faculty Coordinator",
    review:
      "Ordered custom collar tees for our tech symposium. The logo print was sharp and the fabric was really comfortable. Saved us a lot of back-and-forth!",
    rating: 5,
    gender: "man",
  },
  {
    name: "Kunal Shah",
    role: "Operations Manager",
    review:
      "Got our staff t-shirts and promotional mugs printed. The colors matched our branding perfectly and the print doesn't fade after washing. Highly recommend for bulk orders.",
    rating: 5,
    gender: "man",
  },
  {
    name: "Ramesh Hegde",
    role: "NGO Trustee",
    review:
      "Needed customized notebook bundles and pens for a distribution drive. The quality was great and they accommodated our tight budget and timeline.",
    rating: 5,
    gender: "man",
  },
  {
    name: "Anjali Sharma",
    role: "Cultural Coordinator",
    review:
      "Designed custom oversized tees for our club members. The oversized fit is exactly what we wanted and the print quality is solid. Will definitely order again.",
    rating: 5,
    gender: "woman",
  },
  {
    name: "Gaurav Gowda",
    role: "Student Union President",
    review:
      "Our fest hoodies came out amazing! The print is thick, high-quality, and the fleece fabric is super soft. The group discount was a huge help too.",
    rating: 5,
    gender: "man",
  },
];

function Avatar({ gender }: { gender: "man" | "woman" }) {
  if (gender === "woman") {
    return (
      <div className="h-8 w-8 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0 overflow-hidden shadow-3xs">
        <svg className="w-4.5 h-4.5 text-pink-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </div>
    );
  }
  return (
    <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 overflow-hidden shadow-3xs">
      <svg className="w-4.5 h-4.5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </div>
  );
}

function SmallTestimonialCard({ t }: { t: typeof testimonials[0] }) {
  return (
    <div className="w-[280px] sm:w-[320px] p-5 shrink-0 bg-white border border-brand-border/65 rounded-2xl shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 select-none group flex flex-col justify-between h-[180px] whitespace-normal">
      <div>
        {/* Stars */}
        <div className="flex gap-1 mb-2.5">
          {Array.from({ length: t.rating }).map((_, s) => (
            <Star
              key={s}
              size={12}
              className="fill-amber-400 text-amber-400 stroke-[1.5]"
            />
          ))}
        </div>
        
        {/* Quote text */}
        <p className="text-brand-black/80 text-xs leading-relaxed line-clamp-3 font-medium tracking-tight">
          &ldquo;{t.review}&rdquo;
        </p>
      </div>

      {/* Identity */}
      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-zinc-100">
        <Avatar gender={t.gender as "man" | "woman"} />
        <div className="text-left overflow-hidden">
          <p className="text-brand-black font-bold text-xs truncate">{t.name}</p>
          <p className="text-brand-muted text-[10px] font-semibold truncate leading-tight mt-0.5">{t.role}</p>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  // Duplicate list to achieve continuous loop seamlessly
  const marqueeList = [...testimonials, ...testimonials, ...testimonials];

  return (
    <section
      id="testimonials"
      className="scroll-mt-20 py-20 bg-zinc-50/10 border-t border-brand-border/40 relative overflow-hidden"
      aria-labelledby="testimonials-heading"
    >
      <div id="customer-love" className="absolute -top-24" aria-hidden="true" />
      {/* Subtle background decoration */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-border/30 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="inline-block mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
            Customer Love
          </span>
        </div>
        <h2 id="testimonials-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black mb-16 tracking-tight">
          What Our Customers <span className="italic font-normal">Say</span>
        </h2>
      </div>

      {/* Marquee Wrapper Container */}
      <div className="relative w-full overflow-hidden py-4">
        {/* Edge masks with blur for premium fade-out */}
        <div className="absolute inset-y-0 left-0 w-24 sm:w-44 bg-gradient-to-r from-[#FCFCFD] via-[#FCFCFD]/90 to-transparent backdrop-blur-[1px] pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-24 sm:w-44 bg-gradient-to-l from-[#FCFCFD] via-[#FCFCFD]/90 to-transparent backdrop-blur-[1px] pointer-events-none z-10" />

        {/* Scrolling Inner Container */}
        <div className="flex w-max items-center">
          <div className="flex items-center gap-6 animate-marquee-loop-reverse whitespace-nowrap pr-6 hover:[animation-play-state:paused] cursor-grab active:cursor-grabbing">
            {marqueeList.map((t, index) => (
              <SmallTestimonialCard key={index} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
