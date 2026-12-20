"use client";

import { useEffect, useRef } from "react";
import { isChristmasThemeOn } from "@/lib/christmas";

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
};

// Gentle falling snow over the whole site while the Christmas theme is on.
// Clicks pass straight through it, it pauses when the tab is hidden, and it is
// skipped for visitors who have asked their device to reduce motion.
export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isChristmasThemeOn() || reduceMotion) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    const makeFlake = (anywhere: boolean): Flake => {
      const r = 0.9 + Math.random() * 1.9;
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -10,
        r,
        speed: 14 + r * 10 + Math.random() * 10,
        drift: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.4,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 768 ? 32 : 70;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      // Soft white flakes with a faint evergreen edge so they still show on the white background.
      ctx.fillStyle = "#FFFFFF";
      ctx.shadowColor = "rgba(18, 58, 42, 0.3)";
      ctx.shadowBlur = 2.5;
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.8;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y > height + 10) Object.assign(f, makeFlake(false));
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    frame = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Hidden outside the Christmas season by the .cw-xmas-only rule in globals.css.
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="cw-xmas-only fixed inset-0 z-[45] pointer-events-none"
    />
  );
}
