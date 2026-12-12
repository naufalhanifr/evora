"use client";

import { gsap } from "gsap";
import { useScroll, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { nativeWheel } from "./nativeWheel";

// Scroll-linked drift (Motion's scroll hooks; the transform is written straight to the node,
// which skips the ~40 kB motion component). The outer div is measured, the inner one moves,
// so the measurement never includes its own transform. Transform only: no layout shift.
// Reduced motion is handled in CSS ([data-parallax]), so server and client markup match.
// `from`/`to` are px of travel while the block crosses the viewport; `zoom` overscales an image
// inside an overflow-hidden frame (the only zoom, kept under reduced motion) so its edges never
// show: 1.25 leaves ≥ 25 px per side on a 200 px frame, more than the 24 px zoom travel.
export function Parallax({ children, className = "", zoom, from = zoom ? 24 : 40, to = -from, exit, enter }: {
  children: ReactNode; className?: string; from?: number; to?: number; zoom?: boolean;
  /** Hero: travel only while the block scrolls out of the top. */
  exit?: boolean;
  /** Page-end blocks (footer): travel finishes when the block's bottom reaches the viewport bottom. */
  enter?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: exit ? ["start start", "end start"] : enter ? ["start end", "end end"] : ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [from, to]);
  // Where Lenis smooths the wheel, follow scroll directly (a second smoothing felt heavy, Brief 7).
  // Where the wheel is native (macOS), Safari can paint the scroll a frame before this JS runs, so a
  // short ease (power3, no overshoot: zoom travel stays inside its margin) hides that judder. The
  // ease only exists on that path, so Lenis platforms do no extra work per frame.
  useEffect(() => {
    const set = (v: number) => {
      if (inner.current) inner.current.style.translate = `0 ${v}px`;
    };
    const p = { v: y.get() };
    set(p.v);
    const follow = nativeWheel() ? gsap.quickTo(p, "v", { duration: 0.25, ease: "power3.out", onUpdate: () => set(p.v) }) : set;
    const off = y.on("change", follow);
    return () => {
      off();
      gsap.killTweensOf(p);
    };
  }, [y]);
  return (
    <div ref={ref} className={className}>
      <div ref={inner} data-parallax className={`will-change-[translate] ${zoom ? "absolute inset-0 scale-[1.25]" : "h-full"}`}>
        {children}
      </div>
    </div>
  );
}
