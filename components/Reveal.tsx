"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { interactions } from "./interactions";

const TRIGGERS = "[data-reveal],[data-letters],[data-line],[data-cover],[data-words]";
// Generic scroll reveals, tagged here so every section animates without per-page markup.
// Cards come first, so their contents are skipped (a card reveals as a whole).
const REVEAL = "main [data-card], main li, main p, main dl > div, main a.group, footer .wrap > div:first-child > div";
const LINES = 'main [class~="border-t"], main [class~="border-t-2"], footer [class~="border-t"]';

// One reveal system for the whole site (Brief 14): ScrollTrigger decides, CSS does the motion.
// [data-in] is set once an element is 15 % inside the viewport from either edge and removed only once
// it is fully off screen, so it plays again each time it comes back, from the side it comes back
// from ([data-above] = it left through the top, so it re-enters from above while scrolling up).
// The gap between the two lines is the hysteresis: a scroll resting near one cannot toggle it.
// Heroes (#top, .hero-in*) load once and are never tagged; tagged content already on screen at load starts
// revealed (no flash); without JS nothing is tagged or hidden.
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const fold = window.innerHeight;
    const shown = (el: Element) => el.getBoundingClientRect().top < fold;
    const tag = (sel: string, attr: string) =>
      document.querySelectorAll(sel).forEach((el) => {
        // Page heroes load once (#top, and .hero-in* load keyframes such as the 404 page).
        if (el.closest('#top,[data-no-reveal],[class*="hero-in"]') || el.hasAttribute(attr)) return;
        // Skip anything inside a block that already reveals as a whole.
        if (attr === "data-reveal" && el.parentElement?.closest("[data-reveal]")) return;
        el.setAttribute(attr, "");
        if (shown(el)) {
          el.setAttribute("data-in", "");
          el.setAttribute("data-done", "");
        }
        const i = [...(el.parentElement?.children ?? [])].indexOf(el);
        if (!(el as HTMLElement).style.getPropertyValue("--i")) (el as HTMLElement).style.setProperty("--i", String(Math.min(i, 6)));
      });

    // Section titles: wrap each word so CSS can stagger them in. Only safe for text-only h2s:
    // it rewrites textContent, so markup or React-managed children inside would be lost.
    document.querySelectorAll("main h2").forEach((h) => {
      if (h.closest("#top") || h.hasAttribute("data-words") || h.children.length) return;
      const words = (h.textContent ?? "").split(" ");
      h.textContent = "";
      words.forEach((w, i) => {
        const s = document.createElement("span");
        s.className = "w";
        s.style.setProperty("--i", String(i));
        s.textContent = w;
        h.append(s, i < words.length - 1 ? " " : "");
      });
      h.setAttribute("data-words", "");
      if (shown(h)) h.setAttribute("data-in", "");
    });
    tag(LINES, "data-line");
    tag(REVEAL, "data-reveal");

    const done = new Map<Element, number>();
    const triggers: ScrollTrigger[] = [];
    document.querySelectorAll(TRIGGERS).forEach((el) => {
      const st: { inner?: ScrollTrigger; outer?: ScrollTrigger } = {}; // onToggle can fire inside create()
      const sync = () => {
        const { inner, outer } = st;
        if (!inner || !outer) return;
        clearTimeout(done.get(el));
        // Fully off screen always hides, even where the in-zone still counts as active.
        if (!outer.isActive) {
          el.removeAttribute("data-in");
          el.removeAttribute("data-done");
          el.toggleAttribute("data-above", outer.progress === 1);
        } else if (inner.isActive && !el.hasAttribute("data-in")) {
          el.setAttribute("data-in", "");
          // Longest reveal is 6 × 80 ms stagger + 400 ms; then hand transitions back to hover/press.
          done.set(el, window.setTimeout(() => el.setAttribute("data-done", ""), 1000));
        }
      };
      // In-lines 15 % inside the viewport. Start is capped just before the page's last scroll position
      // (10 % of the viewport), so content at the very end still reaches it; content at the top
      // starts already inside.
      const lines = () => {
        const y = el.getBoundingClientRect().top + scrollY;
        const start = Math.min(y - innerHeight * 0.85, ScrollTrigger.maxScroll(window) - innerHeight * 0.1);
        return [start, Math.max(start + 1, y + (el as HTMLElement).offsetHeight - innerHeight * 0.15)];
      };
      st.inner = ScrollTrigger.create({ trigger: el, start: () => lines()[0], end: () => lines()[1], onToggle: sync });
      // onLeave/onLeaveBack also fire when a jump (anchor, Back to top) skips the whole zone, which
      // onToggle does not, so content jumped over still waits on the side it will come back from.
      st.outer = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: sync, onLeave: sync, onLeaveBack: sync });
      triggers.push(st.inner, st.outer);
      sync();
    });
    const revert = interactions();
    return () => {
      triggers.forEach((t) => t.kill());
      done.forEach((t) => clearTimeout(t));
      revert();
    };
  }, [path]);
  return null;
}
