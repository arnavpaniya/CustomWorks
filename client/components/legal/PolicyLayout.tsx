"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Mail, MessageCircle, ShieldCheck, FileText } from "lucide-react";
import { CONTACT_EMAIL } from "@/config/contact";
import { useSiteContent } from "@/lib/site-content";

export interface PolicyNavOption {
  label: string;
  href: string;
  shortLabel?: string;
}

export const POLICY_NAV_LINKS: PolicyNavOption[] = [
  { label: "Terms of Service", href: "/terms", shortLabel: "Terms" },
  { label: "Privacy Policy", href: "/privacy-policy", shortLabel: "Privacy" },
  { label: "Return & Replacement", href: "/refund-policy", shortLabel: "Returns" },
  { label: "Shipping Policy", href: "/shipping-policy", shortLabel: "Shipping" },
  { label: "Payment Policy", href: "/payment-policy", shortLabel: "Payments" },
];

interface PolicyLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  currentPath: string;
  children: React.ReactNode;
}

export default function PolicyLayout({
  title,
  subtitle,
  lastUpdated,
  currentPath,
  children,
}: PolicyLayoutProps) {
  const { content } = useSiteContent();
  const studioEmail = content.contact?.email || CONTACT_EMAIL;
  const whatsappHref = content.links?.whatsapp || `https://wa.me/${content.contact?.whatsapp || "919632022529"}`;

  return (
    <div className="w-full min-h-screen bg-[#F5F0E6] text-[#171715]">
      {/* 1. BREADCRUMB STRIP */}
      <div className="w-full border-b border-[#DED8CC] bg-[#F5F0E6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
          <nav
            className="flex items-center gap-1.5 sm:gap-2 font-dm-sans text-xs sm:text-[13px] text-[#777168]"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="hover:text-[#171715] transition-colors">
              Home
            </Link>
            <ChevronRight size={12} className="text-[#DED8CC] shrink-0" />
            <span className="text-[#777168]">Legal &amp; Policies</span>
            <ChevronRight size={12} className="text-[#DED8CC] shrink-0" />
            <span className="font-bold text-[#171715]">{title}</span>
          </nav>
        </div>
      </div>

      {/* 2. EDITORIAL HERO HEADER */}
      <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10 text-center">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#FAF5EA] border border-[#DED8CC] shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#C9FF00] ring-3 ring-[#C9FF00]/25" />
          <span className="font-dm-sans text-[11px] font-bold uppercase tracking-widest text-[#171715]">
            CustomWorks Legal &amp; Studio Policies
          </span>
        </div>

        <h1 className="font-anton uppercase tracking-tight text-[#171715] text-4xl sm:text-5xl lg:text-6xl leading-[0.95] mb-4">
          {title}
        </h1>

        <p className="font-dm-sans text-sm sm:text-base text-[#4A4843] max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>

        <div className="mt-4 flex items-center justify-center gap-2 font-mono text-xs text-[#777168]">
          <span>Effective: {lastUpdated}</span>
          <span>&bull;</span>
          <span>Studio Standard</span>
        </div>
      </header>

      {/* 3. POLICY SWITCHER RAIL (HORIZONTAL TABS) */}
      <nav
        aria-label="Policy Documents Navigation"
        className="w-full border-y border-[#DED8CC] bg-[#FAF5EA]/80 backdrop-blur-xs sticky top-0 z-30 select-none"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-3 py-3 overflow-x-auto scrollbar-none">
            {POLICY_NAV_LINKS.map((item) => {
              const isActive = currentPath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl font-dm-sans text-xs sm:text-[13px] font-bold whitespace-nowrap transition-all duration-150 shrink-0 ${
                    isActive
                      ? "bg-[#171715] text-[#FBF7EF] shadow-sm"
                      : "bg-[#FBF7EF] text-[#4A4843] hover:text-[#171715] border border-[#DED8CC] hover:border-[#171715]/30"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className="sm:hidden">{item.shortLabel || item.label}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* 4. MAIN POLICY CONTENT SECTIONS */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        {children}

        {/* 5. CONTACT / POLICY QUESTIONS FOOTER CARD */}
        <section
          className="mt-12 p-6 sm:p-8 rounded-3xl bg-[#FAF5EA] border border-[#DED8CC] shadow-[0_4px_20px_rgba(23,23,21,0.03)]"
          aria-label="Policy Questions and Support"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="max-w-md">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={20} className="text-[#171715]" />
                <h3 className="font-anton uppercase text-xl text-[#171715] tracking-wide">
                  Have Questions Regarding This Policy?
                </h3>
              </div>
              <p className="font-dm-sans text-xs sm:text-sm text-[#4A4843] leading-relaxed">
                Our studio team is available Monday to Saturday to answer inquiries regarding production standards, commercial usage, custom contracts, or billing.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              <a
                href={`mailto:${studioEmail}`}
                className="h-11 px-4 sm:px-5 rounded-xl bg-[#FBF7EF] hover:bg-white text-[#171715] font-dm-sans font-bold text-xs sm:text-sm border border-[#DED8CC] hover:border-[#171715] flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
              >
                <Mail size={15} />
                <span>Email Studio</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-4 sm:px-5 rounded-xl bg-[#C9FF00] hover:bg-[#b8eb00] text-[#171715] font-dm-sans font-bold text-xs sm:text-sm border border-[#171715]/10 shadow-[0_4px_12px_rgba(201,255,0,0.3)] flex items-center gap-2 transition-all cursor-pointer active:scale-97"
              >
                <MessageCircle size={15} />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
