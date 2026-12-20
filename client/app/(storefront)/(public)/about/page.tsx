import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Reveal, aboutMotionStyles } from "./AboutMotion";
import { AboutHeroVisual } from "./AboutHeroVisual";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About CustomWorks | Make Your Ideas Real",
  description: "CustomWorks helps people, creators and businesses turn ideas into custom-printed products, from apparel and drinkware to stationery and bulk orders.",
};

const categories = [
  { label: "Apparel", detail: "Wear your idea.", image: "/products/custom-tshirts/tshirt.webp", alt: "Custom printed T-shirt", href: "/products?category=Apparel%20%26%20Uniforms", color: "#DDE5FF" },
  { label: "Drinkware", detail: "A daily little original.", image: "/products/custom-mugs/custom_mugs_1.webp", alt: "Custom ceramic mug", href: "/products?q=mugs", color: "#FFDCCF" },
  { label: "Stationery", detail: "Put it on paper.", image: "/products/diaries-a5/diaries_a5_1.webp", alt: "Custom A5 diary", href: "/products?category=Office%20%26%20Stationery", color: "#DFEDC9" },
  { label: "Accessories", detail: "The finishing touch.", image: "/products/custom-badges/custom_badges_1.webp", alt: "Custom printed badges", href: "/products?category=Corporate%20Identity", color: "#EBDCF4" },
  { label: "Corporate & Bulk", detail: "Made for your whole team.", image: "/images/corporate_box.webp", alt: "Custom corporate gift box", href: "/corporate", color: "#D8E8F5" },
];

