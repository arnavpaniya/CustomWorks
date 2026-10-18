"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, PackageCheck, PencilRuler, Shirt, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import SmartEnquiryForm from "@/components/contact/SmartEnquiryForm";

const work = [
  { src: "02-spectrum-labs-ieee-lanyards.webp", alt: "Blue and green IEEE Signal Processing Society lanyards", title: "Event lanyards", note: "Spectrum Labs · IEEE Signal Processing Society", shape: "wide" },
  { src: "01-nail-of-tales-business-cards.webp", alt: "Pink custom business cards for Nail of Tales", title: "Branded business cards", note: "Nail of Tales", shape: "portrait" },
  { src: "11-decodex-volunteer-id-cards.webp", alt: "A set of DecodeX volunteer ID cards", title: "Volunteer ID cards", note: "DecodeX event materials", shape: "portrait" },
  { src: "10-custom-white-tshirts.webp", alt: "Custom printed white T-shirts shown on two models", title: "Custom apparel", note: "Personalised garment printing", shape: "wide" },
  { src: "04-ieee-event-banner.webp", alt: "IEEE Signal Processing Society event banner at a venue", title: "Event signage", note: "IEEE Signal Processing Society", shape: "wide" },
  { src: "06-core-branded-lanyards.webp", alt: "Black and cream CORE branded lanyards", title: "Branded lanyards", note: "CORE event merchandise", shape: "wide" },
  { src: "07-personalised-photo-cards.webp", alt: "Personalised photo cards arranged together", title: "Personalised photo cards", note: "Custom attendee keepsakes", shape: "wide" },
  { src: "08-custom-text-printing.webp", alt: "Custom text being applied to a dark garment", title: "Custom text printing", note: "A close-up from the studio", shape: "portrait" },
  { src: "12-core-event-id-cards.webp", alt: "Rows of CORE event ID cards", title: "Event ID cards", note: "CORE event materials", shape: "wide" },
  { src: "03-decodex-lanyards.webp", alt: "DecodeX branded lanyards with metal clips", title: "Event lanyards", note: "DecodeX event merchandise", shape: "wide" },
  { src: "05-custom-black-tshirts.webp", alt: "Custom black T-shirts shown on two models", title: "Custom apparel", note: "Printed black T-shirts", shape: "wide" },
  { src: "09-spectrum-labs-lanyards.webp", alt: "Blue and green Spectrum Labs lanyards", title: "Branded lanyards", note: "Spectrum Labs event merchandise", shape: "wide" },
  { src: "13-decodex-volunteer-badges.webp", alt: "DecodeX volunteer photo badges arranged together", title: "Volunteer badges", note: "DecodeX event materials", shape: "wide" },
];

