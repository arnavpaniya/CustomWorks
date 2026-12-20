"use client";

import { useEffect, useRef } from "react";

// A velvet ribbon tied across a gift card's picture, with a bow.
// The pictures are cut from a real photo (public/images/christmas/ribbon-*.webp):
// a seamless band that repeats across the card (with the real band from around
// the bow in the middle), the bow, and its tails on a
// separate layer so they can swing on their own.
// It reacts to the cursor: the bow turns in 3D towards it on a spring (the tails
// swing a beat behind). It listens on the closest
// .cw-xmas-gift card. Motion is skipped if the visitor asks for reduced motion.
export default function GiftRibbon() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const card = root?.closest<HTMLElement>(".cw-xmas-gift");
    if (!root || !card) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let flex = 0, flexV = 0, tail = 0, tailV = 0;
    let flexT = 0;
    let frame = 0, last = 0, running = false;
    const set = (k: string, v: string) => root.style.setProperty(k, v);

    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const spring = (x: number, v: number, t: number, k: number, d: number) => {
        const a = k * (t - x) - d * v;
        const nv = v + a * dt;
        return [x + nv * dt, nv];
      };
      [flex, flexV] = spring(flex, flexV, flexT, 80, 13);
      [tail, tailV] = spring(tail, tailV, flex * 0.35, 45, 7.5);

      set("--bow-flex", `${flex.toFixed(2)}deg`);
      set("--tail-rot", `${(-tail).toFixed(2)}deg`);

      const still =
        Math.abs(flexT - flex) + Math.abs(flexV) + Math.abs(flex * 0.35 - tail) + Math.abs(tailV) < 0.01;
      if (still) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(step);
    };
    const kick = () => {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      const bow = root.querySelector<HTMLElement>(".cw-ribbon-bow")?.getBoundingClientRect();
      if (bow) {
        const cx = bow.left + bow.width / 2;
        const cy = bow.top + bow.height * 0.45;
        const dx = (e.clientX - cx) / r.width;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const near = Math.max(0, 1 - dist / 130);
        // turn to face the cursor, and get nudged when it comes close
        flexT = Math.max(-18, Math.min(18, dx * 34 - Math.sign(dx || 1) * near * 8));
      }
      kick();
    };
    const onLeave = () => {
      flexT = 0;
      kick();
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className="cw-ribbon" aria-hidden="true">
      <span className="cw-ribbon-clip">
        <span className="cw-ribbon-band" />
      </span>
      <span className="cw-ribbon-bow">
        <span className="cw-ribbon-tails" />
        <span className="cw-ribbon-body" />
      </span>
    </div>
  );
}
