"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Aditya Goel",
    role: "Founder, InnoTech Labs (Bangalore)",
    review:
      "We ordered 80 custom matte black hoodies with embroidered logos for our product launch. Honestly, I was skeptical about the embroidery detail, but the precision is incredible. The 400 GSM cotton blend feels premium, thick, and holds its shape after multiple washes. The WhatsApp approval process for the layout before printing was extremely smooth.",
    rating: 5,
    avatar: "AG",
    gradient: "from-blue-600 to-cyan-500",
  },
  {
    name: "Meera Iyer",
    role: "Brand Designer, Studio Kraft (Mumbai)",
    review:
      "CustomWorks is my go-to for client business cards. I recently ordered spot UV business cards with a linen texture for a high-end client. The alignment of the spot UV layer was absolutely spot-on (which other print shops often mess up). Their customizer tool was very helpful for uploading separate mask files. Highly recommend for designers.",
    rating: 5,
    avatar: "MI",
    gradient: "from-purple-600 to-pink-500",
  },
  {
    name: "Karan Malhotra",
    role: "Head of Admin, Apex Logistics (Delhi NCR)",
    review:
      "Needed 500+ premium metal pens and soft-touch faux leather notebooks for our annual leadership meet. The CustomWorks team curated the gift boxes beautifully. Delivery was prompt, and the debossed branding on the notebooks looked extremely sophisticated. Very professional B2B experience.",
    rating: 5,
    avatar: "KM",
    gradient: "from-amber-500 to-orange-600",
  },
  {
    name: "Shreya Rao",
    role: "Owner, The Daily Brew (Hyderabad)",
    review:
      "We print all our custom coffee cups, takeaway paper bag labels, and waterproof vinyl stickers here. The color calibration is excellent; our brand's pastel green matches perfectly in print, which is usually hard to achieve. The custom pricing calculator made ordering bulk quantities transparent and budget-friendly.",
    rating: 5,
    avatar: "SR",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    name: "Vikram Aditya",
    role: "Personal Customer (Pune)",
    review:
      "I used their interactive customizer to design a custom canvas banner for my sister's wedding welcome sign. The drag-and-drop tool was fast, and the live preview was accurate. It arrived within 3 days in robust packaging, pristine and ready to display. Print color was rich and deep.",
    rating: 5,
    avatar: "VA",
    gradient: "from-rose-500 to-orange-500",
  },
];

export default function Testimonials() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent((c) => (c + 1) % testimonials.length);

  const t = testimonials[current];

  return (
    <section className="py-24 bg-zinc-50/30 border-t border-brand-border/40 relative overflow-hidden" aria-labelledby="testimonials-heading">
      {/* Subtle background decoration */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-linear-to-r from-transparent via-brand-border/30 to-transparent pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="inline-block mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-brand-orange bg-brand-orange/5 border border-brand-orange/10 px-3.5 py-1.5 rounded-full select-none">
            Customer Love
          </span>
        </div>
        <h2 id="testimonials-heading" className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-brand-black mb-16 tracking-tight">
          What Our Customers <span className="italic font-normal">Say</span>
        </h2>
 
        <div className="relative max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, scale: 0.98, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -15 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="bg-white/80 backdrop-blur-md border border-brand-border/60 rounded-3xl p-8 sm:p-14 shadow-xs hover:shadow-md transition-all duration-300"
            >
              {/* Quote Mark Icon with brand orange accent */}
              <div className="w-12 h-12 rounded-full bg-brand-orange/5 flex items-center justify-center mx-auto mb-6">
                <Quote size={20} className="text-brand-orange stroke-[2.5]" />
              </div>
 
              <p className="text-brand-black/90 text-lg sm:text-xl leading-relaxed mb-8 font-semibold tracking-tight">
                &ldquo;{t.review}&rdquo;
              </p>
 
              {/* Rating Stars with animate-pulse-slow spacing */}
              <div className="flex justify-center gap-1.5 mb-8">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={16}
                    className="fill-amber-400 text-amber-400 stroke-[1.5]"
                  />
                ))}
              </div>
 
              {/* User Identity Card */}
              <div className="flex items-center justify-center gap-4 bg-brand-surface/40 px-5 py-3.5 rounded-2xl border border-brand-border/30 w-fit mx-auto shadow-2xs">
                <div className={`h-11 w-11 rounded-full bg-linear-to-br ${t.gradient} text-white flex items-center justify-center text-sm font-black shadow-sm`}>

                  {t.avatar}
                </div>
                <div className="text-left">
                  <p className="text-brand-black font-black text-sm">{t.name}</p>
                  <p className="text-brand-muted text-xs font-semibold">{t.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
 
          {/* Custom controls with animated pill dots */}
          <div className="flex items-center justify-center gap-6 mt-10">
            <button
              onClick={prev}
              aria-label="Previous testimonial"
              className="h-10 w-10 flex items-center justify-center rounded-full border border-brand-border/60 text-brand-black hover:text-brand-orange hover:bg-white hover:border-brand-orange/30 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer shadow-2xs bg-white/50"
            >
              <ChevronLeft size={18} className="stroke-[2.5]" />
            </button>
            
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                    i === current ? "w-8 bg-brand-black" : "w-2 bg-brand-black/20 hover:bg-brand-black/45"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={next}
              aria-label="Next testimonial"
              className="h-10 w-10 flex items-center justify-center rounded-full border border-brand-border/60 text-brand-black hover:text-brand-orange hover:bg-white hover:border-brand-orange/30 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer shadow-2xs bg-white/50"
            >
              <ChevronRight size={18} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
