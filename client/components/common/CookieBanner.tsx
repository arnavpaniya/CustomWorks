"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check } from "lucide-react";

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

const STORAGE_KEY = "customworks_cookie_consent";

export default function CookieBanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  // Preference switches
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [marketingEnabled, setMarketingEnabled] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        // Small delay so page renders smoothly first
        timer = setTimeout(() => setIsOpen(true), 600);
      }
    } catch {
      // LocalStorage access restricted (e.g. incognito edge cases)
      timer = setTimeout(() => setIsOpen(true), 0);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const saveConsent = (prefs: CookiePreferences) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      window.dispatchEvent(new CustomEvent("cookie_consent_updated", { detail: prefs }));
    } catch {
      // Fallback
    }
    setIsOpen(false);
    setShowPreferences(false);
  };

  const handleAcceptAll = () => {
    saveConsent({
      essential: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString(),
    });
  };

  const handleRejectNonEssential = () => {
    saveConsent({
      essential: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    });
  };

  const handleSaveCustomPreferences = () => {
    saveConsent({
      essential: true,
      analytics: analyticsEnabled,
      marketing: marketingEnabled,
      timestamp: new Date().toISOString(),
    });
  };

  if (!isOpen) return null;

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          1. FLOATING COOKIE NOTIFICATION BAR
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!showPreferences && (
          <motion.aside
            key="cookie-banner"
            role="region"
            aria-label="Cookie consent banner"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-3 sm:bottom-5 inset-x-3 sm:inset-x-6 max-w-6xl mx-auto z-50 bg-white border border-zinc-200/90 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:py-4.5 lg:px-7 shadow-[0_12px_40px_rgba(0,0,0,0.14)]"
          >
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6">
              {/* Informational Text */}
              <p className="font-dm-sans text-xs sm:text-[13px] text-zinc-700 leading-relaxed text-left flex-1 pr-0 lg:pr-4">
                We use essential cookies to make our site work. With your consent, we may also use
                non-essential cookies to improve user experience, personalize advertisements, and
                analyze website traffic. For these reasons, we may share your site usage data with our
                social media, advertising, and analytics partners. By clicking &ldquo;Accept,&rdquo; you
                agree to our website&apos;s cookie use as described in our{" "}
                <Link
                  href="/privacy-policy"
                  className="underline underline-offset-2 text-zinc-950 font-medium hover:text-black transition-colors"
                >
                  Cookie Policy
                </Link>
                . You can change your cookie settings at any time by clicking &ldquo;
                <button
                  type="button"
                  onClick={() => setShowPreferences(true)}
                  className="underline underline-offset-2 text-zinc-950 font-medium hover:text-black transition-colors inline"
                >
                  Preferences
                </button>
                .&rdquo;
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 sm:gap-3 w-full lg:w-auto shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => setShowPreferences(true)}
                  className="flex-1 lg:flex-none px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold font-dm-sans text-zinc-900 border border-zinc-900 rounded-md hover:bg-zinc-100 active:scale-95 transition-all text-center"
                >
                  Preferences
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 lg:flex-none px-5 sm:px-7 py-2.5 text-xs sm:text-sm font-semibold font-dm-sans text-white bg-zinc-950 rounded-md hover:bg-zinc-800 active:scale-95 transition-all text-center shadow-sm"
                >
                  Accept
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          2. DETAILED COOKIE PREFERENCES MODAL
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPreferences && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-preferences-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-zinc-100">
                <div>
                  <h2
                    id="cookie-preferences-title"
                    className="font-dm-sans font-bold text-lg text-zinc-950"
                  >
                    Cookie Preferences
                  </h2>
                  <p className="font-dm-sans text-xs text-zinc-500 mt-0.5">
                    Choose which cookies you allow us to use on CustomWorks.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreferences(false)}
                  className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-md hover:bg-zinc-100 transition-colors"
                  aria-label="Close preferences"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cookie Categories List */}
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1 font-dm-sans">
                {/* 1. Essential */}
                <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-zinc-950">Essential Cookies</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-zinc-200 text-zinc-700 rounded-full">
                        Always Active
                      </span>
                    </div>
                    <Check className="w-4 h-4 text-zinc-600" />
                  </div>
                  <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                    Necessary for core functionality such as shopping cart storage, secure checkout,
                    and user sessions. These cannot be switched off.
                  </p>
                </div>

                {/* 2. Analytics */}
                <div className="p-4 rounded-xl bg-white border border-zinc-200">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-zinc-950">Analytics & Performance</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={analyticsEnabled}
                      onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                        analyticsEnabled ? "bg-zinc-950" : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out mt-0.5 ${
                          analyticsEnabled ? "translate-x-5.5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                    Helps us understand how visitors engage with our custom merchandise catalog and
                    design tools so we can improve browsing performance.
                  </p>
                </div>

                {/* 3. Marketing */}
                <div className="p-4 rounded-xl bg-white border border-zinc-200">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-sm text-zinc-950">Marketing & Advertising</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={marketingEnabled}
                      onClick={() => setMarketingEnabled(!marketingEnabled)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none ${
                        marketingEnabled ? "bg-zinc-950" : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out mt-0.5 ${
                          marketingEnabled ? "translate-x-5.5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                    Used to deliver relevant recommendations and measure the effectiveness of our
                    print product promotions.
                  </p>
                </div>
              </div>

              {/* Footer Controls */}
              <div className="p-4 sm:p-5 border-t border-zinc-100 bg-zinc-50 flex flex-col sm:flex-row items-center justify-between gap-2.5 font-dm-sans">
                <button
                  type="button"
                  onClick={handleRejectNonEssential}
                  className="w-full sm:w-auto px-4 py-2 text-xs font-semibold text-zinc-700 hover:text-zinc-950 transition-colors"
                >
                  Reject Non-Essential
                </button>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleSaveCustomPreferences}
                    className="flex-1 sm:flex-none px-4 py-2 text-xs font-semibold text-zinc-900 border border-zinc-300 rounded-md hover:bg-white active:scale-95 transition-all text-center"
                  >
                    Save Preferences
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="flex-1 sm:flex-none px-5 py-2 text-xs font-semibold text-white bg-zinc-950 rounded-md hover:bg-zinc-800 active:scale-95 transition-all text-center"
                  >
                    Accept All
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
