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
  // Reload keeps the scroll position. Browsers restore it themselves, but Safari can restore after
  // scroll scripts start and end up at the top (Brief 10), so on a reload that is still at the top
  // once the page has loaded, put it back. Skipped for #hash URLs, where the anchor wins.
  useEffect(() => {
    // Storage can throw (blocked in some private modes); scroll restore is optional, never fatal.
    const store = (v?: string) => {
      try {
        const k = `scroll:${location.pathname}`;
        return v === undefined ? sessionStorage.getItem(k) : (sessionStorage.setItem(k, v), v);
      } catch { return null; }
    };
    const save = () => store(String(Math.round(scrollY)));
    window.addEventListener("pagehide", save);
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const saved = Number(store());
    let t: number | undefined;
    const restore = () => { t = window.setTimeout(() => scrollY < 10 && window.scrollTo(0, saved), 100); };
    if (nav?.type === "reload" && saved > 0 && !location.hash) {
      if (document.readyState === "complete") restore();
      else window.addEventListener("load", restore, { once: true });
    }
    return () => {
      window.removeEventListener("pagehide", save);
      window.removeEventListener("load", restore);
      clearTimeout(t);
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
