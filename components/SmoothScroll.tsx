"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { nativeWheel } from "./nativeWheel";

// Smooth scroll (user request, an exception to the DS "no scroll-jacking" rule). Lenis moves the
// native scroll position, so Motion's useScroll keeps reading window scroll; ScrollTrigger is
// updated from Lenis and both run on GSAP's one ticker. Reduced motion: no Lenis at all.
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    // Brief 7: macOS trackpads and mice already scroll with OS inertia; smoothing on top only adds
    // lag, so wheel stays native there (Lenis still drives anchors and syncs ScrollTrigger).
    // Elsewhere notched wheels get a short smoothing; touch is always native.
    const lenis = new Lenis({
      lerp: 0.25,
      smoothWheel: !nativeWheel(),
      wheelMultiplier: 1,
      syncTouch: false,
      anchors: true,
      stopInertiaOnNavigate: true,
      // The key-screen lightbox scrolls natively.
      prevent: (node) => node.nodeName === "DIALOG",
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);
  return null;
}
