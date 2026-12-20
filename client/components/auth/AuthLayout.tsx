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
    <div className="h-[100svh] max-h-[100svh] w-full flex flex-col lg:flex-row bg-[color:var(--cw-black)] lg:bg-[#F8F7F3] text-[color:var(--cw-black)] overflow-hidden selection:bg-[color:var(--cw-orange)] selection:text-white relative">
      {/* ─────────────────────────────────────────────────────────────
          MOBILE BLURRED BACKGROUND ARTWORK & OVERLAY (< 1024px)
      ────────────────────────────────────────────────────────────── */}
      <div className="lg:hidden absolute inset-0 -z-0 overflow-hidden pointer-events-none">
        <Image
          src="/images/auth/auth-collage-portrait.webp"
          alt="CustomWorks Studio Artwork"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center filter blur-[10px] scale-110 brightness-90"
        />
        {/* Deep translucent studio scrim */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MOBILE TOP BAR (Clean White Branding over Dark Scrim < 1024px)
      ────────────────────────────────────────────────────────────── */}
      <header className="lg:hidden w-full flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 z-20 shrink-0">
        <Link
          href="/"
          prefetch={false}
          onClick={() => {
            try {
              sessionStorage.setItem("cw_preloader_seen", "true");
            } catch {}
          }}
          className="shrink-0 flex items-center h-11 sm:h-13 w-36 sm:w-44"
          aria-label="CustomWorks Home"
        >
          <Image
            src="/images/logo-white-v2.png"
            alt="CustomWorks Logo"
            width={661}
            height={377}
            priority
            className="object-contain w-full h-full object-left drop-shadow-md"
          />
        </Link>
        <Link
          href="/"
          prefetch={false}
          onClick={() => {
            try {
              sessionStorage.setItem("cw_preloader_seen", "true");
            } catch {}
          }}
          className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 active:scale-95 backdrop-blur-md border border-white/30 text-xs font-dm-sans font-semibold text-white flex items-center gap-1.5 transition-all shadow-sm"
        >
          <ArrowLeft size={13} />
          <span>Studio</span>
        </Link>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          DESKTOP LEFT PANEL: LANDSCAPE ARTWORK CANVAS (>= 1024px)
      ────────────────────────────────────────────────────────────── */}
      <motion.aside
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="hidden lg:block lg:w-[54%] xl:w-[55%] h-full relative overflow-hidden bg-[color:var(--cw-black)] shrink-0"
        aria-label="CustomWorks Studio Artwork"
      >
        <Image
          src="/images/auth/auth-collage-landscape.webp"
          alt="CustomWorks Studio Artwork — Ideas People Print Stories Yours"
          fill
          priority
          unoptimized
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
          MAIN CONTENT SECTION
          - Mobile: Centers the elevated pop-up card over the blurred backdrop
          - Desktop: Elegant full-height right panel sheet
      ────────────────────────────────────────────────────────────── */}
      <section className="flex-1 flex flex-col justify-center items-center lg:items-stretch lg:justify-between px-4 pb-4 lg:px-10 lg:py-10 xl:p-14 lg:w-[48%] xl:w-[47%] lg:-ml-8 xl:-ml-10 overflow-y-auto relative z-20 lg:bg-[#F8F7F3] lg:rounded-l-[36px] xl:rounded-l-[44px] lg:shadow-[-16px_0_40px_rgba(0,0,0,0.12),-2px_0_8px_rgba(0,0,0,0.04)]">
        {/* DESKTOP TOP BAR: Brand Logo + Studio Home link */}
        <div className="hidden lg:flex items-center justify-between w-full mb-6 shrink-0">
          <Link
            href="/"
            prefetch={false}
            onClick={() => {
              try {
                sessionStorage.setItem("cw_preloader_seen", "true");
              } catch {}
            }}
            className="shrink-0 flex items-center h-14 xl:h-16 w-48 xl:w-56"
            aria-label="CustomWorks Home"
          >
            <Image
              src="/images/logo-light-v2.png"
              alt="CustomWorks Logo"
              width={1024}
              height={584}
              priority
              className="object-contain w-full h-full object-left"
            />
          </Link>

          <Link
            href="/"
            prefetch={false}
            onClick={() => {
              try {
                sessionStorage.setItem("cw_preloader_seen", "true");
              } catch {}
            }}
            className="clay-pill px-4 py-2 text-xs font-dm-sans font-medium text-[#52525B] hover:text-[color:var(--cw-black)] hover:scale-95 active:scale-90 transition-all flex items-center gap-1.5"
          >
            <ArrowLeft size={13} />
            <span>Back to Studio</span>
          </Link>
        </div>

        {/* AUTH CONTAINER: FLOATING POPUP CARD ON MOBILE / FLAT EDITORIAL ON DESKTOP */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[390px] lg:max-w-[400px] mx-auto my-auto bg-[#F8F7F3] rounded-[24px] sm:rounded-[28px] lg:rounded-none p-5 sm:p-6 lg:p-0 shadow-[0_20px_50px_rgba(0,0,0,0.45),0_2px_8px_rgba(0,0,0,0.12)] lg:shadow-none border border-white/90 lg:border-none relative shrink-0"
        >
          {/* Subtle 2D Print Crop Marks at Mobile Popup Corners */}
          <div className="lg:hidden absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[color:var(--cw-black)]/20 pointer-events-none" />
          <div className="lg:hidden absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[color:var(--cw-black)]/20 pointer-events-none" />
          <div className="lg:hidden absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[color:var(--cw-black)]/20 pointer-events-none" />
          <div className="lg:hidden absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[color:var(--cw-black)]/20 pointer-events-none" />

          {/* Header Typography */}
          <div className="mb-2.5 sm:mb-4 lg:mb-6 text-left">
            <h1 className="font-syne text-xl sm:text-2xl lg:text-4xl font-bold tracking-tight text-[color:var(--cw-black)] leading-[1.15]">
              {title}
            </h1>
            <p className="font-dm-sans text-[11px] sm:text-xs lg:text-sm text-[#71717A] mt-1 sm:mt-1.5 font-normal leading-normal">
              {subtitle}
            </p>
          </div>

          {/* Form Content */}
          <div className="w-full">
            {children}
          </div>

          {/* Account Switcher Footer Link */}
          <div className="mt-3 sm:mt-4 lg:mt-6 pt-2.5 sm:pt-3 lg:pt-4 border-t border-[#E5E3DC]/80 text-center font-dm-sans text-xs text-[#71717A]">
            {footerPrompt}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
