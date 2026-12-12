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
        if (attr === "data-reveal" && (el.parentElement?.closest("[data-reveal]") || el.closest("[data-card]"))) return;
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

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
          // Longest reveal is 6 × 80 ms stagger + 400 ms; then hand transitions back to hover/press.
          window.setTimeout(() => e.target.setAttribute("data-done", ""), 1000);
        }),
      { threshold: [0.3] },
    );
    document.querySelectorAll(TRIGGERS).forEach((el) => !el.hasAttribute("data-in") && io.observe(el));
    const revert = interactions(fold);
    return () => {
      io.disconnect();
      revert();
    };
  }, [path]);
  return null;
}