const services = [
  { n: "01", title: "Corporate gifting", desc: "Thoughtful branded pieces for teams, clients, and occasions.", icon: Sparkles, href: "/products?category=Corporate%20Gifting", image: "/images/corporate_box.webp", imageAlt: "Branded gift set example" },
  { n: "02", title: "Welcome kits", desc: "Bring useful branded products together under one brief.", icon: PackageCheck, href: "#quote", image: "/images/corporate_box.webp", imageAlt: "Branded gift set example" },
  { n: "03", title: "Event merchandise", desc: "Lanyards, attendee materials, and merchandise for your event.", icon: Sparkles, href: "/products?category=Marketing%20%26%20Promotions", image: "/images/corporate-work/03-decodex-lanyards.webp", imageAlt: "DecodeX event lanyards" },
  { n: "04", title: "Custom apparel", desc: "Branded clothing for your team, campaign, or gathering.", icon: Shirt, href: "/products?category=Apparel%20%26%20Uniforms", image: "/images/corporate_apparel.webp", imageAlt: "Folded custom apparel example" },
  { n: "05", title: "Branded drinkware", desc: "Explore drinkware options that can carry your identity.", icon: Sparkles, href: "#quote", image: "/images/corporate_drinkware.webp", imageAlt: "Branded drinkware example" },
  { n: "06", title: "Cards & stationery", desc: "Visiting cards, pens, and everyday branded essentials.", icon: PencilRuler, href: "/products?category=Office%20%26%20Stationery", image: "/images/corporate_stationery.webp", imageAlt: "Branded notebook and pen example" },
  { n: "07", title: "Custom packaging", desc: "Packaging ideas discussed around your product and brief.", icon: PackageCheck, href: "#quote", image: "/images/corporate_packaging.webp", imageAlt: "Custom packaging example" },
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
  return <div className={`flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[.18em] ${light ? "text-[#FBF7EF]/60" : "text-[#171715]/55"}`}><span className={`h-2 w-2 rounded-full ${light ? "bg-[#C9FF00]" : "bg-[#C9FF00] ring-1 ring-[#171715]/15"}`} />{children}</div>;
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
    <main className="bg-[#F5F0E6] text-[#171715] overflow-hidden">
      <section className="relative min-h-[680px] lg:min-h-[780px] border-b border-[#DED8CC] px-5 sm:px-8 lg:px-[6vw] pt-10 lg:pt-16 pb-12">
        <div className="absolute inset-0 pointer-events-none opacity-[.26]" style={{ backgroundImage: "linear-gradient(#DED8CC 1px, transparent 1px), linear-gradient(90deg, #DED8CC 1px, transparent 1px)", backgroundSize: "64px 64px", maskImage: "linear-gradient(90deg, black, transparent 92%)" }} />
        <div className="relative mx-auto max-w-[1500px] grid lg:grid-cols-[1.12fr_.88fr] gap-8 lg:gap-3 items-center min-h-[620px]">
          <div className="relative z-10 pt-4 lg:pt-0">
            <SectionLabel>CUSTOMWORKS / CORPORATE & BULK</SectionLabel>
            <motion.h1 initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0 0)" }} transition={{ duration: .75, ease: [.2, .7, .2, 1] }} className="font-anton uppercase leading-[.83] tracking-[-.045em] mt-7 text-[clamp(4rem,11vw,10.7rem)]"><span className="block">Your brand.</span><span className="inline-block bg-[#C9FF00] px-3 sm:px-5 py-2 -ml-2 mt-2 rounded-[.12em]">Made</span><span className="inline-block ml-3">tangible.</span></motion.h1>
            <p className="font-dm-sans text-base sm:text-lg lg:text-xl leading-relaxed max-w-[550px] mt-8 text-[#4A4843]">Custom-branded merchandise, corporate gifts, and business essentials made around your requirements.</p>
            <p className="font-dm-sans text-sm text-[#4A4843] mt-3">Made for your brief. Discuss delivery across Karnataka.</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <motion.a whileHover={reduced ? undefined : { y: -2 }} whileTap={reduced ? undefined : { scale: .98 }} href="#quote" className="inline-flex min-h-14 items-center justify-between gap-8 bg-[#171715] text-[#FBF7EF] px-5 sm:px-6 font-dm-sans font-semibold text-sm border-2 border-[#171715] shadow-[4px_4px_0_#C9FF00] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171715]">Discuss Your Bulk Order <ArrowRight size={18} /></motion.a>
              <a href="#solutions" className="inline-flex min-h-14 items-center justify-between gap-8 px-5 sm:px-6 border border-[#171715]/30 font-dm-sans font-semibold text-sm hover:border-[#171715] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171715]">Explore What We Make <ArrowDown size={17} /></a>
            </div>
          </div>
          <div className="relative min-h-[350px] sm:min-h-[440px] lg:min-h-[640px] mt-2 lg:mt-0">
            <div className="absolute right-[1%] top-[8%] w-[76%] h-[75%] bg-[#E7E0D2] border border-[#DED8CC] rounded-[48%_48%_8px_8px] overflow-hidden" />
            <motion.div initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .15 }} className="absolute right-[7%] top-[4%] w-[70%] h-[78%]">
              <Photo name="10-custom-white-tshirts.webp" alt="Custom white T-shirts worn by two models" priority sizes="(max-width: 760px) 85vw, 45vw" />
            </motion.div>
            <motion.div initial={reduced ? false : { opacity: 0, x: 16, rotate: 4 }} animate={{ opacity: 1, x: 0, rotate: 4 }} transition={{ duration: .6, delay: .38 }} className="absolute left-[1%] bottom-[2%] w-[38%] h-[38%] bg-[#FBF7EF] border border-[#DED8CC] shadow-[0_18px_50px_#17171518] p-2 sm:p-3 rotate-[-4deg]">
              <Photo name="01-nail-of-tales-business-cards.webp" alt="Custom pink Nail of Tales business cards" sizes="(max-width: 760px) 40vw, 20vw" />
            </motion.div>
            <div className="absolute right-[1%] bottom-[1%] bg-[#171715] text-[#FBF7EF] px-3 py-2 text-[9px] font-mono tracking-[.14em] uppercase">Real work / made here</div>
            <div className="absolute top-[5%] left-[4%] font-caveat text-xl sm:text-2xl rotate-[-8deg] text-[#4A4843]">a brief becomes a thing ↗</div>
          </div>
        </div>
        <div className="relative mx-auto max-w-[1500px] flex justify-between border-t border-[#DED8CC] pt-4 mt-4 font-mono text-[9px] sm:text-[10px] tracking-[.15em] uppercase text-[#171715]/50"><span>01 — Made around your requirements</span><span>Custom / Corporate / Events</span></div>
      </section>

      <section id="solutions" className="scroll-mt-20 px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto">
          <div className="grid lg:grid-cols-[.75fr_1.25fr] gap-8 lg:gap-16 items-end mb-10 lg:mb-14"><div><SectionLabel>WHAT WE CAN MAKE</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,7vw,7rem)] leading-[.88] mt-6 max-w-3xl">Merchandise that works <span className="text-[#737067]">for your business.</span></h2></div><p className="font-dm-sans text-base lg:text-lg leading-relaxed text-[#4A4843] max-w-xl">From useful everyday pieces to event essentials, start with what you need and build a brief around it.</p></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-4 lg:gap-x-5 border-t border-[#171715]/20">
            {services.map((item, i) => <Reveal key={item.n} delay={i * 35} className={i === 0 ? "lg:col-span-2" : ""}><Link href={item.href} className={`group block border-b border-[#171715]/20 py-5 lg:py-6 focus-visible:outline-2 focus-visible:outline-offset-2 ${i === 0 ? "grid grid-cols-2 gap-4 items-center" : ""}`}>
              <div className={`relative overflow-hidden bg-[#E8E1D5] ${i === 0 ? "aspect-[1.15]" : "aspect-[1.65]"}`}><Photo name={item.image} alt={item.imageAlt} fit="cover" sizes="(max-width: 760px) 48vw, 28vw" className="transition-transform duration-500 group-hover:scale-[1.025]" /></div>
              <div className={`${i === 0 ? "" : "pt-4"}`}><div className="flex justify-between items-center"><span className="font-mono text-[10px] tracking-[.15em] text-[#171715]/45">{item.n}</span><item.icon size={16} strokeWidth={1.5} /></div><h3 className="font-anton uppercase text-xl sm:text-2xl mt-3">{item.title}</h3><p className="font-dm-sans text-sm text-[#4A4843] leading-relaxed mt-2">{item.desc}</p><span className="inline-flex items-center gap-2 font-dm-sans text-xs font-semibold mt-4 group-hover:gap-3 transition-all">Explore / enquire <ArrowUpRight size={14} /></span></div>
            </Link></Reveal>)}
          </div>
        </div>
      </section>

      <section className="bg-[#171715] text-[#FBF7EF] px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.82fr_1.18fr] gap-12 lg:gap-20">
          <div><SectionLabel light>THE DETAILS ARE YOURS</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,7vw,6.7rem)] leading-[.88] mt-6">Built around <span className="text-[#C9FF00]">your requirements.</span></h2><p className="font-dm-sans text-[#FBF7EF]/70 leading-relaxed mt-7 max-w-md">A business order can bring together products, people, and a clear point of view. Tell us what matters and we can discuss the options that fit.</p><p className="font-caveat text-[#C9FF00] text-2xl mt-6">the small details make it yours</p></div>
          <div className="grid sm:grid-cols-2 border-t border-[#FBF7EF]/20">
            {[
              ["01", "Your branding", "Logo printing options based on the selected product."],
              ["02", "Personalised details", "Custom names and individual personalisation where supported."],
              ["03", "Your artwork, your direction", "Supply your artwork, or discuss available design assistance."],
              ["04", "Multiple products, one brief", "Discuss different product types together in one order."],
            ].map(([n, title, desc]) => <Reveal key={n} className="border-b border-[#FBF7EF]/20 py-6 pr-5"><span className="font-mono text-[10px] tracking-[.16em] text-[#C9FF00]">{n} / CAPABILITY</span><h3 className="font-anton uppercase text-2xl mt-4">{title}</h3><p className="font-dm-sans text-sm text-[#FBF7EF]/65 mt-2 leading-relaxed">{desc}</p></Reveal>)}
            <div className="sm:col-span-2 py-4 font-dm-sans text-xs text-[#FBF7EF]/45">Exact customisation options depend on the selected products and order requirements.</div>
          </div>
        </div>
      </section>

      <section id="work" className="scroll-mt-16 px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto"><div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9 lg:mb-12"><div><SectionLabel>SELECTED COMPLETED WORK</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,7vw,7rem)] leading-[.87] mt-6">Real work.<br /><span className="bg-[#C9FF00] px-2">Real branding.</span></h2></div><p className="font-dm-sans text-sm text-[#4A4843] max-w-sm leading-relaxed">A selection of completed CustomWorks pieces. Each image shows the actual product; captions describe what is visible.</p></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {work.map((item, i) => <Reveal key={item.src} delay={(i % 4) * 40} className={`${item.shape === "portrait" ? "row-span-2" : ""}`}><figure className="group h-full flex flex-col"><div className={`relative bg-[#E9E3D8] border border-[#DED8CC] ${item.shape === "portrait" ? "h-full min-h-[240px] sm:min-h-[360px]" : "aspect-[1.3]"}`}><Photo name={item.src} alt={item.alt} sizes="(max-width: 760px) 50vw, 25vw" className="p-1.5 sm:p-2 transition-transform duration-500 group-hover:scale-[1.015]" /></div><figcaption className="py-3 border-b border-[#171715]/15"><div className="flex justify-between gap-2 items-baseline"><strong className="font-anton uppercase text-sm sm:text-base font-normal">{item.title}</strong><span className="font-mono text-[9px] text-[#171715]/45 shrink-0">{String(i + 1).padStart(2, "0")}</span></div><p className="font-dm-sans text-[10px] sm:text-xs text-[#4A4843] mt-1">{item.note}</p></figcaption></figure></Reveal>)}
          </div>
          <p className="font-dm-sans text-[11px] text-[#171715]/45 mt-5">Client and project names appear only where visible in the original photographs. Their inclusion documents the pictured work and does not imply endorsement.</p>
        </div>
      </section>

      <section className="bg-[#E8E1D5] px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28">
        <div className="max-w-[1500px] mx-auto"><div className="grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-20"><div><SectionLabel>THE PROCESS</SectionLabel><h2 className="font-anton uppercase text-[clamp(3.3rem,7vw,7rem)] leading-[.87] mt-6">From brief<br />to delivery.</h2><p className="font-dm-sans text-sm text-[#4A4843] mt-6 leading-relaxed max-w-sm">A clear conversation to shape your order around the details that matter.</p></div><div className="border-t border-[#171715]/25">
          {steps.map(([title, desc], i) => <Reveal key={title} delay={i * 45}><div className="grid grid-cols-[48px_1fr] sm:grid-cols-[70px_1fr] gap-3 sm:gap-5 py-5 sm:py-6 border-b border-[#171715]/25"><span className="font-anton text-3xl sm:text-4xl text-[#8D887D]">0{i + 1}</span><div><h3 className="font-anton uppercase text-xl sm:text-2xl">{title}</h3><p className="font-dm-sans text-sm text-[#4A4843] leading-relaxed mt-2 max-w-2xl">{desc}</p></div></div></Reveal>)}
        </div></div></div>
      </section>

      <section className="px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28 overflow-hidden">
        <div className="max-w-[1500px] mx-auto"><div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-9"><div><SectionLabel>IDEAS TO DISCUSS</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,7vw,7rem)] leading-[.87] mt-6">One brief.<br /><span className="text-[#777267]">Multiple possibilities.</span></h2></div><p className="font-dm-sans text-sm max-w-sm text-[#4A4843] leading-relaxed">Illustrative combinations only. Product availability and options are discussed around your enquiry.</p></div>
          <div className="grid lg:grid-cols-[1.15fr_.85fr] gap-4 lg:gap-5 items-stretch"><div className="relative min-h-[300px] sm:min-h-[450px] bg-[#E8E1D5] overflow-hidden"><Photo name={showcases[activeImage].image} alt={showcases[activeImage].alt} fit="cover" sizes="(max-width: 760px) 100vw, 60vw" /><div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171715]/75 to-transparent h-1/2"/><div className="absolute bottom-5 left-5 sm:bottom-7 sm:left-7 text-[#FBF7EF]"><div className="flex gap-2 mb-3">{showcases[activeImage].tags.map(tag => <span key={tag} className="font-mono text-[9px] tracking-wider bg-[#C9FF00] text-[#171715] px-2 py-1">{tag}</span>)}</div><h3 className="font-anton uppercase text-3xl sm:text-5xl">{showcases[activeImage].title}</h3><p className="font-dm-sans text-sm mt-2 max-w-lg">{showcases[activeImage].text}</p></div></div><div className="flex flex-col border-t border-[#171715]/20">{showcases.map((item, i)=><button key={item.title} onClick={()=>setActiveImage(i)} aria-pressed={activeImage===i} className={`flex-1 text-left border-b border-[#171715]/20 py-5 sm:py-7 px-3 sm:px-5 grid grid-cols-[82px_1fr_22px] sm:grid-cols-[112px_1fr_24px] gap-4 items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#171715] ${activeImage===i?"bg-[#C9FF00]":"hover:bg-[#E8E1D5]"}`}><span className="relative aspect-square bg-[#F5F0E6] overflow-hidden"><Photo name={item.image} alt="" fit="cover" sizes="112px" /></span><span><span className="block font-mono text-[9px] text-[#171715]/55 tracking-widest">0{i+1} / CONCEPT</span><span className="block font-anton uppercase text-xl sm:text-2xl mt-1">{item.title}</span><span className="block font-dm-sans text-xs text-[#4A4843] mt-1 leading-relaxed">{item.text}</span></span><ArrowRight size={18}/></button>)}</div></div>
        </div>
      </section>

      <section className="bg-[#C9FF00] px-5 sm:px-8 lg:px-[6vw] py-16 lg:py-24"><div className="max-w-[1500px] mx-auto grid md:grid-cols-[1fr_auto] gap-8 items-center"><div><SectionLabel>PERSONALISE THE DETAILS</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,7vw,6.5rem)] leading-[.88] mt-5 max-w-4xl">Make it yours.<br />Down to the details.</h2><p className="font-dm-sans text-sm sm:text-base leading-relaxed mt-5 max-w-2xl text-[#171715]/75">Logo printing, custom names, customer supplied artwork, and design assistance can all be discussed. Available customisation depends on the product and your requirements.</p></div><a href="#quote" className="inline-flex min-h-14 items-center justify-between gap-8 bg-[#171715] text-[#FBF7EF] px-5 font-dm-sans font-semibold text-sm border-2 border-[#171715] shadow-[4px_4px_0_#FBF7EF] focus-visible:outline-2 focus-visible:outline-offset-4">Plan your order <ArrowRight size={18}/></a></div></section>

      <section id="quote" className="scroll-mt-16 px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28 bg-[#FBF7EF]"><div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-20"><div className="lg:sticky lg:top-24 lg:self-start"><SectionLabel>START A CONVERSATION</SectionLabel><h2 className="font-anton uppercase text-[clamp(3.4rem,7vw,7rem)] leading-[.86] mt-6">Let’s plan<br />your order.</h2><p className="font-dm-sans text-base text-[#4A4843] leading-relaxed mt-6 max-w-md">Tell us a little about what you have in mind. We’ll use the details to understand your requirements and discuss the next steps.</p><div className="mt-8 border-t border-[#DED8CC] pt-5 space-y-4"><div className="flex gap-3"><Check size={17} className="text-[#657f00] shrink-0"/><p className="font-dm-sans text-sm text-[#4A4843]">No fixed minimum published; quantities are discussed per enquiry.</p></div><div className="flex gap-3"><Check size={17} className="text-[#657f00] shrink-0"/><p className="font-dm-sans text-sm text-[#4A4843]">Timing depends on the products, quantity, and order requirements.</p></div></div><a href="#faq" className="inline-flex items-center gap-2 font-dm-sans text-sm font-semibold underline underline-offset-4 mt-7">Read common questions <ArrowDown size={15}/></a></div><div className="border border-[#DED8CC] bg-[#F5F0E6] p-4 sm:p-7 lg:p-9"><SmartEnquiryForm initialEnquiryType="Corporate & Bulk Orders" includeCorporateFields /></div></div></section>

      <section id="faq" className="scroll-mt-16 px-5 sm:px-8 lg:px-[6vw] py-20 lg:py-28"><div className="max-w-[1500px] mx-auto grid lg:grid-cols-[.75fr_1.25fr] gap-10 lg:gap-20"><div><SectionLabel>GOOD TO KNOW</SectionLabel><h2 className="font-anton uppercase text-[clamp(3rem,6vw,6rem)] leading-[.88] mt-6">Questions,<br /><span className="text-[#777267]">answered.</span></h2></div><div className="border-t border-[#171715]/25">{faq.map(([q,a],i)=><div key={q} className="border-b border-[#171715]/25"><button type="button" aria-expanded={faqOpen===i} onClick={()=>setFaqOpen(faqOpen===i?null:i)} className="w-full min-h-16 sm:min-h-[74px] flex justify-between items-center gap-5 text-left font-dm-sans font-semibold text-sm sm:text-base focus-visible:outline-2 focus-visible:outline-offset-[-2px]"><span>{q}</span><span className={`font-anton text-xl transition-transform ${faqOpen===i?"rotate-45":""}`} aria-hidden="true">＋</span></button>{faqOpen===i&&<p className="font-dm-sans text-sm text-[#4A4843] leading-relaxed max-w-2xl pb-5 pr-10">{a}</p>}</div>)}</div></div></section>

      <section className="bg-[#171715] text-[#FBF7EF] px-5 sm:px-8 lg:px-[6vw] py-16 lg:py-24"><div className="max-w-[1500px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-8"><div><SectionLabel light>READY WHEN YOU ARE</SectionLabel><h2 className="font-anton uppercase text-[clamp(3.2rem,8vw,8rem)] leading-[.84] mt-6">Let’s put your<br /><span className="text-[#C9FF00]">brand out there.</span></h2></div><div className="flex flex-col sm:flex-row gap-3"><a href="#quote" className="inline-flex min-h-14 items-center justify-between gap-8 bg-[#C9FF00] text-[#171715] px-5 font-dm-sans font-semibold text-sm border-2 border-[#C9FF00] focus-visible:outline-2 focus-visible:outline-offset-4">Discuss Your Bulk Order <ArrowRight size={18}/></a><Link href="/products" className="inline-flex min-h-14 items-center justify-between gap-8 border border-[#FBF7EF]/35 px-5 font-dm-sans font-semibold text-sm hover:bg-[#FBF7EF] hover:text-[#171715] transition-colors">Browse Products <ArrowUpRight size={17}/></Link></div></div></section>
      <style jsx global>{`@keyframes cw-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}.cw-reveal{opacity:1}.cw-reveal.is-visible{animation:cw-rise .58s cubic-bezier(.2,.7,.2,1) both;animation-delay:var(--cw-delay,0ms)}@media(prefers-reduced-motion:reduce){.cw-reveal.is-visible{animation:none!important}*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}`}</style>
    </main>
  );
}
