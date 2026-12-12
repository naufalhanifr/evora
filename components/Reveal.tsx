"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { interactions } from "./interactions";

const TRIGGERS = "[data-reveal],[data-letters],[data-line],[data-cover]";
// Generic scroll reveals, tagged here so every section animates without per-page markup.
// Cards ([data-card]) and their contents are left to GSAP (interactions.ts).
const REVEAL = "main li, main p, main dl > div, main a.group, footer .wrap > div:first-child > div";
const LINES = 'main [class~="border-t"], main [class~="border-t-2"], footer [class~="border-t"]';

// Tags content below the fold, then marks it [data-in] once 30 % visible; CSS does the motion.
// Content already on screen is left alone (no flash), and without JS nothing is tagged or hidden.
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const fold = window.innerHeight;
    const below = (el: Element) => el.getBoundingClientRect().top > fold && !el.closest("#top");
    const tag = (sel: string, attr: string) =>
      document.querySelectorAll(sel).forEach((el) => {
        if (!below(el) || el.hasAttribute(attr)) return;
        // Skip anything inside a block that already reveals as a whole.
        // [data-no-reveal]: blocks with their own motion (Dribbble rows slide copies in sideways, so a
        // tile would enter view still hidden, Brief 13).
        if (attr === "data-reveal" && (el.parentElement?.closest("[data-reveal]") || el.closest("[data-card],[data-no-reveal]"))) return;
        el.setAttribute(attr, "");
        const i = [...(el.parentElement?.children ?? [])].indexOf(el);
        if (!(el as HTMLElement).style.getPropertyValue("--i")) (el as HTMLElement).style.setProperty("--i", String(Math.min(i, 6)));
      });

    // Section titles: wrap each word so GSAP can scrub them in (interactions.ts). Only safe for text-only h2s:
    // it rewrites textContent, so markup or React-managed children inside would be lost.
    document.querySelectorAll("main h2").forEach((h) => {
      if (!below(h) || h.hasAttribute("data-words") || h.children.length) return;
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
    });
    tag(LINES, "data-line");
    tag(REVEAL, "data-reveal");

    // In at 30 % visible; out only once fully gone below the bottom edge (scrolling up), so the two
    // lines never meet and a scroll resting on one cannot toggle it. Leaving through the top changes nothing.
    const done = new Map<Element, number>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const el = e.target;
          clearTimeout(done.get(el));
          if (e.isIntersecting && e.intersectionRatio >= 0.3) {
            el.setAttribute("data-in", "");
            // Longest reveal is 6 × 80 ms stagger + 400 ms; then hand transitions back to hover/press.
            done.set(el, window.setTimeout(() => el.setAttribute("data-done", ""), 1000));
          } else if (!e.isIntersecting && e.boundingClientRect.top > 0 && el.hasAttribute("data-in")) {
            el.removeAttribute("data-done");
            el.removeAttribute("data-in");
          }
        }),
      { threshold: [0, 0.3] },
    );
    document.querySelectorAll(TRIGGERS).forEach((el) => io.observe(el));
    const revert = interactions(fold);
    return () => {
      io.disconnect();
      done.forEach((t) => clearTimeout(t));
      revert();
    };
  }, [path]);
  return null;
}
