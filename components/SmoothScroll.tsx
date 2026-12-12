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
  // Reload opens at the hero (Brief 11); Back/Forward still return to where the visitor was.
  // Browsers decide from the mode the entry had when the page was left, so it is "manual" from
  // pagehide (reload, close) and the head script in layout.tsx, and "auto" again once loaded or
  // restored from the back/forward cache (no load event there).
  useEffect(() => {
    const manual = (e: PageTransitionEvent) => !e.persisted && (history.scrollRestoration = "manual");
    const auto = () => requestAnimationFrame(() => (history.scrollRestoration = "auto"));
    const shown = (e: PageTransitionEvent) => e.persisted && auto();
    if (document.readyState === "complete") auto();
    else window.addEventListener("load", auto, { once: true });
    window.addEventListener("pagehide", manual);
    window.addEventListener("pageshow", shown);
    return () => {
      window.removeEventListener("load", auto);
      window.removeEventListener("pagehide", manual);
      window.removeEventListener("pageshow", shown);
    };
  }, []);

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
