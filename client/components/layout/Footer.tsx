"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Mail, Check, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSiteContent } from "@/lib/site-content";

interface WordmarkLetter {
  char: string;
  name: string;
  category: string;
  image: string;
  href: string;
}

// 11-letter wordmark with authentic CustomWorks products (using optimized WebP thumbnails)
const WORDMARK_LETTERS: WordmarkLetter[] = [
  {
    char: "C",
    name: "Business Cards",
    category: "Corporate Identity",
    image: "/images/footer/thumb-2-hero_stationery_mockup.webp",
    href: "/products?category=Business+Cards",
  },
  {
    char: "U",
    name: "Team Uniforms",
    category: "Apparel & Uniforms",
    image: "/images/footer/thumb-1-hero_apparel_mockup.webp",
    href: "/products?category=Apparel+%26+Uniforms",
  },
  {
    char: "S",
    name: "Die-Cut Stickers",
    category: "Stickers & Tags",
    image: "/images/footer/thumb-15-sticker.webp",
    href: "/products?category=Stickers+%26+Tags",
  },
  {
    char: "T",
    name: "Screenprinted Tote",
    category: "Bags & Totes",
    image: "/images/footer/thumb-14-tote.webp",
    href: "/products",
  },
  {
    char: "O",
    name: "Ceramic Mugs",
    category: "Drinkware",
    image: "/images/footer/thumb-3-corporate_drinkware.webp",
    href: "/products?category=Corporate+Gifting",
  },
  {
    char: "M",
    name: "Insulated Bottles",
    category: "Drinkware",
    image: "/images/footer/thumb-13-bottle_cutout.webp",
    href: "/products?category=Corporate+Gifting",
  },
  {
    char: "W",
    name: "Kraft Notebooks",
    category: "Office & Stationery",
    image: "/images/footer/thumb-12-notebook.webp",
    href: "/products?category=Office+%26+Stationery",
  },
  {
    char: "O",
    name: "Printed T-Shirt",
    category: "Apparel & Uniforms",
    image: "/images/footer/thumb-10-tshirt.webp",
    href: "/products?category=Apparel+%26+Uniforms",
  },
  {
    char: "R",
    name: "Embroidered Caps",
    category: "Headwear & Accessories",
    image: "/images/footer/thumb-11-cap.webp",
    href: "/products",
  },
  {
    char: "K",
    name: "Corporate Boxes",
    category: "Packaging & Gifting",
    image: "/images/footer/thumb-5-corporate_box.webp",
    href: "/corporate",
  },
  {
    char: "S",
    name: "Speciality Print",
    category: "Embossed & Foil",
    image: "/images/footer/thumb-8-premium_packaging.webp",
    href: "/products?category=Office+%26+Speciality+Printing",
  },
];

const InstagramLogo = ({ className = "w-4 h-4" }: { className?: string }) => (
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

const WhatsAppLogo = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.709 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
  </svg>
);

const SocialPlatformIcon = ({ platform, className = "w-4 h-4" }: { platform?: string; className?: string }) => {
  const p = (platform || "").toLowerCase();
  if (p.includes("insta")) {
    return <InstagramLogo className={className} />;
  }
  if (p.includes("whats") || p.includes("wa")) {
    return <WhatsAppLogo className={className} />;
  }
  if (p.includes("x") || p.includes("twitter")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (p.includes("linkedin")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    );
  }
  if (p.includes("youtube")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }
  if (p.includes("facebook")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }
  if (p.includes("github")) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
};

// High-speed, lightweight WebP photo pool for instantaneous pop-up rendering
const PRODUCT_IMAGE_POOL: string[] = [
  "/images/footer/thumb-1-hero_apparel_mockup.webp",
  "/images/footer/thumb-2-hero_stationery_mockup.webp",
  "/images/footer/thumb-3-corporate_drinkware.webp",
  "/images/footer/thumb-4-corporate_packaging.webp",
  "/images/footer/thumb-5-corporate_box.webp",
  "/images/footer/thumb-6-corporate_stationery.webp",
  "/images/footer/thumb-7-corporate_team.webp",
  "/images/footer/thumb-8-premium_packaging.webp",
  "/images/footer/thumb-9-design_workspace.webp",
  "/images/footer/thumb-10-tshirt.webp",
  "/images/footer/thumb-11-cap.webp",
  "/images/footer/thumb-12-notebook.webp",
  "/images/footer/thumb-13-bottle_cutout.webp",
  "/images/footer/thumb-14-tote.webp",
  "/images/footer/thumb-15-sticker.webp",
  "/images/footer/thumb-16-corporate_apparel.webp",
];

