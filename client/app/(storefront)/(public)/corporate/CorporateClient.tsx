"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import SmartEnquiryForm from "@/components/contact/SmartEnquiryForm";

const work = [
  { src: "02-spectrum-labs-ieee-lanyards.webp", alt: "Blue and green IEEE Signal Processing Society lanyards", title: "Event lanyards", note: "Spectrum Labs · IEEE Signal Processing Society", shape: "wide" },
  { src: "01-nail-of-tales-business-cards.webp", alt: "Pink custom business cards for Nail of Tales", title: "Branded business cards", note: "Nail of Tales", shape: "portrait" },
  { src: "11-decodex-volunteer-id-cards.webp", alt: "A set of DecodeX volunteer ID cards", title: "Volunteer ID cards", note: "DecodeX event materials", shape: "portrait" },
  { src: "10-custom-white-tshirts.webp", alt: "Custom printed white T-shirts shown on two models", title: "Custom apparel", note: "Personalised garment printing", shape: "wide" },
  { src: "04-ieee-event-banner.webp", alt: "IEEE Signal Processing Society event banner at a venue", title: "Event signage", note: "IEEE Signal Processing Society", shape: "wide" },
  { src: "07-personalised-photo-cards.webp", alt: "Personalised photo cards arranged together", title: "Personalised photo cards", note: "Custom attendee keepsakes", shape: "wide" },
];

const services = [
  { n: "01", title: "Gift Sets & Welcome Kits", href: "#quote", image: "/images/corporate_box.webp", imageAlt: "Branded corporate gift set and welcome kit" },
  { n: "02", title: "Custom Team Apparel", href: "/products?category=Apparel%20%26%20Uniforms", image: "/images/corporate_apparel.webp", imageAlt: "Custom printed hoodies, t-shirts, and teamwear" },
  { n: "03", title: "Event Merchandise", href: "/products?category=Marketing%20%26%20Promotions", image: "/images/corporate-work/03-decodex-lanyards.webp", imageAlt: "Custom branded lanyards and conference badges" },
  { n: "04", title: "Drinkware & Essentials", href: "#quote", image: "/images/corporate_drinkware.webp", imageAlt: "Custom insulated bottles and everyday branded essentials" },
];

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !ref.current || !("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.12 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return <div ref={ref} className={`${className} cw-reveal ${visible ? "is-visible" : ""}`} style={{ "--cw-delay": `${delay}ms` } as React.CSSProperties}>{children}</div>;
}

