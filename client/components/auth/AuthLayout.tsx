"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerPrompt: React.ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footerPrompt,
}: AuthLayoutProps) {
  return (
    <div className="min-h-[100svh] lg:h-[100svh] lg:max-h-[100svh] w-full flex flex-col lg:flex-row bg-[#F8F7F3] text-[#0A0A0A] overflow-x-hidden lg:overflow-hidden selection:bg-[#FF5E36] selection:text-white">
      {/* ─────────────────────────────────────────────────────────────
          MOBILE HEADER (Clean, Professional E-Commerce Navigation < 1024px)
      ────────────────────────────────────────────────────────────── */}
      <header className="lg:hidden w-full flex items-center justify-between px-5 sm:px-6 py-3.5 bg-[#F8F7F3] z-20">
        <Link href="/" className="inline-block relative w-[140px] sm:w-[160px] h-9" aria-label="CustomWorks Home">
          <Image
            src="/images/Customworks light theme logo-v2.png"
            alt="CustomWorks Logo"
            fill
            priority
            className="object-contain object-left"
          />
        </Link>
        <Link
          href="/"
          className="clay-pill px-3 py-1.5 text-xs font-dm-sans font-semibold text-[#52525B] hover:text-[#0A0A0A] flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft size={13} />
          <span>Studio</span>
        </Link>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE ARTWORK CARD (Framed Studio Artwork Card < 1024px)
      ────────────────────────────────────────────────────────────── */}
      <div className="lg:hidden w-full px-5 sm:px-6 pb-2 shrink-0">
        <div className="w-full h-[170px] sm:h-[210px] relative rounded-2xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-[#E5E3DC]/80 bg-[#0A0A0A]">
          <Image
            src="/images/auth/auth-collage-portrait.jpg"
            alt="CustomWorks Printmaking Studio Artwork"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_24%] select-none"
          />
          {/* Subtle 2D Print Crop Marks at Card Corners */}
          <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-white/60 pointer-events-none" />
          <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-white/60 pointer-events-none" />
          <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-white/60 pointer-events-none" />
          <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-white/60 pointer-events-none" />
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          DESKTOP LEFT PANEL: LANDSCAPE ARTWORK CANVAS (>= 1024px)
      ────────────────────────────────────────────────────────────── */}
      <motion.aside
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="hidden lg:block lg:w-[54%] xl:w-[55%] h-full relative overflow-hidden bg-[#0A0A0A] shrink-0"
        aria-label="CustomWorks Studio Artwork"
      >
        <Image
          src="/images/auth/auth-collage-landscape.jpg"
          alt="CustomWorks Studio Artwork — Ideas People Print Stories Yours"
          fill
          priority
          sizes="55vw"
          className="object-cover object-left select-none"
        />

        {/* Soft tactile edge shadow between left artwork & right form */}
        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />

        {/* Subtle print crop marks overlay at desktop corner */}
        <div className="absolute top-6 left-6 w-5 h-5 border-t border-l border-white/40 pointer-events-none" />
        <div className="absolute bottom-6 left-6 w-5 h-5 border-b border-l border-white/40 pointer-events-none" />
      </motion.aside>

      {/* ─────────────────────────────────────────────────────────────
          RIGHT PANEL: AUTHENTICATION CANVAS (Desktop & Mobile)
          Overlay sheet with rounded top/bottom corners on desktop
      ────────────────────────────────────────────────────────────── */}
      <section className="w-full lg:w-[48%] xl:w-[47%] lg:-ml-8 xl:-ml-10 flex-1 flex flex-col justify-between px-5 py-4 sm:px-8 sm:py-6 lg:p-10 xl:p-14 min-h-full lg:h-full lg:overflow-y-auto relative z-20 bg-[#F8F7F3] lg:rounded-l-[36px] xl:rounded-l-[44px] lg:shadow-[-16px_0_40px_rgba(0,0,0,0.12),-2px_0_8px_rgba(0,0,0,0.04)]">
        {/* DESKTOP TOP BAR: Brand Logo + Studio Home link */}
        <div className="hidden lg:flex items-center justify-between w-full mb-6">
          <Link href="/" className="inline-block relative w-[210px] h-14 xl:w-[240px] xl:h-16" aria-label="CustomWorks Home">
            <Image
              src="/images/Customworks light theme logo-v2.png"
              alt="CustomWorks Logo"
              fill
              priority
              className="object-contain object-left"
            />
          </Link>

          <Link
            href="/"
            className="clay-pill px-3.5 py-1.5 text-xs font-dm-sans font-medium text-[#52525B] hover:text-[#0A0A0A] hover:scale-95 transition-all flex items-center gap-1.5"
          >
            <ArrowLeft size={13} />
            <span>Back to Studio</span>
          </Link>
        </div>

        {/* FORM CONTAINER (Max width 400px, optically balanced) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[400px] mx-auto my-auto py-1 sm:py-6"
        >
          {/* Header Typography */}
          <div className="mb-4 sm:mb-8 text-left">
            <h1 className="font-syne text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0A0A0A] leading-[1.15]">
              {title}
            </h1>
            <p className="font-dm-sans text-xs sm:text-sm text-[#71717A] mt-1.5 sm:mt-2 font-normal leading-relaxed">
              {subtitle}
            </p>
          </div>

          {/* Form Content */}
          <div className="w-full">
            {children}
          </div>

          {/* Account Switcher Footer Link */}
          <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-[#E5E3DC]/70 text-center font-dm-sans text-xs text-[#71717A]">
            {footerPrompt}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
