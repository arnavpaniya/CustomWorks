"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Plus,
  Minus,
  MapPin,
  Mail,
  Navigation,
} from "lucide-react";
import { CONTACT_CONFIG } from "@/config/contact";
import { useSiteContent } from "@/lib/site-content";
import SmartEnquiryForm from "@/components/contact/SmartEnquiryForm";
import ShopLocationMap from "@/components/contact/ShopLocationMap";

// Custom authentic WhatsApp SVG Icon
const WhatsAppIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.709 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
  </svg>
);

// Custom authentic Instagram SVG Icon
const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export default function ContactPage() {
  const { content } = useSiteContent();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const directEmail = content.contact?.email || CONTACT_CONFIG.direct.email;
  const directPhone = content.contact?.phone || CONTACT_CONFIG.direct.phoneDisplay;
  const directWhatsApp = content.contact?.whatsapp || CONTACT_CONFIG.direct.whatsappNumber;
  const directWhatsAppUrl = content.links?.whatsapp || `https://wa.me/${directWhatsApp}`;
  const directInstagramUrl = content.links?.instagram || CONTACT_CONFIG.direct.instagramUrl;
  const directAddress = content.contact?.address || CONTACT_CONFIG.location.formattedAddress;
  const directMapUrl = content.contact?.mapUrl || CONTACT_CONFIG.location.directionsUrl;
  const supportNote = content.contact?.supportNote || "(we reply fast 💬)";

  useEffect(() => {
    const handleScroll = () => {
      if (typeof window === "undefined") return;
      if (window.location.hash === "#faq") {
        const faqSection = document.getElementById("faq");
        if (faqSection) {
          faqSection.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    handleScroll();
    const timer = setTimeout(handleScroll, 120);

    window.addEventListener("hashchange", handleScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("hashchange", handleScroll);
    };
  }, []);

  return (
    <div className="w-full min-h-screen bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] pt-3 sm:pt-6 lg:pt-8 pb-12 sm:pb-20 px-4 sm:px-8 lg:px-12 xl:px-16 selection:bg-[color:var(--cw-lime)] selection:text-[color:var(--cw-ink)] overflow-x-hidden">
      <div className="max-w-360 mx-auto space-y-10 sm:space-y-24">
        {/* ─────────────────────────────────────────────────────────────
            1. HERO: OVERSIZED EDITORIAL TYPOGRAPHY
        ────────────────────────────────────────────────────────────── */}
        <section className="relative pt-0 pb-5 sm:pb-8 border-b-2 border-[color:var(--cw-ink)]">
          {/* Header Metadata Bar */}
          <div className="flex items-center justify-end font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]/70 pb-3 sm:pb-4 border-b border-[color:var(--cw-ink)]/20">
            <span>BENGALURU, INDIA</span>
          </div>

          <div className="pt-3 sm:pt-6">
            {/* Hand-drawn studio note */}
            <div className="inline-flex items-center gap-1.5 font-caveat font-extrabold text-base sm:text-2xl text-[color:var(--cw-ink)]/85 -rotate-2 mb-1.5 sm:mb-3 select-none">
              <span>have something in mind? let&apos;s build it</span>
              <span className="text-xl">↴</span>
            </div>

            {/* Oversized Anton Display Typography with Staggered Composition */}
            <h1 className="font-anton uppercase text-[clamp(2.8rem,11vw,4.2rem)] sm:text-[10vw] lg:text-[8.5vw] 2xl:text-[132px] leading-[0.84] tracking-[-0.045em] text-[color:var(--cw-ink)] mb-3 sm:mb-6">
              HAVE AN IDEA?
              <br />
              <span className="inline-flex items-baseline flex-wrap gap-x-3 sm:gap-x-5">
                <span>LET&apos;S</span>
                <span className="relative inline-block bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] px-2.5 sm:px-6 py-0.5 -rotate-1 border-2 border-[color:var(--cw-ink)] shadow-[3px_3px_0px_#171715] sm:shadow-[4px_4px_0px_#171715]">
                  MAKE IT REAL.
                </span>
              </span>
            </h1>

            {/* Supporting Copy */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 sm:gap-6 pt-1 sm:pt-4">
              <p className="font-dm-sans text-[18px] sm:text-xl text-[color:var(--cw-ink)]/85 max-w-2xl leading-[1.45] sm:leading-relaxed">
                Tell us what you&apos;re looking to print, customise, or create. We&apos;ll help you
                figure out the next step.
              </p>
              <p className="font-dm-sans text-sm text-[color:var(--cw-ink)]/75 max-w-2xl leading-relaxed">
                For your safety, CustomWorks will never ask for your OTP, UPI PIN, or card details over WhatsApp or email.
              </p>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            2. ASYMMETRICAL EDITORIAL SPREAD:
               LEFT: STUDIO MASTHEAD & DIRECT DISPATCH (+ DESKTOP MAP)
               RIGHT: STUDIO COMMISSIONING DOCKET (FORM)
        ────────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* ══════════════════════════════════════════════════════════
              LEFT COLUMN (lg: 5 cols): DIRECT CHANNELS & DESKTOP MAP
          ══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 space-y-8 sm:space-y-12 lg:sticky lg:top-28">
            {/* Direct Studio Channels List */}
            <div className="space-y-4 sm:space-y-6">
              <div className="border-b border-[color:var(--cw-ink)] pb-2">
                <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                  CONTACT DETAILS
                </span>
              </div>

              {/* Telegraphic Link List with Arrow Glides */}
              <div className="divide-y divide-[color:var(--cw-ink)]/20 font-dm-sans">
                {/* 1. Email */}
                <a
                  href={`mailto:${directEmail}`}
                  className="group min-h-16 py-3 flex items-center justify-between gap-2 text-[color:var(--cw-ink)] hover:text-[#4A4843] transition-colors"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[color:var(--cw-ink)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]/60">
                      Email
                    </span>
                    <span className="min-w-0 break-all font-bold text-sm sm:text-base">
                      {directEmail}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>

                {/* 2. WhatsApp */}
                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group min-h-16 py-3 flex items-center justify-between gap-2 text-[color:var(--cw-ink)] hover:text-[#4A4843] transition-colors"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <WhatsAppIcon className="w-4 h-4 text-[color:var(--cw-ink)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]/60">
                      WhatsApp
                    </span>
                    <span className="min-w-0 wrap-break-word font-bold text-sm sm:text-base">
                      {directPhone}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-caveat font-bold text-sm text-[color:var(--cw-ink)]/75 -rotate-2 hidden sm:inline">
                      {supportNote}
                    </span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </a>

                {/* 3. Instagram */}
                <a
                  href={directInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group min-h-16 py-3 flex items-center justify-between gap-2 text-[color:var(--cw-ink)] hover:text-[#4A4843] transition-colors"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <InstagramIcon className="w-4 h-4 text-[color:var(--cw-ink)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]/60">
                      Instagram
                    </span>
                    <span className="min-w-0 wrap-break-word font-bold text-sm sm:text-base">
                      {CONTACT_CONFIG.direct.instagramHandle}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </a>

                {/* 4. Physical Studio Address */}
                <div className="py-4 sm:py-5 space-y-2 sm:space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[color:var(--cw-ink)] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-mono text-xs uppercase tracking-wider text-[color:var(--cw-ink)]/60">
                        Physical Studio
                      </div>
                      <div className="font-anton uppercase text-lg sm:text-xl text-[color:var(--cw-ink)] mt-1">
                        {CONTACT_CONFIG.location.name}
                      </div>
                      <div className="font-dm-sans text-sm text-[color:var(--cw-ink)]/80 mt-0.5 leading-relaxed">
                        <span className="block max-w-[30ch]">{directAddress}</span>
                      </div>
                    </div>
                  </div>

                  {/* Direct Directions Action Link */}
                  <a
                    href={directMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-13.5 inline-flex items-center gap-2 bg-[color:var(--cw-ink)] hover:bg-[color:var(--cw-lime)] text-[color:var(--cw-paper2)] hover:text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs uppercase tracking-wider py-2.5 px-4 transition-all duration-150 border border-[color:var(--cw-ink)]"
                  >
                    <span>Open in Google Maps / Directions</span>
                    <Navigation className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Studio Philosophy Quotation Banner */}
              <div className="p-4 bg-[color:var(--cw-lime)]/25 border-l-4 border-[color:var(--cw-ink)] font-dm-sans text-xs sm:text-sm text-[color:var(--cw-ink)] leading-relaxed">
                We turn <strong className="bg-[color:var(--cw-lime)] px-1 font-bold">“CAN YOU MAKE THIS?”</strong> into{" "}
                <strong className="underline decoration-[color:var(--cw-ink)] decoration-2">
                  “WHERE DID YOU GET THAT?”
                </strong>
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────────────
                SECTION C: SPECIAL ANIMATED SHOP LOCATION MAP (Desktop Only)
                Strictly hidden on mobile screens (< 1024px)
            ────────────────────────────────────────────────────────────── */}
            <div className="hidden lg:block space-y-3">
              <div className="border-b border-[color:var(--cw-ink)] pb-2">
                <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                  JP NAGAR BENGALURU
                </span>
              </div>
              <ShopLocationMap />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT COLUMN (lg: 7 cols): STUDIO COMMISSIONING DOCKET
          ══════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7">
            <SmartEnquiryForm />
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. COMPACT EDITORIAL FAQ (QUIET & EXPANDABLE)
        ────────────────────────────────────────────────────────────── */}
        <section id="faq" className="scroll-mt-24 pt-8 sm:pt-16 border-t-2 border-[color:var(--cw-ink)]">
          <div className="max-w-4xl space-y-5 sm:space-y-8">
            <div className="border-b border-[color:var(--cw-ink)] pb-3">
              <span className="font-mono text-xs uppercase tracking-widest text-[color:var(--cw-ink)]">
                FREQUENT STUDIO INQUIRIES
              </span>
            </div>

            <div className="divide-y divide-[color:var(--cw-ink)]/20">
              {CONTACT_CONFIG.faq.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                const paddedIndex = `0${idx + 1}`;

                return (
                  <div key={item.question} className="py-4 sm:py-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex((prev) => (prev === idx ? null : idx))}
                      className="w-full flex items-start justify-between text-left gap-4 group cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <div className="flex min-w-0 items-start gap-3 sm:gap-5">
                        <span className="font-mono text-xs sm:text-sm text-[color:var(--cw-ink)]/50 shrink-0 mt-0.5">
                          {paddedIndex}
                        </span>
                        <h3 className="min-w-0 font-anton uppercase text-[20px] sm:text-2xl text-[color:var(--cw-ink)] group-hover:text-[#4A4843] transition-colors leading-[1.05] sm:leading-snug">
                          {item.question}
                        </h3>
                      </div>

                      <div className="w-10 h-10 rounded-none border border-[color:var(--cw-ink)] flex items-center justify-center shrink-0 group-hover:bg-[color:var(--cw-lime)] transition-colors mt-0.5">
                        {isOpen ? (
                          <Minus className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="pl-7 sm:pl-11 pt-4 text-sm sm:text-base font-dm-sans text-[color:var(--cw-ink)]/80 leading-relaxed max-w-2xl">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
