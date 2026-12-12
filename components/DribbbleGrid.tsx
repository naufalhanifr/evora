"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { shots } from "@/content/site";

// Rows read left to right like Figma (01 02 03 / 04 05 06 / 07 08 09). Each row repeats its three
// shots so it can drift sideways with scroll and wrap without ever showing an empty edge.
const rows = [0, 1, 2].map((r) => shots.slice(r * 3, r * 3 + 3));
const SPEED = [0.35, -0.35, 0.35]; // px of drift per px scrolled; middle row runs the other way
const START = [0, -0.5, -0.25]; // fraction of one period, so the rows do not line up

export function DribbbleGrid() {
  const grid = useRef<HTMLDivElement>(null);
  // Copies per row: just enough for viewport + one period (Brief 12). Safari tiles a moving layer;
  // the old fixed 4 copies made each row ~11.7k device px wide at 1440@2x, past the 8192 px texture
  // limit, and tiles entering view could paint late or be dropped. 2 covers ≤1473 px before JS.
  const [copies, setCopies] = useState(2);

  // Measured on resize, motion or not (reduced motion rows sit at 0 and still need to fill the width).
  useEffect(() => {
    const fit = () => {
      const kids = grid.current?.querySelector("[data-row]")?.children as HTMLCollectionOf<HTMLElement> | undefined;
      if (!kids?.[3]) return;
      setCopies(Math.max(2, Math.ceil(innerWidth / (kids[3].offsetLeft - kids[0].offsetLeft)) + 1));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(grid.current!);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    // Reduced motion: none of this runs; rows sit at 0 (the originals).
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        // Rows drift sideways, alternating direction, tied to scroll position: faster scroll, faster
        // drift. quickTo eases each row toward its target; the drawn x wraps by one period (3 shots).
        const els = gsap.utils.toArray<HTMLElement>("[data-row]", grid.current);
        let period = 0;
        const wrap = (x: number) => gsap.utils.wrap(-period, 0, x);
        const pos = els.map(() => ({ x: 0 }));
        const to = els.map((el, i) =>
          gsap.quickTo(pos[i], "x", { duration: 0.8, ease: "power3.out", onUpdate: () => { el.style.transform = `translate3d(${wrap(pos[i].x)}px,0,0)`; } }),
        );
        const target = (scroll: number, i: number) => scroll * SPEED[i] + START[i] * period;
        ScrollTrigger.create({
          trigger: grid.current, start: "top bottom", end: "bottom top",
          onRefresh: (self) => {
            const kids = els[0].children as HTMLCollectionOf<HTMLElement>;
            period = kids[3].offsetLeft - kids[0].offsetLeft;
            to.forEach((q, i) => q(target(self.scroll(), i), target(self.scroll(), i))); // jump, no glide on load
          },
          onUpdate: (self) => to.forEach((q, i) => q(target(self.scroll(), i))),
        });
        return () => els.forEach((el) => (el.style.transform = ""));
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <div ref={grid} data-no-reveal className="@container flex flex-col gap-3 lg:gap-8">
      {rows.map((row, r) => (
        <div key={r} data-row className="flex w-max gap-3 lg:gap-8">
          {Array.from({ length: copies }, (_, c) =>
            row.map((s) => (
              <a
                key={`${c}-${s.href}`}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                // Repeats are decoration for the wrap: hidden from screen readers and the tab order.
                {...(c > 0 ? { "aria-hidden": true, tabIndex: -1 } : {})}
                className="press group relative block aspect-[4/3] w-[calc((100cqw-24px)/3)] shrink-0 overflow-hidden shadow-sm hover:-translate-y-0.5 focus-visible:-translate-y-0.5 lg:w-[min(calc((100cqw-64px)/3),459px)] lg:shadow-md motion-reduce:!translate-none"
              >
                {/* Eager + sync decode (Brief 12): the rows move under the visitor, so a copy can enter view
                    at any moment. Lazy would start the fetch only then, and Safari repaints async-decoded
                    images empty until decode finishes; 9 unique files, shared by all copies. */}
                <Image src={s.src} alt={c > 0 ? "" : `${s.title}, Dribbble shot`} fill sizes="(min-width: 1024px) 459px, 33vw" loading="eager" decoding="sync" fetchPriority="low" className="object-cover" />
                <span aria-hidden="true" className="t-meta absolute inset-x-0 bottom-0 hidden translate-y-2 bg-ink px-3 py-2 text-white opacity-0 transition duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 lg:block">
                  {s.title}
                </span>
                {c === 0 && <span className="sr-only"> (opens Dribbble in a new tab)</span>}
              </a>
            )),
          )}
        </div>
      ))}
    </div>
  );
}
