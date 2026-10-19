"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useReducedMotion } from "framer-motion";

/* ─────────────────────────────────────────────────────────────
   SCENE DURATIONS FROM THE ORIGINAL MOTION REEL (TOTAL = 38s)
   s0: 4s (Idea sketch)
   s1: 4s (Bring the idea / Swatch fan)
   s2: 6s (Make it real / CMYK print)
   s3: 6s (Every detail / Magnifying QA)
   s4: 6s (Packed with care / Box sealing)
   s5: 6s (From our studio to you / Outgoing dispatch)
   s6: 6s (Brand finale / Got an idea?)
────────────────────────────────────────────────────────────── */
const SCENE_DURATIONS = [4, 4, 6, 6, 6, 6, 6];
const TOTAL_DURATION = 38;

/* ─────────────────────────────────────────────────────────────
   MINIMAL CYCLIC FLOW STEPS (4 KEY PHASES)
────────────────────────────────────────────────────────────── */
interface CycleStep {
  id: string;
  number: string;
  title: string;
  tagline: string;
  associatedScenes: number[];
  startTime: number;
}

const CYCLE_STEPS: CycleStep[] = [
  {
    id: "step-1",
    number: "01",
    title: "Idea",
    tagline: "A sketch, brief, or simple question",
    associatedScenes: [0, 1],
    startTime: 0,
  },
  {
    id: "step-2",
    number: "02",
    title: "Design",
    tagline: "Vector artwork & colour calibration",
    associatedScenes: [1],
    startTime: 4,
  },
  {
    id: "step-3",
    number: "03",
    title: "Craft",
    tagline: "Precision printing, embroidery & QC",
    associatedScenes: [2, 3],
    startTime: 8,
  },
  {
    id: "step-4",
    number: "04",
    title: "Deliver",
    tagline: "Cushioned in kraft & doorstep dispatch",
    associatedScenes: [4, 5, 6],
    startTime: 20,
  },
];