/**
 * Calculates horizontal offset (px) for desktop letters when one is hovered.
 * Neighboring letters shift outward on both sides to make space for the emerging image.
 */
function getDesktopLetterShift(idx: number, activeIdx: number | null): number {
  if (activeIdx === null || idx === activeIdx) return 0;
  const diff = idx - activeIdx;
  const dir = Math.sign(diff); // -1 for left, +1 for right
  const dist = Math.abs(diff);

  // Immediate neighbor shifts 30px, next 24px, next 18px, then 12px, 8px
  if (dist === 1) return dir * 30;
  if (dist === 2) return dir * 24;
  if (dist === 3) return dir * 18;
  if (dist === 4) return dir * 12;
  return dir * 8;
}

/**
 * Calculates horizontal offset (px) for mobile letters within the active row.
 */
function getMobileLetterShift(
  idx: number,
  activeIdx: number | null,
  rowStart: number,
  rowEnd: number
): number {
  if (activeIdx === null || idx === activeIdx) return 0;
  if (activeIdx < rowStart || activeIdx > rowEnd) return 0;
  if (idx < rowStart || idx > rowEnd) return 0;

  const diff = idx - activeIdx;
  const dir = Math.sign(diff);
  const dist = Math.abs(diff);

  if (dist === 1) return dir * 16;
  if (dist === 2) return dir * 11;
  return dir * 6;
}