const makingSteps = [
  { number: "01", title: "Pick a canvas", image: "/products/custom-stickers/custom_stickers_1.webp", alt: "Custom printed stickers", color: "#DDE5FF" },
  { number: "02", title: "Make it yours", image: "/products/visiting-cards/visiting-card-1.webp", alt: "Custom printed visiting cards", color: "#FFDCCF" },
  { number: "03", title: "Take it with you", image: "/products/keychain-lanyards/keychain_lanyards_1.webp", alt: "Custom printed lanyard and keychains", color: "#DFEDC9" },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] selection:bg-[color:var(--cw-lime)] selection:text-[color:var(--cw-ink)]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Hero */}
        <section aria-labelledby="about-heading" className="relative pb-14 pt-7 sm:pb-20 sm:pt-10 lg:pb-28 lg:pt-12">
          <div className="flex items-center justify-between border-b border-[color:var(--cw-line)] pb-3 font-dm-sans text-[9px] font-bold uppercase tracking-[.19em] text-[#68655E] sm:text-[10px]">
            <span>CustomWorks / About the studio</span><span className="hidden sm:inline">Custom print, personal by design</span>
          </div>
          <div className="relative pt-7 sm:pt-11 lg:pt-14 min-h-0 lg:min-h-[580px] xl:min-h-[640px]">
            {/* Left Column: Headline and narrative */}
            <div className="lg:max-w-[54%] xl:max-w-[52%]">
              <p className="mb-3 font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#68655E] sm:mb-5 sm:text-xs">For people with something in mind</p>
              <h1 id="about-heading" className="font-anton text-[clamp(3.25rem,11.5vw,9.5rem)] uppercase leading-[.86] tracking-[-.035em]">
                <span className={`${aboutMotionStyles.heroLine} block`}>We make</span>
                <span className={`${aboutMotionStyles.heroLine} ${aboutMotionStyles.heroLineTwo} relative z-10 mt-1 inline-block rounded-[.12em] bg-[color:var(--cw-lime)] px-[.12em] pb-[.08em] pt-[.02em]`}>your ideas</span>
                <span className={`${aboutMotionStyles.heroLine} ${aboutMotionStyles.heroLineThree} mt-1 block`}>real.</span>
              </h1>
              <div className="mt-6 flex flex-col gap-5 sm:mt-8 sm:flex-row sm:items-end sm:justify-between lg:mt-10">
                <p className="max-w-[34rem] font-dm-sans text-base leading-[1.55] text-[#4A4843] sm:text-lg lg:text-xl">From the thought in your head to something you can hold, wear, share, or give.</p>
              </div>

              {/* Mobile Hero Visual */}
              <div className="block lg:hidden mt-8 mb-6">
                <AboutHeroVisual />
              </div>

              <div className="mt-8 flex items-center gap-3 text-[9px] font-bold uppercase tracking-[.16em] text-[#77736B] sm:mt-12">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[color:var(--cw-paper)] shadow-[4px_5px_12px_rgba(40,35,25,.10),-3px_-3px_9px_rgba(255,255,255,.85)]"><ArrowDown size={14}/></span>
                <span>Scroll for the story</span>
              </div>
            </div>

            {/* Desktop Hero Visual: Fills the entire right-hand void */}
            <div className="hidden lg:flex absolute top-4 right-0 bottom-2 w-[44%] xl:w-[46%] items-center justify-center">
              <AboutHeroVisual />
            </div>
          </div>
        </section>

        {/* Story */}
        <section aria-labelledby="story-heading" className="border-t border-[color:var(--cw-line)] py-14 sm:py-20 lg:py-28">
          <div className="grid items-center gap-8 md:grid-cols-[.92fr_1.08fr] md:gap-14 lg:gap-20">
            <Reveal className="order-2 md:order-1">
              <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">The thought / The thing</p>
              <h2 id="story-heading" className="mt-3 max-w-[13ch] font-anton text-[clamp(2.6rem,8vw,6.2rem)] uppercase leading-[.9] tracking-[-.025em]">Good ideas deserve to exist <span className="text-[#D84E36]">off-screen.</span></h2>
              <p className="mt-5 max-w-md font-dm-sans text-sm leading-6 text-[#4A4843] sm:mt-7 sm:text-base sm:leading-7">From a one-off gift to a run for your team, make something that feels like yours.</p>
              <Link href="/products" className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[color:var(--cw-paper)] px-5 font-dm-sans text-xs font-bold uppercase tracking-wide shadow-[5px_6px_14px_rgba(40,35,25,.09),-4px_-4px_12px_rgba(255,255,255,.9)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)] sm:mt-8">See what you can make <ArrowRight size={15} className="transition-transform group-hover:translate-x-1"/></Link>
            </Reveal>
            <Reveal delay={100} className="order-1 md:order-2">
              <div className="relative mx-auto max-w-[580px] rounded-[2rem] bg-[#E6E1D6] p-3 shadow-[12px_16px_34px_rgba(40,35,25,.11),-8px_-8px_24px_rgba(255,255,255,.85),inset_2px_2px_5px_rgba(255,255,255,.8)] sm:p-4">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {[
                    ["/images/corporate_apparel.webp", "Custom apparel", "#FFF0E9"],
                    ["/images/corporate_drinkware.webp", "Custom drinkware", "#E7EDFF"],
                    ["/images/corporate_stationery.webp", "Custom stationery", "#E5EFD8"],
                    ["/images/corporate_packaging.webp", "Custom packaging", "#F3E9F8"],
                  ].map(([src, alt, tint]) => <div key={src} className={`${aboutMotionStyles.imageReveal} relative aspect-square overflow-hidden rounded-[1.2rem] sm:rounded-[1.5rem]`} style={{ backgroundColor: tint }}><Image src={src} alt={alt} fill sizes="(max-width:768px) 42vw, 280px" className="object-contain p-2 sm:p-4"/></div>)}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Categories */}
        <section aria-labelledby="make-heading" className="-mx-5 rounded-t-[2rem] bg-[#EAE5DA] px-5 py-14 shadow-[inset_0_5px_16px_rgba(40,35,25,.035)] sm:-mx-8 sm:rounded-t-[3rem] sm:px-8 sm:py-20 lg:-mx-12 lg:px-12 lg:py-24">
          <Reveal className="mb-7 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">A few ways to make it yours</p><h2 id="make-heading" className="mt-2 max-w-[16ch] font-anton text-[clamp(2.4rem,7vw,5.3rem)] uppercase leading-[.9]">One idea. So many ways.</h2></div>
            <p className="max-w-xs font-dm-sans text-sm leading-6 text-[#625F58]">Explore custom products for yourself, your people, or your business.</p>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {categories.map((category, index) => <Reveal key={category.label} delay={index * 65} className={index === 4 ? "col-span-2 lg:col-span-1" : ""}>
              <Link href={category.href} className="group block h-full rounded-[1.4rem] bg-[color:var(--cw-paper)] p-2.5 shadow-[7px_9px_20px_rgba(40,35,25,.08),-5px_-5px_14px_rgba(255,255,255,.8)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)] active:scale-[.99] sm:rounded-[1.7rem] sm:p-3">
                <div className={`${aboutMotionStyles.imageReveal} relative aspect-[1.2/1] overflow-hidden rounded-[1.05rem] sm:rounded-[1.3rem]`} style={{ backgroundColor: category.color }}><Image src={category.image} alt={category.alt} fill sizes="(max-width:640px) 45vw, (max-width:1024px) 30vw, 18vw" className="object-contain p-3 transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.04] sm:p-4"/></div>
                <div className="flex items-start justify-between gap-2 px-1 pb-1 pt-3 sm:px-2 sm:pt-4"><div className="min-w-0"><h3 className="font-anton text-base uppercase leading-tight sm:text-xl">{category.label}</h3><p className="mt-1 text-[10px] leading-4 text-[#77736B] sm:text-xs">{category.detail}</p></div><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F1EDE4] text-[#4A4843] shadow-[inset_1px_1px_2px_rgba(255,255,255,.9),inset_-1px_-1px_3px_rgba(40,35,25,.08)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"><ArrowUpRight size={14}/></span></div>
              </Link>
            </Reveal>)}
          </div>
          <p className="mt-5 text-center font-caveat text-lg text-[#666159] sm:text-xl">Every piece starts somewhere. Yours can start here.</p>
        </section>

        {/* Visual making sequence */}
        <section aria-labelledby="making-heading" className="py-14 sm:py-20 lg:py-28">
          <Reveal className="mb-7 flex items-end justify-between gap-4 sm:mb-10">
            <div><p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#77736B]">Idea → object</p><h2 id="making-heading" className="mt-2 max-w-[12ch] font-anton text-[clamp(2.5rem,7vw,5.6rem)] uppercase leading-[.9]">Make it yours.</h2></div>
            <Link href="/products" className="mb-1 inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[color:var(--cw-lime)] px-4 font-dm-sans text-[10px] font-bold uppercase tracking-wide transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)] sm:px-5 sm:text-xs">Shop products <ArrowRight size={14}/></Link>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {makingSteps.map((step, index) => <Reveal key={step.number} delay={index * 85}>
              <article className="group grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4 rounded-[1.4rem] bg-[color:var(--cw-paper)] p-3 shadow-[7px_9px_20px_rgba(40,35,25,.08),-5px_-5px_14px_rgba(255,255,255,.8)] transition-transform duration-200 hover:-translate-y-1 sm:block sm:rounded-[1.7rem] sm:p-3">
                <div className={`${aboutMotionStyles.imageReveal} relative aspect-square overflow-hidden rounded-[1.05rem] sm:aspect-[1.15/1] sm:rounded-[1.3rem]`} style={{ backgroundColor: step.color }}>
                  <Image src={step.image} alt={step.alt} fill sizes="(max-width:640px) 96px, (max-width:1024px) 30vw, 28vw" className="object-contain p-2.5 transition-transform duration-300 motion-reduce:transition-none group-hover:scale-105 sm:p-5" />
                </div>
                <div className="flex min-w-0 items-center gap-3 py-2 sm:px-2 sm:pb-2 sm:pt-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[color:var(--cw-lime)] font-anton text-xs">{step.number}</span>
                  <h3 className="font-anton text-lg uppercase leading-tight sm:text-xl">{step.title}</h3>
                </div>
              </article>
            </Reveal>)}
          </div>
        </section>

        {/* Closing CTA */}
        <section aria-labelledby="closing-heading" className="py-14 sm:py-20 lg:py-28">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-[#DDE9C8] px-5 py-10 shadow-[10px_14px_30px_rgba(40,35,25,.10),-7px_-7px_20px_rgba(255,255,255,.8)] sm:rounded-[3rem] sm:px-10 sm:py-14 lg:px-16 lg:py-16">
            <Sparkles className={`${aboutMotionStyles.ctaSparkle} absolute right-5 top-5 text-[#D84E36] sm:right-10 sm:top-8`} size={24} aria-hidden="true"/>
            <p className="font-dm-sans text-[10px] font-bold uppercase tracking-[.18em] text-[#5D7040]">Your turn</p>
            <h2 id="closing-heading" className="mt-3 max-w-[13ch] font-anton text-[clamp(2.7rem,9vw,7rem)] uppercase leading-[.87]">Got an idea? <span className="text-[#687D42]">Let’s make it.</span></h2>
            <div className="mt-5 flex flex-col gap-5 sm:mt-7 sm:flex-row sm:items-end sm:justify-between"><p className="max-w-sm font-dm-sans text-sm leading-6 text-[#4A5840] sm:text-base">Start with a product, or tell us what you have in mind.</p>
              <div className="flex flex-col gap-3 xs:flex-row">
                <Link href="/products" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[color:var(--cw-ink)] px-5 font-dm-sans text-xs font-bold uppercase tracking-wide text-[color:var(--cw-paper)] shadow-[5px_7px_15px_rgba(23,23,21,.2),inset_1px_1px_2px_rgba(255,255,255,.18)] transition-transform hover:-translate-y-0.5 hover:bg-[#30302c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)]">Explore products <ArrowRight size={15}/></Link>
                <Link href="/contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[color:var(--cw-paper)] px-5 font-dm-sans text-xs font-bold uppercase tracking-wide text-[color:var(--cw-ink)] shadow-[5px_7px_15px_rgba(40,35,25,.1),-4px_-4px_12px_rgba(255,255,255,.8)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--cw-ink)]">Start a custom enquiry <ArrowUpRight size={15}/></Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </main>
  );
}