export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();
  const [activeScene, setActiveScene] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState<boolean>(true);

  const currentTimeRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  // Pause off-screen to conserve GPU resources
  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Continuous, autonomous reel loop (matching original HTML motion reel logic)
  useEffect(() => {
    if (shouldReduceMotion || !isVisible) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    lastTimeRef.current = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = now;

      currentTimeRef.current = (currentTimeRef.current + dt) % TOTAL_DURATION;
      const t = currentTimeRef.current;

      // Determine active scene based on cumulative durations
      let accumulated = 0;
      let sceneIndex = 0;
      for (let i = 0; i < SCENE_DURATIONS.length; i++) {
        accumulated += SCENE_DURATIONS[i];
        if (t < accumulated) {
          sceneIndex = i;
          break;
        }
      }

      setActiveScene(sceneIndex);
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isVisible, shouldReduceMotion]);

  // Jump to specific cycle phase on click
  const jumpToStep = useCallback((step: CycleStep) => {
    currentTimeRef.current = step.startTime;
    lastTimeRef.current = performance.now();
    setActiveScene(step.associatedScenes[0]);
  }, []);

  // Compute active cycle step based on current scene
  const activeCycleIndex =
    activeScene <= 1 ? 0 : activeScene <= 2 ? 1 : activeScene <= 3 ? 2 : 3;

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      className="relative py-20 sm:py-24 bg-[#F5EFE4] text-[#211F1B] overflow-hidden select-none"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 50% 50%, #FAF6EE 0%, #F5EFE4 65%, #EFE7D8 100%)",
      }}
      aria-label="How an idea becomes real — production cycle"
    >
      {/* Scoped CSS animations faithful to the original 9:16 HTML reel */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .cw-reel .H { font-family: "Anton", Impact, sans-serif; text-anchor: middle; letter-spacing: 2px; }
        .cw-reel .N { font-family: "Caveat", cursive; font-weight: 700; fill: #211F1B; text-anchor: middle; }
        .cw-reel .B { font-family: "DM Sans", system-ui, sans-serif; font-weight: 700; fill: #211F1B; text-anchor: middle; }
        .cw-reel .ink { fill: none; stroke: #211F1B; stroke-linecap: round; stroke-linejoin: round; }
        
        .cw-reel .sc { opacity: 0; visibility: hidden; }
        .cw-reel .sc.on { opacity: 1; visibility: visible; }
        .cw-reel .sc * { transform-box: fill-box; transform-origin: center; }

        .cw-reel .on .rise { animation: cwRise 1s var(--d, 0s) both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .fade { animation: cwFade .6s var(--d, 0s) both; }
        .cw-reel .on .out { animation: cwOut .4s var(--d, 0s) forwards; }
        .cw-reel .on .pop { animation: cwPop .7s var(--d, 0s) both cubic-bezier(.2, 1.3, .4, 1); }
        .cw-reel .on .up { animation: cwUp .9s var(--d, 0s) both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: cwDraw 1.1s var(--d, 0s) forwards cubic-bezier(.5, 0, .2, 1); }
        .cw-reel .on .sx { transform-origin: left center; animation: cwSx .8s var(--d, 0s) both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .sy { transform-origin: center top; animation: cwSy .7s var(--d, 0s) both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .wipe { animation: cwWipe .75s cubic-bezier(.7, 0, .2, 1) both; }

        @keyframes cwRise { from { transform: translateY(130%); } }
        @keyframes cwFade { from { opacity: 0; } }
        @keyframes cwOut { to { opacity: 0; } }
        @keyframes cwPop { from { opacity: 0; transform: scale(.4); } }
        @keyframes cwUp { from { opacity: 0; transform: translateY(120px) rotate(3deg); } }
        @keyframes cwDraw { to { stroke-dashoffset: 0; } }
        @keyframes cwSx { from { transform: scaleX(0); } }
        @keyframes cwSy { from { transform: scaleY(0); } }
        @keyframes cwWipe { to { transform: translateX(1100px); } }

        .cw-reel .on .pC { animation: cwPC 1s .9s both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .pM { animation: cwPM 1s 1.2s both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .pY { animation: cwPY 1s 1.5s both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .pK { animation: cwPK 1s 1.8s both cubic-bezier(.16, 1, .3, 1); }

        @keyframes cwPC { from { opacity: 0; transform: translate(-170px, -130px); } }
        @keyframes cwPM { from { opacity: 0; transform: translate(170px, -130px); } }
        @keyframes cwPY { from { opacity: 0; transform: translateY(190px); } }
        @keyframes cwPK { from { opacity: 0; transform: scale(1.5); } }

        .cw-reel .on .shine { animation: cwShine 1.2s 3.8s both ease-in-out; }
        @keyframes cwShine { from { transform: translateX(-200px); } to { transform: translateX(700px); } }

        .cw-reel .on .drop { animation: cwDrop 1s 1.5s both cubic-bezier(.3, 0, .2, 1); }
        @keyframes cwDrop { from { opacity: 0; transform: translateY(-300px) scale(1.5); } }

        .cw-reel .on .fl { transform-origin: left center; animation: cwSx .7s 3s both cubic-bezier(.16, 1, .3, 1); }
        .cw-reel .on .fr { transform-origin: right center; animation: cwSx .7s 3s both cubic-bezier(.16, 1, .3, 1); }

        .cw-reel .on .scan { animation: cwScan 1.5s 1.6s both ease-in-out; }
        @keyframes cwScan { from { transform: translateY(0); } to { transform: translateY(520px); } }

        .cw-reel .on .spin { animation: cwSpin 14s linear infinite; }
        @keyframes cwSpin { to { transform: rotate(360deg); } }

        .cw-reel .on .exit { animation: cwExit 1.3s 1.8s both cubic-bezier(.6, 0, .9, .5); }
        @keyframes cwExit { 15% { transform: scale(1.06); } 100% { transform: translateX(1100px) scale(1.06); } }
        .cw-reel .on .streak { transform-origin: right center; animation: cwSx .5s 2.2s both; }

        @media (prefers-reduced-motion: reduce) {
          .cw-reel .sc * { animation: none !important; opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; }
        }
      `,
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ── SECTION HEADER ── */}
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="font-anton uppercase text-3xl sm:text-4xl md:text-5xl lg:text-[54px] text-[#211F1B] tracking-tight leading-[1.08]">
            How an idea becomes{" "}
            <span className="relative inline-block bg-[#C9FF00] px-3.5 py-0.5 rounded-[.12em] text-[#211F1B] shadow-xs">
              real
            </span>
          </h2>

          <p className="font-dm-sans text-sm sm:text-base md:text-lg text-[#777168] max-w-xl mx-auto mt-3.5 leading-relaxed font-normal">
            From the first thought to the final delivery, we help bring your ideas to life.
          </p>
        </div>

        {/* ── BALANCED 2-COLUMN LAYOUT: REEL & CYCLIC FLOW ── */}
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-12 xl:gap-16 items-center">
          
          {/* COLUMN 1: PURE BORDER-TO-BORDER MOTION REEL (NO OVERLAYS) */}
          <div className="flex flex-col items-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[370px] lg:max-w-[390px] aspect-[9/15] rounded-3xl bg-[#F5F0E6] border border-[#DCD2C3] shadow-[0_20px_48px_rgba(33,31,27,0.06),0_2px_8px_rgba(33,31,27,0.03)] overflow-hidden">
              <div className="w-full h-full cw-reel">
                <svg
                  viewBox="0 0 1080 1920"
                  className="w-full h-full"
                  role="img"
                  aria-label="CustomWorks from idea to delivery reel"
                >
                  <defs>
                    <pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse">
                      <circle cx="15" cy="15" r="1.8" fill="#211F1B" fillOpacity=".06" />
                    </pattern>
                    <pattern
                      id="ht"
                      width="36"
                      height="36"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(15)"
                    >
                      <rect width="36" height="36" fill="#FBF7EF" />
                      <circle cx="9" cy="9" r="7" fill="#00AEEF" />
                      <circle cx="27" cy="9" r="7" fill="#EC008C" />
                      <circle cx="18" cy="27" r="8" fill="#FFE600" />
                    </pattern>
                    <radialGradient id="vg" cx=".5" cy=".5" r=".75">
                      <stop offset=".6" stopColor="#211F1B" stopOpacity="0" />
                      <stop offset="1" stopColor="#211F1B" stopOpacity=".16" />
                    </radialGradient>
                    <linearGradient id="mg">
                      <stop offset="0" stopColor="#E4DCCB" />
                      <stop offset=".25" stopColor="#FBF7EF" />
                      <stop offset=".6" stopColor="#F3ECDD" />
                      <stop offset="1" stopColor="#CFC6B2" />
                    </linearGradient>
                    <linearGradient id="kr" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#D8AE7D" />
                      <stop offset="1" stopColor="#B88B5C" />
                    </linearGradient>
                    <filter id="sh" x="-20%" y="-20%" width="140%" height="150%">
                      <feDropShadow dy="16" stdDeviation="18" floodColor="#211F1B" floodOpacity=".25" />
                    </filter>
                    <clipPath id="mc">
                      <rect x="-250" y="-270" width="500" height="540" rx="48" />
                    </clipPath>
                    <clipPath id="lp2">
                      <circle cx="735" cy="960" r="215" />
                    </clipPath>
                    <pattern id="bw" width="30" height="30" patternUnits="userSpaceOnUse">
                      <circle
                        cx="15"
                        cy="15"
                        r="12"
                        fill="#fff"
                        fillOpacity=".7"
                        stroke="#211F1B"
                        strokeOpacity=".25"
                        strokeWidth="2"
                      />
                      <circle cx="11" cy="11" r="3" fill="#fff" />
                    </pattern>
                    <linearGradient id="ib" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#4E3621" />
                      <stop offset=".5" stopColor="#7F5C39" />
                    </linearGradient>
                    <g id="reg">
                      <circle r="22" className="ink" strokeWidth="5" />
                      <path d="M-40 0h80M0-40v80" className="ink" strokeWidth="5" />
                    </g>
                    <g id="art">
                      <g style={{ mixBlendMode: "multiply" }}>
                        <circle cx="-52" cy="-34" r="88" fill="#00AEEF" />
                        <circle cx="52" cy="-34" r="88" fill="#EC008C" />
                        <circle cx="0" cy="56" r="88" fill="#FFE600" />
                      </g>
                      <circle r="150" fill="none" stroke="#211F1B" strokeWidth="12" />
                    </g>
                    <g id="mug">
                      <ellipse cx="0" cy="285" rx="290" ry="30" fill="#211F1B" fillOpacity=".18" />
                      <path d="M250-140h62a104 104 0 010 290h-62" className="ink" strokeWidth="64" />
                      <path
                        d="M250-140h62a104 104 0 010 290h-62"
                        className="ink"
                        stroke="#F3ECDD"
                        strokeWidth="42"
                      />
                      <rect
                        x="-250"
                        y="-270"
                        width="500"
                        height="540"
                        rx="48"
                        fill="url(#mg)"
                        stroke="#211F1B"
                        strokeWidth="8"
                      />
                      <ellipse cx="0" cy="-270" rx="250" ry="34" fill="#E6DFCF" stroke="#211F1B" strokeWidth="8" />
                      <ellipse cx="0" cy="-266" rx="226" ry="24" fill="#CFC6B2" />
                    </g>
                    <g id="pcl">
                      <rect width="340" height="260" rx="8" fill="url(#kr)" stroke="#211F1B" strokeWidth="6" />
                      <rect x="140" width="60" height="260" fill="#EBD3AA" fillOpacity=".9" />
                      <rect x="30" y="150" width="100" height="70" rx="3" fill="#fff" />
                      <rect x="42" y="164" width="60" height="9" fill="#211F1B" />
                      <rect x="42" y="182" width="42" height="7" fill="#211F1B" fillOpacity=".4" />
                    </g>
                  </defs>

                  <rect width="1080" height="1920" fill="#F5F0E6" />
                  <rect width="1080" height="1920" fill="url(#dots)" />

                  {/* SCENE 0: IT STARTS WITH AN IDEA */}
                  <g className={`sc ${activeScene === 0 ? "on" : ""}`} id="s0">
                    <rect
                      className="sx"
                      style={{ "--d": "1.2s" } as React.CSSProperties}
                      x="270"
                      y="800"
                      width="540"
                      height="190"
                      fill="#C9FF00"
                    />
                    <g transform="translate(0 48)">
                      <svg x="0" y="380" width="1080" height="250">
                        <text
                          className="H rise"
                          style={{ "--d": "0.1s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="200"
                          fontSize="210"
                        >
                          IT STARTS
                        </text>
                      </svg>
                      <svg x="0" y="580" width="1080" height="250">
                        <text
                          className="H rise"
                          style={{ "--d": "0.22s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="200"
                          fontSize="210"
                        >
                          WITH AN
                        </text>
                      </svg>
                      <svg x="0" y="780" width="1080" height="250">
                        <text
                          className="H rise"
                          style={{ "--d": "0.34s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="200"
                          fontSize="210"
                        >
                          IDEA.
                        </text>
                      </svg>
                    </g>
                    <g transform="translate(540 1290)">
                      <path
                        className="draw ink"
                        style={{ "--d": "1.8s" } as React.CSSProperties}
                        pathLength="1"
                        d="M-150-120h300v220a40 40 0 01-40 40h-220a40 40 0 01-40-40zM150-60h50a70 70 0 010 150h-50"
                        fill="none"
                        stroke="#211F1B"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        className="draw"
                        style={{ "--d": "2.6s" } as React.CSSProperties}
                        pathLength="1"
                        d="M0-170v340M-210 10h420"
                        fill="none"
                        stroke="#211F1B"
                        strokeOpacity=".35"
                        strokeWidth="3"
                        strokeDasharray="1"
                      />
                    </g>
                    <text
                      className="N fade"
                      style={{ "--d": "3.1s" } as React.CSSProperties}
                      x="800"
                      y="1470"
                      fontSize="76"
                      transform="rotate(-5 800 1470)"
                    >
                      a mug, maybe?
                    </text>
                  </g>

                  {/* SCENE 1: YOU BRING THE IDEA */}
                  <g className={`sc ${activeScene === 1 ? "on" : ""}`} id="s1">
                    <g transform="translate(0 48)">
                      <svg x="0" y="320" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.5s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="160"
                          fontSize="175"
                        >
                          YOU BRING
                        </text>
                      </svg>
                      <svg x="0" y="480" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.62s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="160"
                          fontSize="175"
                        >
                          THE IDEA.
                        </text>
                      </svg>
                    </g>
                    <g transform="translate(300 1050) rotate(-4)">
                      <g className="up" style={{ "--d": "1s" } as React.CSSProperties} filter="url(#sh)">
                        <rect x="-230" y="-290" width="460" height="580" rx="12" fill="#fff" />
                        <use href="#art" transform="translate(0 -60) scale(.9)" opacity=".8" />
                        <rect x="-170" y="150" width="340" height="9" fill="#211F1B" fillOpacity=".2" />
                        <text
                          className="H"
                          x="-170"
                          y="250"
                          fontSize="74"
                          style={{ textAnchor: "start", fill: "#211F1B" }}
                        >
                          Aa
                        </text>
                      </g>
                    </g>
                    <g transform="translate(790 1370)">
                      <g transform="rotate(-36)">
                        <g className="pop" style={{ "--d": "1.7s" } as React.CSSProperties}>
                          <rect x="-45" y="-270" width="90" height="270" rx="10" fill="#211F1B" />
                        </g>
                      </g>
                      <g transform="rotate(-12)">
                        <g className="pop" style={{ "--d": "1.95s" } as React.CSSProperties}>
                          <rect
                            x="-45"
                            y="-270"
                            width="90"
                            height="270"
                            rx="10"
                            fill="#00AEEF"
                            stroke="#211F1B"
                            strokeWidth="5"
                          />
                        </g>
                      </g>
                      <g transform="rotate(12)">
                        <g className="pop" style={{ "--d": "2.2s" } as React.CSSProperties}>
                          <rect
                            x="-45"
                            y="-270"
                            width="90"
                            height="270"
                            rx="10"
                            fill="#EC008C"
                            stroke="#211F1B"
                            strokeWidth="5"
                          />
                        </g>
                      </g>
                      <g transform="rotate(36)">
                        <g className="pop" style={{ "--d": "2.45s" } as React.CSSProperties}>
                          <rect
                            x="-45"
                            y="-270"
                            width="90"
                            height="270"
                            rx="10"
                            fill="#FFE600"
                            stroke="#211F1B"
                            strokeWidth="5"
                          />
                        </g>
                      </g>
                    </g>
                    <g transform="translate(790 820) rotate(6)">
                      <g className="pop" style={{ "--d": "2.8s" } as React.CSSProperties} filter="url(#sh)">
                        <rect x="-150" y="-110" width="300" height="220" fill="#C9FF00" />
                        <text className="N" x="0" y="-10" fontSize="70">
                          make it
                        </text>
                        <text className="N" x="0" y="66" fontSize="70">
                          bold!
                        </text>
                      </g>
                    </g>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* SCENE 2: WE MAKE IT REAL */}
                  <g className={`sc ${activeScene === 2 ? "on" : ""}`} id="s2">
                    <g transform="translate(0 48)">
                      <svg x="0" y="280" width="1080" height="220">
                        <text
                          className="H rise"
                          style={{ "--d": "0.5s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="180"
                          fontSize="200"
                        >
                          WE MAKE
                        </text>
                      </svg>
                      <svg x="0" y="470" width="1080" height="220">
                        <text
                          className="H rise"
                          style={{ "--d": "0.62s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="180"
                          fontSize="200"
                        >
                          IT REAL.
                        </text>
                      </svg>
                    </g>
                    <g transform="translate(540 1060)">
                      <g className="fade" style={{ "--d": "2.9s" } as React.CSSProperties}>
                        <use href="#mug" />
                      </g>
                      <circle
                        className="pC"
                        cx="-52"
                        cy="-34"
                        r="88"
                        fill="#00AEEF"
                        style={{ mixBlendMode: "multiply" }}
                      />
                      <circle
                        className="pM"
                        cx="52"
                        cy="-34"
                        r="88"
                        fill="#EC008C"
                        style={{ mixBlendMode: "multiply" }}
                      />
                      <circle
                        className="pY"
                        cx="0"
                        cy="56"
                        r="88"
                        fill="#FFE600"
                        style={{ mixBlendMode: "multiply" }}
                      />
                      <circle className="pK" r="150" fill="none" stroke="#211F1B" strokeWidth="12" />
                      <g className="fade out" style={{ "--d": "2.5s" } as React.CSSProperties}>
                        <use href="#reg" x="-230" y="-230" />
                        <use href="#reg" x="230" y="-230" />
                        <use href="#reg" x="-230" y="230" />
                        <use href="#reg" x="230" y="230" />
                      </g>
                      <g clipPath="url(#mc)">
                        <g transform="skewX(-15)">
                          <rect
                            className="shine"
                            x="-340"
                            y="-300"
                            width="90"
                            height="620"
                            fill="#fff"
                            fillOpacity=".55"
                          />
                        </g>
                      </g>
                    </g>
                    <text
                      className="N fade"
                      style={{ "--d": "4.4s" } as React.CSSProperties}
                      x="540"
                      y="1480"
                      fontSize="80"
                    >
                      same design, now real
                    </text>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* SCENE 3: EVERY DETAIL MATTERS */}
                  <g className={`sc ${activeScene === 3 ? "on" : ""}`} id="s3">
                    <g transform="translate(0 48)">
                      <svg x="0" y="280" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.5s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="150"
                          fontSize="150"
                        >
                          EVERY DETAIL
                        </text>
                      </svg>
                      <svg x="0" y="440" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.62s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="150"
                          fontSize="150"
                        >
                          MATTERS.
                        </text>
                      </svg>
                    </g>
                    <g transform="translate(290 960) scale(.8)">
                      <g className="pop" style={{ "--d": "0.8s" } as React.CSSProperties}>
                        <use href="#mug" />
                        <use href="#art" />
                      </g>
                      <g clipPath="url(#mc)">
                        <rect className="scan" x="-250" y="-270" width="500" height="8" fill="#C9FF00" />
                      </g>
                    </g>
                    <circle
                      className="draw"
                      style={{ "--d": "1.2s" } as React.CSSProperties}
                      pathLength="1"
                      cx="410"
                      cy="960"
                      r="34"
                      fill="none"
                      stroke="#211F1B"
                      strokeWidth="7"
                    />
                    <g
                      className="fade"
                      style={{ "--d": "1.6s" } as React.CSSProperties}
                      fill="none"
                      stroke="#211F1B"
                      strokeOpacity=".5"
                      strokeWidth="4"
                      strokeDasharray="10 9"
                    >
                      <path d="M440 945L529 900M440 975L529 1020" />
                    </g>
                    <g className="pop" style={{ "--d": "1.6s" } as React.CSSProperties}>
                      <circle cx="735" cy="960" r="215" fill="#FBF7EF" />
                      <g clipPath="url(#lp2)">
                        <rect x="520" y="745" width="430" height="430" fill="url(#ht)" />
                        <use href="#art" transform="translate(735 960) scale(3.4) translate(-150 0)" />
                      </g>
                      <path d="M735 770v380M545 960h380" stroke="#211F1B" strokeOpacity=".45" strokeWidth="3" />
                      <circle cx="735" cy="960" r="34" fill="none" stroke="#C9FF00" strokeWidth="9" />
                      <circle
                        className="spin"
                        cx="735"
                        cy="960"
                        r="238"
                        fill="none"
                        stroke="#211F1B"
                        strokeWidth="16"
                        strokeDasharray="3 19"
                      />
                      <circle cx="735" cy="960" r="215" className="ink" strokeWidth="13" />
                      <path d="M890 1115l76 76" className="ink" strokeWidth="36" />
                    </g>
                    <g className="up" style={{ "--d": "2.6s" } as React.CSSProperties}>
                      <rect x="270" y="1290" width="540" height="64" rx="32" fill="#211F1B" />
                      <circle cx="306" cy="1322" r="21" fill="#C9FF00" />
                      <path d="M296 1322l8 9 14-18" className="ink" strokeWidth="5" />
                      <text
                        className="B"
                        x="348"
                        y="1334"
                        fontSize="34"
                        style={{ fill: "#F5F0E6", textAnchor: "start" }}
                      >
                        ALIGNED
                      </text>
                    </g>
                    <g className="up" style={{ "--d": "3.2s" } as React.CSSProperties}>
                      <rect x="270" y="1368" width="540" height="64" rx="32" fill="#211F1B" />
                      <circle cx="306" cy="1400" r="21" fill="#C9FF00" />
                      <path d="M296 1400l8 9 14-18" className="ink" strokeWidth="5" />
                      <text
                        className="B"
                        x="348"
                        y="1412"
                        fontSize="34"
                        style={{ fill: "#F5F0E6", textAnchor: "start" }}
                      >
                        CRISP EDGES
                      </text>
                    </g>
                    <g className="up" style={{ "--d": "3.8s" } as React.CSSProperties}>
                      <rect x="270" y="1446" width="540" height="64" rx="32" fill="#211F1B" />
                      <circle cx="306" cy="1478" r="21" fill="#C9FF00" />
                      <path d="M296 1478l8 9 14-18" className="ink" strokeWidth="5" />
                      <text
                        className="B"
                        x="348"
                        y="1490"
                        fontSize="34"
                        style={{ fill: "#F5F0E6", textAnchor: "start" }}
                      >
                        TRUE COLOUR
                      </text>
                    </g>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* SCENE 4: PACKED WITH CARE */}
                  <g className={`sc ${activeScene === 4 ? "on" : ""}`} id="s4">
                    <g transform="translate(0 48)">
                      <svg x="0" y="280" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.5s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="150"
                          fontSize="180"
                        >
                          PACKED
                        </text>
                      </svg>
                      <svg x="0" y="450" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.62s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="150"
                          fontSize="180"
                        >
                          WITH CARE.
                        </text>
                      </svg>
                    </g>
                    <g
                      className="fade"
                      style={{ "--d": "0.8s" } as React.CSSProperties}
                      filter="url(#sh)"
                    >
                      <rect
                        x="200"
                        y="770"
                        width="680"
                        height="680"
                        rx="18"
                        fill="url(#kr)"
                        stroke="#211F1B"
                        strokeWidth="6"
                      />
                    </g>
                    <rect
                      className="fade"
                      style={{ "--d": "0.8s" } as React.CSSProperties}
                      x="236"
                      y="806"
                      width="608"
                      height="608"
                      rx="10"
                      fill="url(#ib)"
                    />
                    <g
                      className="up"
                      style={{ "--d": "1.1s" } as React.CSSProperties}
                      filter="url(#sh)"
                    >
                      <rect
                        x="262"
                        y="832"
                        width="556"
                        height="556"
                        rx="10"
                        fill="url(#bw)"
                        stroke="#211F1B"
                        strokeOpacity=".3"
                        strokeWidth="3"
                      />
                    </g>
                    <g className="drop">
                      <ellipse cx="548" cy="1128" rx="178" ry="170" fill="#211F1B" fillOpacity=".25" />
                      <circle cx="540" cy="1110" r="150" fill="url(#mg)" stroke="#211F1B" strokeWidth="8" />
                      <circle cx="540" cy="1110" r="124" fill="#CFC6B2" stroke="#211F1B" strokeWidth="5" />
                      <path d="M690 1075h60a50 50 0 010 100h-60" className="ink" strokeWidth="34" />
                      <path
                        d="M690 1075h60a50 50 0 010 100h-60"
                        className="ink"
                        stroke="#F3ECDD"
                        strokeWidth="20"
                      />
                    </g>
                    <rect
                      className="fl"
                      x="200"
                      y="770"
                      width="340"
                      height="680"
                      fill="#C99C6C"
                      stroke="#211F1B"
                      strokeWidth="6"
                    />
                    <rect
                      className="fr"
                      x="540"
                      y="770"
                      width="340"
                      height="680"
                      fill="#BF915F"
                      stroke="#211F1B"
                      strokeWidth="6"
                    />
                    <rect
                      className="sy"
                      style={{ "--d": "3.8s" } as React.CSSProperties}
                      x="500"
                      y="750"
                      width="80"
                      height="720"
                      fill="#EBD3AA"
                      fillOpacity=".96"
                    />
                    <g
                      className="pop"
                      style={{ "--d": "4.6s" } as React.CSSProperties}
                      filter="url(#sh)"
                    >
                      <g transform="rotate(-5 730 1340)">
                        <rect x="610" y="1270" width="250" height="140" rx="4" fill="#fff" />
                        <rect x="632" y="1292" width="140" height="15" fill="#211F1B" />
                        <rect x="632" y="1320" width="100" height="10" fill="#211F1B" fillOpacity=".4" />
                        <path d="M632 1348h5v40h-5zM644 1348h10v40h-10zM660 1348h5v40h-5zM672 1348h12v40h-12zM692 1348h5v40h-5zM704 1348h9v40h-9zM720 1348h5v40h-5zM732 1348h8v40h-8z" />
                      </g>
                    </g>
                    <g className="pop" style={{ "--d": "5.2s" } as React.CSSProperties}>
                      <circle cx="860" cy="790" r="46" fill="#C9FF00" stroke="#211F1B" strokeWidth="7" />
                      <path d="M838 790l16 18 30-38" className="ink" strokeWidth="8" />
                    </g>
                    <text
                      className="N fade"
                      style={{ "--d": "5.3s" } as React.CSSProperties}
                      x="540"
                      y="1500"
                      fontSize="70"
                      transform="rotate(-2 540 1500)"
                    >
                      handle with care
                    </text>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* SCENE 5: FROM OUR STUDIO TO YOU */}
                  <g className={`sc ${activeScene === 5 ? "on" : ""}`} id="s5">
                    <g transform="translate(0 48)">
                      <svg x="0" y="280" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.5s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="135"
                          fontSize="135"
                        >
                          FROM OUR
                        </text>
                      </svg>
                      <svg x="0" y="420" width="1080" height="200">
                        <text
                          className="H rise"
                          style={{ "--d": "0.62s", fill: "#211F1B" } as React.CSSProperties}
                          x="540"
                          y="135"
                          fontSize="135"
                        >
                          STUDIO TO YOU.
                        </text>
                      </svg>
                    </g>
                    <g className="fade" filter="url(#sh)">
                      <rect x="50" y="820" width="980" height="600" rx="28" fill="#EBE3D2" />
                    </g>
                    <rect
                      x="50"
                      y="820"
                      width="980"
                      height="600"
                      rx="28"
                      fill="none"
                      stroke="#211F1B"
                      strokeOpacity=".2"
                      strokeWidth="4"
                    />
                    <path
                      className="fade"
                      style={{ "--d": "0.5s" } as React.CSSProperties}
                      d="M610 850v540"
                      stroke="#211F1B"
                      strokeOpacity=".3"
                      strokeWidth="4"
                      strokeDasharray="14 12"
                    />
                    <text
                      className="N fade"
                      style={{ "--d": "0.7s", fillOpacity: 0.55 } as React.CSSProperties}
                      x="820"
                      y="905"
                      fontSize="58"
                    >
                      outgoing
                    </text>
                    <g filter="url(#sh)">
                      <g className="pop" style={{ "--d": "0.7s" } as React.CSSProperties}>
                        <use href="#pcl" x="90" y="880" width="200" height="153" />
                      </g>
                      <g className="pop" style={{ "--d": "0.9s" } as React.CSSProperties}>
                        <use href="#pcl" x="330" y="880" width="220" height="168" />
                      </g>
                    </g>
                    <g className="exit">
                      <rect className="streak" x="-20" y="1160" width="140" height="12" rx="6" fill="#C9FF00" />
                      <rect className="streak" x="10" y="1228" width="110" height="10" rx="5" fill="#C9FF00" />
                      <rect className="streak" x="-10" y="1296" width="130" height="12" rx="6" fill="#C9FF00" />
                      <g filter="url(#sh)">
                        <use href="#pcl" x="120" y="1100" width="340" height="260" />
                      </g>
                      <g className="pop" style={{ "--d": "1.2s" } as React.CSSProperties}>
                        <circle cx="440" cy="1120" r="34" fill="#C9FF00" stroke="#211F1B" strokeWidth="6" />
                        <path d="M424 1120l12 13 22-26" className="ink" strokeWidth="7" />
                      </g>
                    </g>
                    <g className="ink" strokeWidth="12">
                      <path
                        className="fade"
                        style={{ "--d": "2.2s" } as React.CSSProperties}
                        d="M660 1190l34 40-34 40"
                      />
                      <path
                        className="fade"
                        style={{ "--d": "2.4s" } as React.CSSProperties}
                        d="M740 1190l34 40-34 40"
                      />
                      <path
                        className="fade"
                        style={{ "--d": "2.6s" } as React.CSSProperties}
                        d="M820 1190l34 40-34 40"
                      />
                    </g>
                    <text
                      className="N fade"
                      style={{ "--d": "3.5s" } as React.CSSProperties}
                      x="540"
                      y="1490"
                      fontSize="84"
                    >
                      all set!
                    </text>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* SCENE 6: BRAND FINALE */}
                  <g className={`sc ${activeScene === 6 ? "on" : ""}`} id="s6">
                    <rect y="-100" width="1080" height="2100" fill="#FBF7EF" />
                    
                    {/* Brand Emblem */}
                    <g
                      className="pop"
                      style={{ "--d": "0.5s" } as React.CSSProperties}
                      transform="translate(540 560)"
                    >
                      <text
                        className="H"
                        x="0"
                        y="0"
                        fontSize="140"
                        style={{ fill: "#211F1B", letterSpacing: "4px" }}
                      >
                        CUSTOMWORKS
                      </text>
                      <text
                        className="N"
                        x="0"
                        y="80"
                        fontSize="68"
                        style={{ fill: "#777168" }}
                      >
                        studio &middot; made tangible
                      </text>
                    </g>

                    <rect
                      className="sx"
                      style={{ "--d": "1.9s" } as React.CSSProperties}
                      x="130"
                      y="980"
                      width="820"
                      height="64"
                      fill="#C9FF00"
                    />
                    <text
                      className="B up"
                      style={{ "--d": "1.3s" } as React.CSSProperties}
                      x="540"
                      y="970"
                      fontSize="44"
                    >
                      We turn &lsquo;Can You Make This?&rsquo;
                    </text>
                    <text
                      className="B up"
                      style={{ "--d": "1.9s" } as React.CSSProperties}
                      x="540"
                      y="1030"
                      fontSize="44"
                    >
                      into &lsquo;Where Did You Get That?&rsquo;
                    </text>

                    <g
                      className="up"
                      style={{ "--d": "2.8s" } as React.CSSProperties}
                      filter="url(#sh)"
                    >
                      <rect x="100" y="1150" width="880" height="270" rx="24" fill="#211F1B" />
                      <text
                        className="H"
                        x="540"
                        y="1265"
                        fontSize="100"
                        style={{ fill: "#C9FF00" }}
                      >
                        GOT AN IDEA?
                      </text>
                      <text
                        className="H"
                        x="540"
                        y="1370"
                        fontSize="100"
                        style={{ fill: "#F5EFE4" }}
                      >
                        LET&rsquo;S MAKE IT.
                      </text>
                    </g>
                    <text
                      className="B fade"
                      style={{ "--d": "3.5s" } as React.CSSProperties}
                      x="540"
                      y="1480"
                      fontSize="52"
                    >
                      customworks.in
                    </text>
                    <rect className="wipe" width="1080" height="1920" fill="#C9FF00" />
                  </g>

                  {/* Vignette Rim Overlay */}
                  <rect width="1080" height="1920" fill="url(#vg)" pointerEvents="none" />
                </svg>
              </div>
            </div>
          </div>

          {/* COLUMN 2: CYCLIC HAND-DRAWN FLOW OF THINGS (MINIMAL INFO) */}
          <div className="flex flex-col items-center lg:items-start relative">
            
            {/* Handwritten studio header note */}
            <div className="flex items-center gap-2 font-caveat text-xl sm:text-2xl text-[#211F1B] mb-6 select-none">
              <span>an ongoing studio cycle</span>
              <svg viewBox="0 0 45 24" fill="none" className="w-8 h-4 text-[#211F1B] overflow-visible">
                <path
                  d="M 2 18 C 16 18, 28 10, 40 4 M 30 2 L 42 4 L 38 14"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* The 4 Cyclic Nodes Connected by Hand-Drawn Sketched Arrows */}
            <div className="w-full max-w-[420px] flex flex-col gap-2 relative">
              {CYCLE_STEPS.map((step, idx) => {
                const isActive = activeCycleIndex === idx;

                return (
                  <React.Fragment key={step.id}>
                    {/* Node Row */}
                    <div
                      onClick={() => jumpToStep(step)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          jumpToStep(step);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-pressed={isActive}
                      className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all duration-300 cursor-pointer select-none text-left focus-visible:outline-2 focus-visible:outline-[#211F1B] ${
                        isActive
                          ? "bg-[#FBF7EF] border-2 border-[#211F1B] shadow-[0_8px_24px_rgba(33,31,27,0.06)]"
                          : "bg-transparent hover:bg-[#FBF7EF]/60 border border-transparent hover:border-[#DCD2C3]"
                      }`}
                    >
                      {/* Step Number Tag */}
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded transition-colors shrink-0 ${
                          isActive
                            ? "bg-[#C9FF00] text-[#211F1B] ring-1 ring-[#211F1B]/15"
                            : "bg-[#E8DDCC] text-[#777168]"
                        }`}
                      >
                        {step.number}
                      </span>

                      {/* Title & Minimal Info */}
                      <div className="overflow-hidden">
                        <h3 className="font-anton uppercase tracking-wide text-lg sm:text-xl text-[#211F1B] leading-tight">
                          {step.title}
                        </h3>
                        <p className="font-dm-sans text-xs text-[#777168] truncate mt-0.5">
                          {step.tagline}
                        </p>
                      </div>

                      {/* Active indicator dot */}
                      {isActive && (
                        <div className="ml-auto w-2 h-2 rounded-full bg-[#C9FF00] ring-4 ring-[#C9FF00]/25 shrink-0" />
                      )}
                    </div>

                    {/* Sketched Hand-Drawn Arrow Between Steps (1->2, 2->3, 3->4) */}
                    {idx < CYCLE_STEPS.length - 1 && (
                      <div className="pl-6 py-0.5 flex items-center">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-5 h-5 text-[#211F1B]/60 overflow-visible"
                          aria-hidden="true"
                        >
                          <path
                            d="M 12 2 C 14 8, 10 14, 12 20 M 8 16 L 12 21 L 16 16"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Hand-Drawn Sketched Return Loop (From Step 4 back to Step 1) */}
              <div className="mt-4 pt-3 border-t border-[#DCD2C3]/60 flex items-center justify-between text-xs text-[#777168]">
                <div className="flex items-center gap-2 font-caveat text-base sm:text-lg text-[#211F1B]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-5 h-5 text-[#211F1B] shrink-0 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 4 14 C 4 7, 10 3, 17 4 M 17 4 L 12 2 M 17 4 L 13 8"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>and the cycle loops for every new idea :)</span>
                </div>

                <span className="font-mono text-[10px] text-[#777168]/70">
                  CONTINUOUS LOOP
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