export default function Footer() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion() ?? false;
  const { content } = useSiteContent();

  // Active hovered letter index (null when not hovering)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Dynamic cycling image index for each letter
  const [letterImageIndexes, setLetterImageIndexes] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    for (let i = 0; i < 11; i++) {
      initial[i] = i % PRODUCT_IMAGE_POOL.length;
    }
    return initial;
  });

  // Mobile touched letter state (null by default)
  const [mobileActiveIndex, setMobileActiveIndex] = useState<number | null>(null);

  // Newsletter subscription states
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "success" | "error">("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim();
    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      setNewsletterStatus("error");
      setNewsletterMessage("Please enter a valid email address.");
      return;
    }

    setNewsletterLoading(true);
    setNewsletterStatus("idle");
    setNewsletterMessage("");

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
      const res = await fetch(`${apiBase}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          source: "footer",
          _website: honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to subscribe. Please try again.");
      }

      setNewsletterStatus("success");
      setNewsletterMessage(data.message || "You're in! Check your inbox for your welcome perk.");
      setNewsletterEmail("");
    } catch (err: any) {
      setNewsletterStatus("error");
      setNewsletterMessage(err.message || "Failed to join. Please try again.");
    } finally {
      setNewsletterLoading(false);
    }
  };

  // Active cycling target (desktop hover or mobile tap)
  const activeCycleIndex = hoveredIndex ?? mobileActiveIndex;

  // If user stays hovered on a letter for some time, cycle to another fresh image
  useEffect(() => {
    if (activeCycleIndex === null) return;
    const interval = setInterval(() => {
      setLetterImageIndexes((prev) => ({
        ...prev,
        [activeCycleIndex]: ((prev[activeCycleIndex] ?? activeCycleIndex) + 1) % PRODUCT_IMAGE_POOL.length,
      }));
    }, 2200);
    return () => clearInterval(interval);
  }, [activeCycleIndex]);

  // Defer preloading footer product images until browser idle so it does not compete with LCP or initial hydration
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preload = () => {
      PRODUCT_IMAGE_POOL.forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
    };

    if ("requestIdleCallback" in window) {
      const idleWindow = window as Window & {
        requestIdleCallback: (callback: () => void, options?: { timeout: number }) => number;
        cancelIdleCallback?: (handle: number) => void;
      };
      const handle = idleWindow.requestIdleCallback(preload, { timeout: 3500 });
      return () => idleWindow.cancelIdleCallback?.(handle);
    } else {
      const timer = setTimeout(preload, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  // Suppress footer on admin portal or isolated authentication views
  if (pathname?.startsWith("/admin") || pathname === "/login" || pathname === "/register") {
    return null;
  }

  const handleLetterHover = (idx: number) => {
    setHoveredIndex(idx);
    // Cycle to a new different image each time the letter is hovered
    setLetterImageIndexes((prev) => ({
      ...prev,
      [idx]: ((prev[idx] ?? idx) + 1) % PRODUCT_IMAGE_POOL.length,
    }));
  };

  const handleLetterLeave = () => {
    setHoveredIndex(null);
  };

  const handleMobileLetterTap = (idx: number) => {
    setMobileActiveIndex((prev) => {
      if (prev === idx) return null;
      setLetterImageIndexes((imgPrev) => ({
        ...imgPrev,
        [idx]: ((imgPrev[idx] ?? idx) + 1) % PRODUCT_IMAGE_POOL.length,
      }));
      return idx;
    });
  };

  return (
    <footer
      role="contentinfo"
      aria-label="Site Footer"
      className="w-full bg-[color:var(--cw-paper3)] text-[color:var(--cw-ink)] border-t border-[color:var(--cw-line)] pt-6 sm:pt-10 lg:pt-12 px-4 sm:px-8 lg:px-12 xl:px-16 overflow-hidden select-none"
    >
      <div className="w-full max-w-370 mx-auto flex flex-col">
        {/* ─────────────────────────────────────────────────────────────
            1. TOP NAVIGATION ROW & MAKE IT YOURS CTA (User Reference)
        ────────────────────────────────────────────────────────────── */}
        <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-[color:var(--cw-line)]">
          {/* Quick Navigation Links */}
          <nav
            aria-label="Footer quick navigation"
            className="flex flex-wrap items-center gap-x-4 sm:gap-x-8 gap-y-2 font-dm-sans font-bold text-sm sm:text-[15px] text-[color:var(--cw-ink)]"
          >
            <Link
              href="/products"
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Shop
            </Link>
            <Link
              href="/corporate"
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Corporate & Bulk
            </Link>
            <Link
              href="/#testimonials"
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Testimonials
            </Link>
            <Link
              href="/contact#faq"
              onClick={(e) => {
                if (pathname === "/contact") {
                  e.preventDefault();
                  const el = document.getElementById("faq");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                    window.history.replaceState(null, "", "/contact#faq");
                  } else {
                    window.location.hash = "#faq";
                  }
                }
              }}
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              FAQ
            </Link>
            <Link
              href="/contact"
              onClick={(e) => {
                if (pathname === "/contact") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  window.history.replaceState(null, "", "/contact");
                }
              }}
              className="hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Contact
            </Link>
          </nav>

          {/* Handwritten nudge next to button */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5 font-caveat font-bold text-base text-[color:var(--cw-ink)]/75 -rotate-3 select-none pointer-events-none">
              <span>let&apos;s print</span>
              <svg viewBox="0 0 30 18" fill="none" className="w-5 h-3 text-[color:var(--cw-ink)]/70" aria-hidden="true">
                <path d="M 4 9 C 12 7, 18 9, 26 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path d="M 20 4 L 26 9 L 20 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            {/* High-Contrast Lime CTA Pill Button: Make It Yours ↗ */}
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 bg-[color:var(--cw-lime)] hover:bg-[#d4ff1a] text-[color:var(--cw-ink)] font-dm-sans font-bold text-sm sm:text-[15px] px-6 sm:px-7 py-2.5 sm:py-3 rounded-full transition-all duration-150 hover:scale-[1.03] active:scale-95 shadow-[0_2px_10px_color-mix(in_srgb,var(--cw-lime)_35%,transparent)]"
            >
              <span>Make It Yours</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            2. SUPPORTING SHOULDER: HANDWRITTEN QUOTES & SKETCH ARROWS
        ────────────────────────────────────────────────────────────── */}
        <div className="w-full flex items-center justify-between pt-5 pb-1 sm:pb-2">
          {/* Quote 1 (Left, above 'C'): Marketing Slogan - Your Idea. Our Print. */}
          <div className="flex items-center gap-2 select-none pointer-events-none pl-1 sm:pl-2">
            <svg
              viewBox="0 0 50 56"
              fill="none"
              className="w-8 h-9 sm:w-9 sm:h-10 text-[color:var(--cw-ink)]/75 -rotate-6 overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 38 6 C 24 6, 8 18, 14 46"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 6 36 L 14 46 L 24 40"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="font-caveat font-extrabold text-lg sm:text-xl text-[color:var(--cw-ink)]/85 uppercase leading-[0.88] tracking-tight -rotate-3 select-none">
              Your<br />Idea.<br />Our<br />Print.
            </div>
          </div>

          {/* Quote 2 (Center, above 'M / W'): Marketing Quote for CustomWorks */}
          <div className="hidden lg:flex items-center gap-2 select-none pointer-events-none text-[color:var(--cw-ink)]/85 font-caveat text-lg sm:text-xl -rotate-1">
            <span className="font-extrabold tracking-tight">turn your ideas into merch ✦</span>
            <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5 text-[color:var(--cw-ink)]/70 overflow-visible" aria-hidden="true">
              <path d="M 8 8 C 16 6, 22 16, 20 26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M 14 20 L 20 26 L 26 20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Quote 3 (Right, above 'K / S'): NO MINIMUMS EVER */}
          <div className="hidden sm:flex items-center gap-2 select-none pointer-events-none pr-1 sm:pr-2">
            <div className="font-caveat font-extrabold text-lg sm:text-xl text-[color:var(--cw-ink)]/85 uppercase leading-[0.88] tracking-tight rotate-2 text-right select-none">
              No<br />Minimums<br />Ever.
            </div>
            <svg
              viewBox="0 0 50 56"
              fill="none"
              className="w-8 h-9 sm:w-9 sm:h-10 text-[color:var(--cw-ink)]/75 rotate-6 overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M 12 6 C 26 6, 42 18, 36 46"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 44 36 L 36 46 L 26 40"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            CENTRAL FEATURE: OVERSIZED WORDMARK WITH LETTER-SHAPED MASK
        ────────────────────────────────────────────────────────────── */}

        {/* Desktop & Tablet Single-Line Wordmark (≥ 768px) */}
        <div
          onMouseLeave={handleLetterLeave}
          className="hidden md:flex relative z-20 w-full items-center justify-between font-anton uppercase text-[15.8vw] 2xl:text-[230px] leading-none tracking-[-0.035em] py-4 sm:py-6 lg:py-8 select-none"
        >
          {WORDMARK_LETTERS.map((letter, idx) => {
            const isHovered = hoveredIndex === idx;
            const shiftX = shouldReduceMotion ? 0 : getDesktopLetterShift(idx, hoveredIndex);
            const activeImage =
              PRODUCT_IMAGE_POOL[
                (letterImageIndexes[idx] ?? idx) % PRODUCT_IMAGE_POOL.length
              ];

            return (
              <motion.div
                key={`${letter.char}-${idx}`}
                animate={{ x: shiftX }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 24,
                  mass: 0.8,
                }}
                className="relative inline-flex items-center justify-center"
              >
                <Link
                  href={letter.href}
                  onMouseEnter={() => handleLetterHover(idx)}
                  onMouseLeave={handleLetterLeave}
                  onFocus={() => handleLetterHover(idx)}
                  onBlur={handleLetterLeave}
                  className="relative inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--cw-ink)] rounded-none cursor-pointer"
                  aria-label={`${letter.char} — ${letter.name}`}
                >
                  {/* Base Solid Typography (near-black #171715) */}
                  <span
                    className={cn(
                      "select-none transition-opacity duration-200 ease-out",
                      isHovered ? "opacity-25" : "opacity-100 text-[color:var(--cw-ink)]"
                    )}
                  >
                    {letter.char}
                  </span>

                  {/* Pop-up Image from Center: Slower emerging speed, refined size, no curves (rounded-none), no border */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        key={`popup-${idx}-${activeImage}`}
                        initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.15, opacity: 0 }}
                        animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.2, opacity: 0 }}
                        transition={{
                          duration: 0.45,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none w-28.75 sm:w-36.25 lg:w-46.25 2xl:w-56.25 h-38.75 sm:h-48.75 lg:h-62.5 2xl:h-75 shadow-[0_22px_50px_rgba(0,0,0,0.42)] rounded-none border-0 overflow-hidden bg-[color:var(--cw-ink)]"
                      >
                        <Image
                          src={activeImage}
                          alt={letter.name}
                          loading="eager"
                          fill
                          sizes="(max-width: 767px) 115px, 225px"
                          className="w-full h-full object-cover select-none pointer-events-none block"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile 2-Line Stacked Wordmark (< 768px: CUSTOM / WORKS) */}
        <div className="flex flex-col items-center justify-center gap-1 font-anton uppercase text-[clamp(2.8rem,18vw,6.5rem)] leading-none tracking-[-0.045em] py-4 sm:py-6 md:hidden overflow-hidden w-full">
          {/* Mobile Line 1: CUSTOM */}
          <div className="w-full flex items-center justify-between">
            {WORDMARK_LETTERS.slice(0, 6).map((letter, i) => {
              const idx = i;
              const isActive = mobileActiveIndex === idx;
              const shiftX = shouldReduceMotion ? 0 : getMobileLetterShift(idx, mobileActiveIndex, 0, 5);
              const activeImage =
                PRODUCT_IMAGE_POOL[
                  (letterImageIndexes[idx] ?? idx) % PRODUCT_IMAGE_POOL.length
                ];

              return (
                <motion.div
                  key={`m-${letter.char}-${idx}`}
                  animate={{ x: shiftX }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 24,
                    mass: 0.8,
                  }}
                  className="relative inline-flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => handleMobileLetterTap(idx)}
                    className="relative inline-flex items-center justify-center select-none active:scale-95 transition-transform"
                    aria-label={`${letter.char} — ${letter.name}`}
                  >
                    <span
                      className={cn(
                        "select-none transition-opacity duration-200",
                        isActive ? "opacity-25" : "opacity-100 text-[color:var(--cw-ink)]"
                      )}
                    >
                      {letter.char}
                    </span>
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          key={`m-popup-${idx}-${activeImage}`}
                          initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.15, opacity: 0 }}
                          animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.2, opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none w-21.25 sm:w-27.5 h-28.75 sm:h-37.5 shadow-[0_18px_40px_rgba(0,0,0,0.38)] rounded-none border-0 overflow-hidden bg-[color:var(--cw-ink)]"
                        >
                          <Image
                            src={activeImage}
                            alt={letter.name}
                            loading="eager"
                            fill
                            sizes="(max-width: 767px) 110px, 150px"
                            className="w-full h-full object-cover select-none pointer-events-none block"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile Line 2: WORKS */}
          <div className="w-full flex items-center justify-between">
            {WORDMARK_LETTERS.slice(6).map((letter, i) => {
              const idx = i + 6;
              const isActive = mobileActiveIndex === idx;
              const shiftX = shouldReduceMotion ? 0 : getMobileLetterShift(idx, mobileActiveIndex, 6, 10);
              const activeImage =
                PRODUCT_IMAGE_POOL[
                  (letterImageIndexes[idx] ?? idx) % PRODUCT_IMAGE_POOL.length
                ];

              return (
                <motion.div
                  key={`m-${letter.char}-${idx}`}
                  animate={{ x: shiftX }}
                  transition={{
                    type: "spring",
                    stiffness: 200,
                    damping: 24,
                    mass: 0.8,
                  }}
                  className="relative inline-flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => handleMobileLetterTap(idx)}
                    className="relative inline-flex items-center justify-center select-none active:scale-95 transition-transform"
                    aria-label={`${letter.char} — ${letter.name}`}
                  >
                    <span
                      className={cn(
                        "select-none transition-opacity duration-200",
                        isActive ? "opacity-25" : "opacity-100 text-[color:var(--cw-ink)]"
                      )}
                    >
                      {letter.char}
                    </span>
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          key={`m-popup-${idx}-${activeImage}`}
                          initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.15, opacity: 0 }}
                          animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.2, opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none w-21.25 sm:w-27.5 h-28.75 sm:h-37.5 shadow-[0_18px_40px_rgba(0,0,0,0.38)] rounded-none border-0 overflow-hidden bg-[color:var(--cw-ink)]"
                        >
                          <Image
                            src={activeImage}
                            alt={letter.name}
                            loading="eager"
                            fill
                            sizes="(max-width: 767px) 110px, 150px"
                            className="w-full h-full object-cover select-none pointer-events-none block"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            NEWSLETTER SUBSCRIPTION STRIP
        ────────────────────────────────────────────────────────────── */}
        <section
          aria-label="Newsletter Subscription"
          onMouseEnter={handleLetterLeave}
          className="relative z-20 w-full my-6 sm:my-8 rounded-2xl sm:rounded-3xl border border-[color:var(--cw-line)] bg-[#EFE9DC]/70 backdrop-blur-sm p-5 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(23,23,21,0.03)]"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
            {/* Left: Copy & Value Proposition */}
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 font-dm-sans text-[11px] font-extrabold uppercase tracking-[0.2em] text-[color:var(--cw-violet)] mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[color:var(--cw-violet)]" />
                <span>{content?.footer?.newsletterBadge || "The CustomWorks Print Club"}</span>
              </div>
              <h3 className="font-anton uppercase text-2xl sm:text-3xl lg:text-[34px] leading-tight text-[color:var(--cw-ink)] tracking-tight">
                {content?.footer?.newsletterHeadline || "Get 10% Off Your First Run + Monthly Print Drops"}
              </h3>
              <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] mt-2 leading-relaxed">
                {content?.footer?.newsletterSubtitle || "Join founders, creative directors, and merch makers receiving fresh paper guides, custom finishing spotlights, and exclusive studio discounts."}
              </p>
            </div>

            {/* Right: Subscription Form & Feedback */}
            <div className="w-full lg:max-w-md shrink-0">
              {newsletterStatus === "success" ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-[#EDF7F1] border border-[#C3E8D1] text-[#1C1E23] flex items-start gap-3 animate-in fade-in duration-300">
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <div>
                    <p className="font-dm-sans font-bold text-sm text-[#14532D]">
                      {newsletterMessage}
                    </p>
                    <p className="font-dm-sans text-xs text-[#166534] mt-1">
                      Use code <span className="font-mono font-extrabold px-1.5 py-0.5 bg-white rounded border border-[#C3E8D1] text-black">CWFIRST10</span> at checkout for 10% off your next custom print run.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-2.5">
                  {/* Anti-spam Honeypot (hidden from human visitors) */}
                  <input
                    type="text"
                    name="_website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="sr-only"
                    aria-hidden="true"
                  />

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2 sm:bg-white sm:rounded-full sm:p-1.5 sm:border sm:border-[color:var(--cw-line)] sm:shadow-inner sm:focus-within:border-[color:var(--cw-ink)] transition-colors">
                    <div className="relative flex flex-1 items-center bg-white rounded-2xl sm:rounded-none sm:bg-transparent border border-[color:var(--cw-line)] sm:border-0 shadow-xs sm:shadow-none p-1.5 sm:p-0 focus-within:border-[color:var(--cw-ink)] transition-colors">
                      <div className="flex items-center pl-3.5 text-[#767C8C] pointer-events-none">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email for print drops..."
                        value={newsletterEmail}
                        onChange={(e) => {
                          setNewsletterEmail(e.target.value);
                          if (newsletterStatus === "error") setNewsletterStatus("idle");
                        }}
                        disabled={newsletterLoading}
                        className="w-full bg-transparent px-3 py-2.5 sm:py-2 text-xs sm:text-sm font-dm-sans text-[color:var(--cw-ink)] placeholder:text-[#8C8A84] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={newsletterLoading}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[color:var(--cw-lime)] hover:bg-[#d4ff1a] active:scale-95 text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs sm:text-sm px-6 py-3 sm:py-2.5 rounded-2xl sm:rounded-full transition-all duration-150 cursor-pointer disabled:opacity-60 shrink-0 shadow-sm"
                    >
                      {newsletterLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Joining...</span>
                        </>
                      ) : (
                        <>
                          <span>Subscribe</span>
                          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                        </>
                      )}
                    </button>
                  </div>

                  {newsletterStatus === "error" && (
                    <p className="text-xs font-dm-sans text-rose-600 font-medium pl-2">
                      {newsletterMessage}
                    </p>
                  )}

                  <div className="flex items-center justify-between px-2 text-[11px] font-dm-sans text-[#767C8C]">
                    <span>✦ Monthly drops only</span>
                    <span>1-click unsubscribe anytime</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            3. TWO COMPACT BOTTOM ROWS
        ────────────────────────────────────────────────────────────── */}

        {/* Row 1: Social Links (Instagram & WhatsApp) & Brand Statement */}
        <div
          onMouseEnter={handleLetterLeave}
          className="relative z-20 w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 pt-4 sm:pt-8 pb-4 sm:pb-5"
        >
          {/* Left: Authentic Social Channels */}
          <div
            onMouseEnter={handleLetterLeave}
            className="flex flex-wrap items-center gap-6 sm:gap-8 font-dm-sans font-bold text-xs uppercase tracking-[0.18em] text-[color:var(--cw-ink)]"
          >
            {content.links?.socials && content.links.socials.length > 0 ? (
              content.links.socials
                .filter((s) => s.active !== false && s.url)
                .map((s, idx) => (
                  <a
                    key={s.id || idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={handleLetterLeave}
                    onFocus={handleLetterLeave}
                    className="inline-flex items-center gap-2 hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
                  >
                    <SocialPlatformIcon platform={s.platform} className="w-4 h-4 text-[color:var(--cw-ink)]" />
                    <span>{s.platform || s.handle || "Social"}</span>
                  </a>
                ))
            ) : (
              <>
                <a
                  href={content.links?.instagram || "https://www.instagram.com/customworks.in?utm_source=ig_web_button_share_sheet&xtok=ZDNlZDc0MzIxNw=="}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={handleLetterLeave}
                  onFocus={handleLetterLeave}
                  className="inline-flex items-center gap-2 hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
                >
                  <InstagramLogo className="w-4 h-4 text-[color:var(--cw-ink)]" />
                  <span>Instagram</span>
                </a>
                <a
                  href={content.links?.whatsapp || `https://wa.me/${content.contact?.whatsapp || "919632022529"}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={handleLetterLeave}
                  onFocus={handleLetterLeave}
                  className="inline-flex items-center gap-2 hover:text-[#4A4843] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
                >
                  <WhatsAppLogo className="w-4 h-4 text-[color:var(--cw-ink)]" />
                  <span>WhatsApp</span>
                </a>
              </>
            )}

            {/* Handwritten note next to WhatsApp/Socials */}
            <span className="hidden sm:inline-flex items-center font-caveat font-bold text-sm text-[color:var(--cw-ink)]/70 -rotate-2 select-none pointer-events-none -ml-2">
              {content.contact?.supportNote || "(we reply fast 💬)"}
            </span>
          </div>

          {/* Right: Signature Brand Statement / Company Tagline */}
          <div className="font-dm-sans text-xs sm:text-[13px] tracking-wide text-[color:var(--cw-ink)] text-left sm:text-right font-medium">
            We turn <span className="bg-[color:var(--cw-lime)] text-black px-1.5 py-0.5 rounded-xs font-bold">&ldquo;CAN YOU MAKE THIS?&rdquo;</span> into{" "}
            <span className="font-extrabold text-[color:var(--cw-ink)]">&ldquo;WHERE DID YOU GET THAT?&rdquo;</span>
          </div>
        </div>

        {/* Row 2: Copyright & Legal Links (Separated by thin divider) */}
        <div className="w-full pt-3 sm:pt-4 pb-6 sm:pb-8 border-t border-[color:var(--cw-line)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 font-dm-sans text-xs text-[#4A4843]">
          {/* Left: Copyright & Designer Credit */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>&copy; {new Date().getFullYear()} {content.footer?.copyrightText || "CustomWorks. All rights reserved."}</span>
            <span className="hidden sm:inline text-[color:var(--cw-ink)]/30">•</span>
            <span>
              Designed by{" "}
              <a
                href={content.links?.designerUrl || "https://arnavpaniya.netlify.app/"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--cw-ink)] font-semibold underline underline-offset-2 hover:text-[#4A4843] transition-colors"
              >
                {content.links?.designerName || "Arnav Paniya"}
              </a>
            </span>
          </div>

          {/* Right: Valid Legal Routes */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-medium">
            <Link
              href="/privacy-policy"
              className="hover:text-[color:var(--cw-ink)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-[color:var(--cw-ink)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/refund-policy"
              className="hover:text-[color:var(--cw-ink)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Refund Policy
            </Link>
            <Link
              href="/shipping-policy"
              className="hover:text-[color:var(--cw-ink)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--cw-ink)] rounded-sm"
            >
              Shipping Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
