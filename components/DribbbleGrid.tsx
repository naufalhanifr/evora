"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { shots } from "@/content/site";

// Rows read left to right like Figma (01 02 03 / 04 05 06 / 07 08 09). Each row repeats its three
// shots so it can drift sideways with scroll and wrap without ever showing an empty edge.
const rows = [0, 1, 2].map((r) => shots.slice(r * 3, r * 3 + 3));
const COPIES = 4; // covers viewports up to ~4400 px wide (ultrawide) at the 459 px shot cap
const SPEED = [0.35, -0.35, 0.35]; // px of drift per px scrolled; middle row runs the other way
const START = [0, -0.5, -0.25]; // fraction of one period, so the rows do not line up

export function DribbbleGrid() {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    // Reduced motion: none of this runs; rows sit at 0 (the originals) and the grid at scale 1.
    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { desktop } = ctx.conditions as Record<string, boolean>;
        // Enters zoomed in and settles at its own size, never smaller (Brief 5). Origin top, so the
        // zoom never reaches over the title.
        gsap.fromTo(grid.current, { scale: desktop ? 1.3 : 1.15 }, {
          scale: 1, ease: "none", transformOrigin: "50% 0%",
          scrollTrigger: { trigger: grid.current, start: "top bottom", end: "top 30%", scrub: 0.6 },
        });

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
    <div ref={grid} className="@container flex flex-col gap-3 will-change-transform lg:gap-8">
      {rows.map((row, r) => (
        <div key={r} data-row className="flex w-max gap-3 will-change-transform lg:gap-8">
          {Array.from({ length: COPIES }, (_, c) =>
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
                <Image src={s.src} alt={c > 0 ? "" : `${s.title}, Dribbble shot`} fill sizes="(min-width: 1024px) 459px, 33vw" className="object-cover" />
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
