"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Navigation, ExternalLink, MapPin } from "lucide-react";
import { CONTACT_CONFIG } from "@/config/contact";

export default function ShopLocationMap() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const targetLat = CONTACT_CONFIG.location.coordinates.lat;
  const targetLng = CONTACT_CONFIG.location.coordinates.lng;
  const directionsUrl = CONTACT_CONFIG.location.directionsUrl;

  const embedUrl = `https://maps.google.com/maps?q=${targetLat},${targetLng}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full h-[460px] lg:h-[500px] border-2 border-[color:var(--cw-ink)] bg-[#F4F1EA] select-none rounded-none overflow-hidden"
      aria-label="Interactive map showing CustomWorks studio location in JP Nagar Bengaluru"
    >
      {/* ─────────────────────────────────────────────────────────────
          1. INTERACTIVE BASEMAP LAYER (Warm Architectural Monochrome)
      ────────────────────────────────────────────────────────────── */}
      <iframe
        src={embedUrl}
        title="CustomWorks Studio Location Map"
        width="100%"
        height="100%"
        loading="lazy"
        onLoad={() => setIsMapLoaded(true)}
        className="w-full h-full border-0 transition-opacity duration-500"
        style={{
          // Warm monochrome architectural filter matching CustomWorks studio palette (#F5F0E6)
          filter: "grayscale(100%) contrast(92%) brightness(102%) sepia(18%)",
          opacity: isMapLoaded ? 1 : 0.85,
        }}
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
      />

      {/* Subtle vignette gradient around map perimeter */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_30px_rgba(23,23,21,0.08)]" />

      {/* Architectural Corner Registration Crosshairs */}
      <div className="absolute top-2 left-2 z-20 font-mono text-xs text-[color:var(--cw-ink)]/40 select-none pointer-events-none">
        +
      </div>
      <div className="absolute top-2 right-2 z-20 font-mono text-xs text-[color:var(--cw-ink)]/40 select-none pointer-events-none">
        +
      </div>
      <div className="absolute bottom-2 left-2 z-20 font-mono text-xs text-[color:var(--cw-ink)]/40 select-none pointer-events-none">
        +
      </div>
      <div className="absolute bottom-2 right-2 z-20 font-mono text-xs text-[color:var(--cw-ink)]/40 select-none pointer-events-none">
        +
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. FLOATING STUDIO BADGE & NEON LIME ACCENT
      ────────────────────────────────────────────────────────────── */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="absolute top-4 left-4 z-20 pointer-events-auto"
      >
        <div className="bg-[color:var(--cw-ink)] text-[color:var(--cw-paper2)] border border-[color:var(--cw-ink)] shadow-[4px_4px_0px_#C9FF00] p-3 max-w-[280px]">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[color:var(--cw-lime)] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[color:var(--cw-lime)]" />
            </span>
            <span className="font-anton uppercase tracking-wider text-sm text-[color:var(--cw-paper2)]">
              CUSTOMWORKS STUDIO
            </span>
          </div>

          <p className="font-dm-sans text-xs text-[color:var(--cw-paper2)]/80 mt-1 line-clamp-2 leading-relaxed">
            {CONTACT_CONFIG.location.formattedAddress}
          </p>

          <div className="mt-2.5 pt-2 border-t border-[color:var(--cw-paper2)]/15 flex items-center justify-between">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-dm-sans text-[11px] font-bold text-[color:var(--cw-lime)] hover:underline"
            >
              <span>Get Directions</span>
              <Navigation className="w-3 h-3 stroke-[2.5]" />
            </a>

            <span className="font-mono text-[10px] text-[color:var(--cw-paper2)]/50">
              JP NAGAR
            </span>
          </div>
        </div>
      </motion.div>

      {/* ─────────────────────────────────────────────────────────────
          3. DIRECT ACTIONS (Corner pill link)
      ────────────────────────────────────────────────────────────── */}
      <div className="absolute bottom-3 right-3 z-20">
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 bg-[color:var(--cw-ink)] hover:bg-[color:var(--cw-lime)] text-[color:var(--cw-paper2)] hover:text-[color:var(--cw-ink)] font-dm-sans font-bold text-xs uppercase tracking-wider py-2 px-3 border border-[color:var(--cw-ink)] shadow-[2px_2px_0px_#171715] transition-all"
        >
          <span>Open Full Map</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Attribution */}
      <div className="absolute bottom-2 left-3 z-10 text-[9px] font-mono text-[color:var(--cw-ink)]/50 select-none pointer-events-none">
        MAP DATA // GOOGLE MAPS &bull; VERIFIED LOCATION
      </div>
    </motion.div>
  );
}