function SectionLabel({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <div className={`flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[.18em] ${light ? "text-[color:var(--cw-paper)]/60" : "text-[color:var(--cw-ink)]/55"}`}><span className={`h-2 w-2 rounded-full ${light ? "bg-[color:var(--cw-lime)]" : "bg-[color:var(--cw-lime)] ring-1 ring-[color:var(--cw-ink)]/15"}`} />{children}</div>;
}

function Photo({
  name,
  alt,
  className = "",
  priority = false,
  sizes = "(max-width: 760px) 100vw, 50vw",
  fit = "contain",
}: {
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fit?: "contain" | "cover";
}) {
  let src = name;
  if (!src.startsWith("/")) {
    if (src.startsWith("products/")) {
      src = `/images/${src.replace(/^products\//, "")}`;
    } else if (src.startsWith("corporate_")) {
      src = `/images/${src}`;
    } else if (src.startsWith("corporate-work/")) {
      src = `/images/${src}`;
    } else {
      src = `/images/corporate-work/${src}`;
    }
  }
  const fitClass = fit === "cover" ? "object-cover" : "object-contain";
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className={`${fitClass} ${className}`} />;
}

export default function CorporateClient() {
  const reduced = useReducedMotion();
  const [activeImage, setActiveImage] = useState(0);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  // Scroll directly to quote enquiry if requested via hash/query; otherwise ensure page opens at the top
  useEffect(() => {
    const handleScroll = () => {
      if (typeof window === "undefined") return;
      if (window.location.hash === "#quote" || window.location.search.includes("quote")) {
        const el = document.getElementById("quote");
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 120);
        }
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    handleScroll();
    window.addEventListener("hashchange", handleScroll);
    return () => window.removeEventListener("hashchange", handleScroll);
  }, []);

  const steps = [
    ["Tell us what you need", "Share product ideas, an estimated quantity, branding requirements, and your preferred deadline."],
    ["Discuss the details", "Talk through product options, personalisation, artwork, and design assistance for your request."],
    ["Confirm the quote", "Agree on the product selection, quantities, pricing, and the details of your order."],
    ["Production & delivery", "Once details are confirmed, your order proceeds to production and delivery on the agreed timeline."],
  ];
  const faq = [
    ["What kinds of products can I enquire about?", "Corporate gifting, welcome kits, event merchandise, custom apparel, drinkware, cards and stationery, and custom packaging."],
    ["Can you add our logo or individual names?", "Logo printing and custom names can be discussed. The available options depend on the selected product and order requirements."],
    ["Can I supply my own artwork?", "Yes. Customer supplied artwork is welcome, and design assistance is available. We can discuss what suits your selected products."],
    ["Is there a minimum order quantity?", "Minimum quantities are discussed per enquiry. They depend on the selected products and requirements."],
    ["Do you deliver across Karnataka?", "Delivery across Karnataka can be discussed for your order."],
    ["How long will the order take?", "Timing depends on product, quantity, and order requirements. Share your preferred date and the team can discuss feasibility."],
    ["Can I include different products in one order?", "Yes. You can discuss multiple product types within one order."],
  ];
  const showcases = [
    { title: "Welcome kit ideas", text: "Bring together branded stationery, drinkware, and other useful pieces in one enquiry.", image: "01-nail-of-tales-business-cards.webp", alt: "Custom business cards arranged on a wood surface", tags: ["STATIONERY", "GIFTING"] },
    { title: "Event merchandise", text: "Discuss lanyards, attendee materials, and apparel around your event brief.", image: "02-spectrum-labs-ieee-lanyards.webp", alt: "Spectrum Labs and IEEE branded lanyards", tags: ["LANYARDS", "EVENTS"] },
    { title: "Team apparel", text: "Explore apparel and personalisation options for teams and gatherings.", image: "05-custom-black-tshirts.webp", alt: "Two models wearing custom black T-shirts", tags: ["APPAREL", "TEAMWEAR"] },
  ];

  return (
    <main className="bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] overflow-hidden">
      <section className="relative min-h-[680px] lg:min-h-[780px] border-b border-[color:var(--cw-line)] px-5 sm:px-8 lg:px-[6vw] pt-10 lg:pt-16 pb-12">
        <div className="absolute inset-0 pointer-events-none opacity-[.26]" style={{ backgroundImage: "linear-gradient(#DED8CC 1px, transparent 1px), linear-gradient(90deg, #DED8CC 1px, transparent 1px)", backgroundSize: "64px 64px", maskImage: "linear-gradient(90deg, black, transparent 92%)" }} />
        <div className="relative mx-auto max-w-[1500px] grid lg:grid-cols-[1.12fr_.88fr] gap-8 lg:gap-3 items-center min-h-[620px]">
          <div className="relative z-10 pt-4 lg:pt-0">
            <SectionLabel>CUSTOMWORKS / CORPORATE & BULK</SectionLabel>
            <motion.h1 initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0 0)" }} transition={{ duration: .75, ease: [.2, .7, .2, 1] }} className="font-anton uppercase leading-[.88] sm:leading-[.83] tracking-[-.045em] mt-4 sm:mt-7 text-[2.65rem] xs:text-[3.25rem] sm:text-7xl lg:text-[clamp(4rem,11vw,10.7rem)]"><span className="block">Your brand.</span><span className="inline-block bg-[color:var(--cw-lime)] px-2.5 xs:px-3 sm:px-5 py-1.5 sm:py-2 -ml-1 sm:-ml-2 mt-1 sm:mt-2 rounded-[.12em]">Made</span><span className="inline-block ml-2 sm:ml-3">tangible.</span></motion.h1>
            <p className="font-dm-sans text-sm xs:text-base sm:text-lg lg:text-xl leading-relaxed max-w-[550px] mt-4 sm:mt-8 text-[#4A4843]">Custom-branded merchandise, corporate gifts, and business essentials made around your requirements.</p>
            <p className="font-dm-sans text-xs xs:text-sm text-[#4A4843] mt-2 sm:mt-3">Made for your brief. Discuss delivery across Karnataka.</p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-5 sm:mt-7 w-full sm:w-auto">
              <motion.a whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }} href="#quote" className="inline-flex min-h-12 xs:min-h-14 w-full sm:w-auto items-center justify-between gap-4 sm:gap-8 bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] px-5 sm:px-6 rounded-full sm:rounded-none font-dm-sans font-semibold text-xs xs:text-sm border-2 border-[color:var(--cw-ink)] shadow-[4px_4px_0_#C9FF00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)] active:scale-[0.98] transition-transform">Discuss Your Bulk Order <ArrowRight size={17} /></motion.a>
              <a href="#solutions" className="inline-flex min-h-11 xs:min-h-14 w-full sm:w-auto items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6 rounded-full sm:rounded-none border border-[color:var(--cw-ink)]/30 font-dm-sans font-semibold text-xs xs:text-sm hover:border-[color:var(--cw-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)] active:scale-[0.98] transition-transform">Explore What We Make <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="relative min-h-[300px] xs:min-h-[350px] sm:min-h-[460px] lg:min-h-[640px] mt-6 sm:mt-2 lg:mt-0 flex items-center justify-center">
            {/* Top-Left Handwritten Studio Annotation with Organic Sketched Arrow */}
            <div className="absolute -top-7 xs:-top-8 sm:-top-10 left-2 sm:left-4 z-20 flex items-center gap-1.5 sm:gap-2 font-caveat text-xl xs:text-2xl sm:text-3xl text-[color:var(--cw-ink)] rotate-[-4deg] pointer-events-none select-none">
              <span>a brief becomes a thing</span>
              <svg viewBox="0 0 45 28" fill="none" className="w-6 xs:w-8 sm:w-10 h-3.5 xs:h-5 sm:h-6 text-[color:var(--cw-ink)] overflow-visible">
                <path d="M 4 22 C 16 22, 28 14, 38 6 M 28 4 L 39 6 L 35 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            {/* Main Architectural Arched Portal Showcase Frame */}
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-[86%] sm:w-[82%] lg:w-[80%] h-[270px] xs:h-[320px] sm:h-[420px] lg:h-[580px] ml-auto mr-1 sm:mr-3 rounded-[110px_110px_16px_16px] sm:rounded-[180px_180px_24px_24px] lg:rounded-[220px_220px_28px_28px] bg-[#EBE4D6] p-2 xs:p-2.5 sm:p-3 border-2 border-[color:var(--cw-line)] shadow-[0_24px_50px_rgba(23,23,21,0.12),0_8px_18px_rgba(23,23,21,0.06)]"
            >
              {/* Registration Mark Crosshair at Top-Right */}
              <div className="absolute -top-2.5 -right-2.5 sm:-top-3 sm:-right-3 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FAF5EB] border border-[color:var(--cw-ink)]/30 flex items-center justify-center font-mono text-[9px] sm:text-[10px] text-[color:var(--cw-ink)]/70 shadow-sm pointer-events-none">
                +
              </div>

              {/* Bespoke Studio Pill Tag */}
              <div className="absolute top-3.5 xs:top-4 left-3.5 xs:left-4 z-10 bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] font-mono text-[8px] xs:text-[9px] font-bold px-2 py-0.5 rounded tracking-widest uppercase shadow-sm border border-[color:var(--cw-ink)]/10">
                100% BESPOKE
              </div>

              {/* The Photo Clipped to the Arch Dome Silhouette */}
              <div className="relative w-full h-full rounded-[102px_102px_10px_10px] sm:rounded-[170px_170px_18px_18px] lg:rounded-[208px_208px_20px_20px] overflow-hidden bg-[#D8D0C0]">
                <Photo
                  name="10-custom-white-tshirts.webp"
                  alt="Custom white T-shirts worn by two models"
                  fit="cover"
                  priority
                  sizes="(max-width: 760px) 85vw, 45vw"
                  className="object-cover object-top hover:scale-[1.02] transition-transform duration-700"
                />

                {/* Subtle Cinematic Contrast Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 pointer-events-none" />

                {/* Real Work Spec Stamp in Arch Bottom-Right */}
                <div className="absolute bottom-2.5 right-2.5 xs:bottom-3 xs:right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-[color:var(--cw-ink)]/85 backdrop-blur-md text-[color:var(--cw-paper)] border border-white/15 shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cw-lime)] animate-pulse" />
                  <span className="font-mono text-[8px] xs:text-[9px] sm:text-[10px] tracking-widest uppercase font-semibold">
                    REAL WORK · MADE HERE
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Foreground Tactile Studio Specimen Proof Card */}
            <motion.div
              initial={reduced ? false : { opacity: 0, x: -20, rotate: -2 }}
              animate={{ opacity: 1, x: 0, rotate: -6 }}
              transition={{ duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 sm:left-2 bottom-1 xs:bottom-2 sm:bottom-4 w-[48%] xs:w-[46%] sm:w-[42%] lg:w-[38%] bg-[#FAF5EB] p-2 xs:p-2.5 sm:p-3 rounded-lg sm:rounded-xl border border-[#D5CBB8] shadow-[0_20px_42px_rgba(0,0,0,0.22),0_6px_14px_rgba(0,0,0,0.12)] hover:rotate-[-3deg] hover:scale-105 transition-all duration-300 z-30 group cursor-default select-none"
            >
              {/* Frosted Studio Masking Tape at Top */}
              <div className="absolute -top-2.5 sm:-top-3.5 left-1/2 -translate-x-1/2 w-12 sm:w-16 h-4 sm:h-5 bg-[#FAF4E6]/85 backdrop-blur-[1px] border-t border-b border-[#E2D8BF]/80 rotate-1 shadow-[0_2px_4px_rgba(0,0,0,0.06)] pointer-events-none" />

              {/* Specimen Photo Canvas */}
              <div className="relative aspect-[1.3] w-full rounded-md overflow-hidden bg-[#E9E1D2] border border-[#E0D7C4]">
                <Photo
                  name="01-nail-of-tales-business-cards.webp"
                  alt="Custom pink Nail of Tales business cards"
                  fit="cover"
                  sizes="(max-width: 760px) 45vw, 22vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Editorial Spec Label Footer */}
              <div className="pt-1.5 xs:pt-2 sm:pt-2.5 flex items-center justify-between text-[color:var(--cw-ink)]">
                <span className="font-anton uppercase text-[10px] xs:text-xs tracking-tight">
                  NAIL OF TALES
                </span>
                <span className="font-mono text-[7px] xs:text-[8px] text-[color:var(--cw-ink)]/60 tracking-wider">
                  FOIL STAMP // 01
                </span>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="relative mx-auto max-w-[1500px] flex justify-between border-t border-[color:var(--cw-line)] pt-3 sm:pt-4 mt-3 sm:mt-4 font-mono text-[8.5px] xs:text-[10px] tracking-[.15em] uppercase text-[color:var(--cw-ink)]/50"><span>01 — Made around your requirements</span><span>Custom / Corporate / Events</span></div>
      </section>

      <section id="solutions" className="scroll-mt-20 px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto">
          <div className="grid lg:grid-cols-[.75fr_1.25fr] gap-4 sm:gap-8 lg:gap-16 items-end mb-8 sm:mb-10 lg:mb-14"><div><SectionLabel>WHAT WE CAN MAKE</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,7vw,7rem)] leading-[.92] sm:leading-[.88] mt-3 sm:mt-6 max-w-3xl">Merchandise that works <span className="text-[#737067]">for your business.</span></h2></div><p className="font-dm-sans text-xs xs:text-sm sm:text-base lg:text-lg leading-relaxed text-[#4A4843] max-w-xl">From useful everyday pieces to event essentials, start with what you need and build a brief around it.</p></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6 border-t border-[color:var(--cw-ink)]/20 pt-5 sm:pt-8">
            {services.map((item, i) => (
              <Reveal key={item.n} delay={i * 40}>
                <Link
                  href={item.href}
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.99] transition-transform"
                >
                  <div className="relative aspect-[1.28] overflow-hidden rounded-xl bg-[#E8E1D5] border border-[color:var(--cw-line)] shadow-sm">
                    <Photo
                      name={item.image}
                      alt={item.imageAlt}
                      fit="cover"
                      sizes="(max-width: 760px) 50vw, 25vw"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-3 sm:pt-4 flex items-center justify-between gap-2 border-b border-[color:var(--cw-ink)]/15 pb-3">
                    <div>
                      <span className="font-mono text-[8.5px] xs:text-[9.5px] tracking-[.15em] text-[color:var(--cw-ink)]/45 uppercase font-medium">
                        {item.n} / CATEGORY
                      </span>
                      <h3 className="font-anton uppercase text-sm xs:text-base sm:text-xl text-[color:var(--cw-ink)] tracking-tight mt-0.5">
                        {item.title}
                      </h3>
                    </div>
                    <span className="shrink-0 p-1.5 rounded-full bg-[color:var(--cw-ink)]/5 group-hover:bg-[color:var(--cw-lime)] group-hover:text-[color:var(--cw-ink)] transition-colors">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.82fr_1.18fr] gap-8 sm:gap-12 lg:gap-20">
          <div><SectionLabel light>THE DETAILS ARE YOURS</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,7vw,6.7rem)] leading-[.92] sm:leading-[.88] mt-3 sm:mt-6">Built around <span className="text-[color:var(--cw-lime)]">your requirements.</span></h2><p className="font-dm-sans text-xs xs:text-sm sm:text-base text-[color:var(--cw-paper)]/70 leading-relaxed mt-3 sm:mt-7 max-w-md">A business order can bring together products, people, and a clear point of view. Tell us what matters and we can discuss the options that fit.</p><p className="font-caveat text-[color:var(--cw-lime)] text-xl xs:text-2xl mt-3 sm:mt-6">the small details make it yours</p></div>
          <div className="grid sm:grid-cols-2 border-t border-[color:var(--cw-paper)]/20">
            {[
              ["01", "Your branding", "Logo printing options based on the selected product."],
              ["02", "Personalised details", "Custom names and individual personalisation where supported."],
              ["03", "Your artwork, your direction", "Supply your artwork, or discuss available design assistance."],
              ["04", "Multiple products, one brief", "Discuss different product types together in one order."],
            ].map(([n, title, desc]) => <Reveal key={n} className="border-b border-[color:var(--cw-paper)]/20 py-4 xs:py-5 sm:py-6 pr-3 sm:pr-5"><span className="font-mono text-[9px] xs:text-[10px] tracking-[.16em] text-[color:var(--cw-lime)]">{n} / CAPABILITY</span><h3 className="font-anton uppercase text-xl sm:text-2xl mt-2 sm:mt-4">{title}</h3><p className="font-dm-sans text-xs xs:text-sm text-[color:var(--cw-paper)]/65 mt-1 sm:mt-2 leading-relaxed">{desc}</p></Reveal>)}
            <div className="sm:col-span-2 py-3 sm:py-4 font-dm-sans text-[11px] sm:text-xs text-[color:var(--cw-paper)]/45">Exact customisation options depend on the selected products and order requirements.</div>
          </div>
        </div>
      </section>

      <section id="work" className="scroll-mt-16 px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto"><div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-9 lg:mb-12"><div><SectionLabel>SELECTED COMPLETED WORK</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,7vw,7rem)] leading-[.92] sm:leading-[.87] mt-3 sm:mt-6">Real work.<br /><span className="bg-[color:var(--cw-lime)] px-1.5 xs:px-2">Real branding.</span></h2></div><p className="font-dm-sans text-xs xs:text-sm text-[#4A4843] max-w-sm leading-relaxed mt-1 sm:mt-0">A curated selection of completed CustomWorks pieces. Each image shows the actual product; captions describe what is visible.</p></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 xs:gap-3 sm:gap-4 grid-flow-dense">
            {work.map((item, i) => <Reveal key={item.src} delay={(i % 4) * 40} className={`${item.shape === "portrait" ? "row-span-2" : ""}`}><figure className="group h-full flex flex-col"><div className={`relative bg-[#E9E3D8] border border-[color:var(--cw-line)] rounded-lg sm:rounded-none overflow-hidden ${item.shape === "portrait" ? "h-full min-h-[200px] xs:min-h-[240px] sm:min-h-[360px]" : "aspect-[1.3]"}`}><Photo name={item.src} alt={item.alt} sizes="(max-width: 760px) 50vw, 25vw" className="p-1 sm:p-2 transition-transform duration-500 group-hover:scale-[1.015]" /></div><figcaption className="py-2 xs:py-2.5 sm:py-3 border-b border-[color:var(--cw-ink)]/15"><div className="flex justify-between gap-1.5 sm:gap-2 items-baseline"><strong className="font-anton uppercase text-xs xs:text-sm sm:text-base font-normal">{item.title}</strong><span className="font-mono text-[8px] xs:text-[9px] text-[color:var(--cw-ink)]/45 shrink-0">{String(i + 1).padStart(2, "0")}</span></div><p className="font-dm-sans text-[9px] xs:text-[10px] sm:text-xs text-[#4A4843] mt-0.5 sm:mt-1">{item.note}</p></figcaption></figure></Reveal>)}
          </div>
          <p className="font-dm-sans text-[10px] xs:text-[11px] text-[color:var(--cw-ink)]/45 mt-3 sm:mt-5">Client and project names appear only where visible in the original photographs. Their inclusion documents the pictured work and does not imply endorsement.</p>
        </div>
      </section>

      <section className="bg-[#E8E1D5] px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto"><div className="grid lg:grid-cols-[.8fr_1.2fr] gap-6 sm:gap-10 lg:gap-20"><div><SectionLabel>THE PROCESS</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3.3rem,7vw,7rem)] leading-[.92] sm:leading-[.87] mt-3 sm:mt-6">From brief<br />to delivery.</h2><p className="font-dm-sans text-xs xs:text-sm text-[#4A4843] mt-3 sm:mt-6 leading-relaxed max-w-sm">A clear conversation to shape your order around the details that matter.</p></div><div className="border-t border-[color:var(--cw-ink)]/25">
          {steps.map(([title, desc], i) => <Reveal key={title} delay={i * 45}><div className="grid grid-cols-[38px_1fr] sm:grid-cols-[70px_1fr] gap-2.5 xs:gap-3 sm:gap-5 py-3.5 xs:py-4 sm:py-5 lg:py-6 border-b border-[color:var(--cw-ink)]/25"><span className="font-anton text-2xl xs:text-3xl sm:text-4xl text-[#8D887D]">0{i + 1}</span><div><h3 className="font-anton uppercase text-lg xs:text-xl sm:text-2xl">{title}</h3><p className="font-dm-sans text-xs xs:text-sm text-[#4A4843] leading-relaxed mt-1 sm:mt-2 max-w-2xl">{desc}</p></div></div></Reveal>)}
        </div></div></div>
      </section>

      <section className="px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28 overflow-hidden">
        <div className="max-w-[1500px] mx-auto"><div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 sm:gap-6 mb-6 sm:mb-9"><div><SectionLabel>IDEAS TO DISCUSS</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,7vw,7rem)] leading-[.92] sm:leading-[.87] mt-3 sm:mt-6">One brief.<br /><span className="text-[#777267]">Multiple possibilities.</span></h2></div><p className="font-dm-sans text-xs xs:text-sm max-w-sm text-[#4A4843] leading-relaxed mt-1 sm:mt-0">Illustrative combinations only. Product availability and options are discussed around your enquiry.</p></div>
          <div className="grid lg:grid-cols-[1.15fr_.85fr] gap-3 sm:gap-4 lg:gap-5 items-stretch"><div className="relative min-h-[220px] xs:min-h-[260px] sm:min-h-[450px] rounded-lg sm:rounded-none bg-[#E8E1D5] overflow-hidden"><Photo name={showcases[activeImage].image} alt={showcases[activeImage].alt} fit="cover" sizes="(max-width: 760px) 100vw, 60vw" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[color:var(--cw-ink)]/75 to-transparent h-1/2"/><div className="absolute bottom-3 left-3 xs:bottom-4 xs:left-4 sm:bottom-7 sm:left-7 text-[color:var(--cw-paper)]"><div className="flex gap-1.5 xs:gap-2 mb-2 sm:mb-3">{showcases[activeImage].tags.map(tag => <span key={tag} className="font-mono text-[8px] xs:text-[9px] tracking-wider bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] px-1.5 xs:px-2 py-0.5 xs:py-1">{tag}</span>)}</div><h3 className="font-anton uppercase text-2xl xs:text-3xl sm:text-5xl">{showcases[activeImage].title}</h3><p className="font-dm-sans text-xs xs:text-sm mt-1 sm:mt-2 max-w-lg">{showcases[activeImage].text}</p></div></div><div className="flex flex-col border-t border-[color:var(--cw-ink)]/20">{showcases.map((item, i)=><button key={item.title} onClick={()=>setActiveImage(i)} aria-pressed={activeImage===i} className={`flex-1 text-left border-b border-[color:var(--cw-ink)]/20 py-3.5 xs:py-4 sm:py-7 px-2.5 xs:px-3 sm:px-5 grid grid-cols-[68px_1fr_18px] xs:grid-cols-[82px_1fr_22px] sm:grid-cols-[112px_1fr_24px] gap-2.5 xs:gap-4 items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--cw-ink)] ${activeImage===i?"bg-[color:var(--cw-lime)]":"hover:bg-[#E8E1D5]"}`}><span className="relative aspect-square rounded-md sm:rounded-none bg-[color:var(--cw-paper3)] overflow-hidden"><Photo name={item.image} alt="" fit="cover" sizes="112px" /></span><span><span className="block font-mono text-[8px] xs:text-[9px] text-[color:var(--cw-ink)]/55 tracking-widest">0{i+1} / CONCEPT</span><span className="block font-anton uppercase text-lg xs:text-xl sm:text-2xl mt-0.5 sm:mt-1">{item.title}</span><span className="block font-dm-sans text-[11px] xs:text-xs text-[#4A4843] mt-0.5 sm:mt-1 leading-relaxed">{item.text}</span></span><ArrowRight size={16}/></button>)}</div></div>
        </div>
      </section>

      <section className="bg-[color:var(--cw-lime)] px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-12 sm:py-16 lg:py-24"><div className="max-w-[1500px] mx-auto grid md:grid-cols-[1fr_auto] gap-5 sm:gap-8 items-center"><div><SectionLabel>PERSONALISE THE DETAILS</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,7vw,6.5rem)] leading-[.92] sm:leading-[.88] mt-3 sm:mt-5 max-w-4xl">Make it yours.<br />Down to the details.</h2><p className="font-dm-sans text-xs xs:text-sm sm:text-base leading-relaxed mt-3 sm:mt-5 max-w-2xl text-[color:var(--cw-ink)]/75">Logo printing, custom names, customer supplied artwork, and design assistance can all be discussed. Available customisation depends on the product and your requirements.</p></div><a href="#quote" className="inline-flex min-h-12 xs:min-h-14 w-full sm:w-auto items-center justify-between gap-6 sm:gap-8 bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] px-5 rounded-full sm:rounded-none font-dm-sans font-semibold text-xs xs:text-sm border-2 border-[color:var(--cw-ink)] shadow-[4px_4px_0_#FBF7EF] focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-[0.98] transition-transform">Plan your order <ArrowRight size={17}/></a></div></section>

      <section id="quote" className="scroll-mt-16 px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28 bg-[color:var(--cw-paper)]"><div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.8fr_1.2fr] gap-6 sm:gap-10 lg:gap-20"><div className="lg:sticky lg:top-24 lg:self-start"><SectionLabel>START A CONVERSATION</SectionLabel><h2 className="font-anton uppercase text-[2.4rem] xs:text-[3rem] sm:text-6xl lg:text-[clamp(3.4rem,7vw,7rem)] leading-[.92] sm:leading-[.86] mt-3 sm:mt-6">Let’s plan<br />your order.</h2><p className="font-dm-sans text-xs xs:text-sm sm:text-base text-[#4A4843] leading-relaxed mt-3 sm:mt-6 max-w-md">Tell us a little about what you have in mind. We’ll use the details to understand your requirements and discuss the next steps.</p><div className="mt-5 sm:mt-8 border-t border-[color:var(--cw-line)] pt-4 sm:pt-5 space-y-3 sm:space-y-4"><div className="flex gap-2.5 sm:gap-3"><Check size={16} className="text-[#657f00] shrink-0 mt-0.5"/><p className="font-dm-sans text-xs xs:text-sm text-[#4A4843]">No fixed minimum published; quantities are discussed per enquiry.</p></div><div className="flex gap-2.5 sm:gap-3"><Check size={16} className="text-[#657f00] shrink-0 mt-0.5"/><p className="font-dm-sans text-xs xs:text-sm text-[#4A4843]">Timing depends on the products, quantity, and order requirements.</p></div></div><a href="#faq" className="inline-flex items-center gap-2 font-dm-sans text-xs xs:text-sm font-semibold underline underline-offset-4 mt-5 sm:mt-7">Read common questions <ArrowDown size={14}/></a></div><div className="border border-[color:var(--cw-line)] bg-[color:var(--cw-paper3)] p-3 xs:p-4 sm:p-7 lg:p-9 rounded-xl sm:rounded-none"><SmartEnquiryForm initialEnquiryType="Corporate & Bulk Orders" includeCorporateFields /></div></div></section>

      <section id="faq" className="scroll-mt-16 px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-10 xs:py-14 sm:py-20 lg:py-28"><div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.75fr_1.25fr] gap-6 sm:gap-10 lg:gap-20"><div><SectionLabel>GOOD TO KNOW</SectionLabel><h2 className="font-anton uppercase text-[2.2rem] xs:text-[2.7rem] sm:text-6xl lg:text-[clamp(3rem,6vw,6rem)] leading-[.92] sm:leading-[.88] mt-3 sm:mt-6">Questions,<br /><span className="text-[#777267]">answered.</span></h2></div><div className="border-t border-[color:var(--cw-ink)]/25">{faq.map(([q,a],i)=><div key={q} className="border-b border-[color:var(--cw-ink)]/25"><button type="button" aria-expanded={faqOpen===i} onClick={()=>setFaqOpen(faqOpen===i?null:i)} className="w-full min-h-13 xs:min-h-16 sm:min-h-[74px] py-2 sm:py-0 flex justify-between items-center gap-3 sm:gap-5 text-left font-dm-sans font-semibold text-xs xs:text-sm sm:text-base focus-visible:outline-2 focus-visible:outline-offset-[-2px]"><span>{q}</span><span className={`font-anton text-lg sm:text-xl transition-transform ${faqOpen===i?"rotate-45":""}`} aria-hidden="true">＋</span></button>{faqOpen===i&&<p className="font-dm-sans text-xs xs:text-sm text-[#4A4843] leading-relaxed max-w-2xl pb-4 sm:pb-5 pr-4 sm:pr-10">{a}</p>}</div>)}</div></div></section>

      <section className="bg-[color:var(--cw-ink)] text-[color:var(--cw-paper)] px-4 xs:px-5 sm:px-8 lg:px-[6vw] py-12 xs:py-14 sm:py-16 lg:py-24 pb-24 sm:pb-16 lg:pb-24"><div className="max-w-[1500px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6 sm:gap-8"><div><SectionLabel light>READY WHEN YOU ARE</SectionLabel><h2 className="font-anton uppercase text-[2.4rem] xs:text-[3rem] sm:text-6xl lg:text-[clamp(3.2rem,8vw,8rem)] leading-[.9] sm:leading-[.84] mt-3 sm:mt-6">Let’s put your<br /><span className="text-[color:var(--cw-lime)]">brand out there.</span></h2></div><div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 w-full sm:w-auto"><a href="#quote" className="inline-flex min-h-12 xs:min-h-14 w-full sm:w-auto items-center justify-between gap-6 sm:gap-8 bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] px-5 rounded-full sm:rounded-none font-dm-sans font-semibold text-xs xs:text-sm border-2 border-[color:var(--cw-lime)] focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-[0.98] transition-transform">Discuss Your Bulk Order <ArrowRight size={17}/></a><Link href="/products" className="inline-flex min-h-11 xs:min-h-14 w-full sm:w-auto items-center justify-between gap-6 sm:gap-8 border border-[color:var(--cw-paper)]/35 px-5 rounded-full sm:rounded-none font-dm-sans font-semibold text-xs xs:text-sm hover:bg-[color:var(--cw-paper)] hover:text-[color:var(--cw-ink)] active:scale-[0.98] transition-all">Browse Products <ArrowUpRight size={16}/></Link></div></div></section>

      {/* ── MOBILE STICKY FLOATING QUICK ACTION PILL (sm:hidden) ── */}
      <div className="sm:hidden fixed bottom-4 inset-x-4 z-40 flex items-center justify-center pointer-events-none">
        <a
          href="#quote"
          className="pointer-events-auto inline-flex items-center justify-between gap-3 w-full max-w-sm px-4 py-3 rounded-full bg-[color:var(--cw-ink)]/95 backdrop-blur-md text-[color:var(--cw-paper)] border border-white/15 shadow-[0_12px_28px_rgba(0,0,0,0.4),0_0_0_1px_color-mix(in_srgb,var(--cw-lime)_45%,transparent)] active:scale-95 transition-all"
        >
          <span className="font-dm-sans font-bold text-[11px] uppercase tracking-wider flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[color:var(--cw-lime)] animate-pulse" />
            Discuss Bulk Order
          </span>
          <span className="w-6 h-6 rounded-full bg-[color:var(--cw-lime)] text-[color:var(--cw-ink)] flex items-center justify-center font-bold">
            <ArrowRight size={13} />
          </span>
        </a>
      </div>

      <style jsx global>{`@keyframes cw-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}.cw-reveal{opacity:1}.cw-reveal.is-visible{animation:cw-rise .58s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--cw-delay,0ms)}@media(prefers-reduced-motion:reduce){.cw-reveal.is-visible{animation:none!important}*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}`}</style>
    </main>
  );
}
