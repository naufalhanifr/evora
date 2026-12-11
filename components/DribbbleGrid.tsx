"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { shots } from "@/content/site";

// Column order from Figma: rows read left to right (01 02 03 / 04 05 06 / 07 08 09).
const columns = [0, 1, 2].map((c) => shots.filter((_, i) => i % 3 === c));

export function DribbbleGrid() {
  const grid = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    // Scroll-linked shrink, no pin (vault 05 §5). Reduced motion: rest at the end scale.
    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (ctx) => {
        const { desktop, reduce } = ctx.conditions as Record<string, boolean>;
        const end = desktop ? 0.5 : 0.78;
        if (reduce) {
          gsap.set(grid.current, { scale: window.innerWidth >= 1024 ? 0.5 : 0.78, transformOrigin: "50% 0%" });
          return;
        }
        const st = { trigger: grid.current, start: "top bottom", end: desktop ? "bottom top" : "top top", scrub: true };
        gsap.fromTo(grid.current, { scale: 1 }, { scale: end, ease: "power2.out", transformOrigin: "50% 50%", transformPerspective: 1200, scrollTrigger: st });
        if (desktop) gsap.fromTo(mid.current, { y: -340 }, { y: 10, ease: "power2.out", scrollTrigger: st });
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <div ref={grid} className="flex items-start gap-3 lg:gap-8">
      {columns.map((col, c) => (
        <div key={c} ref={c === 1 ? mid : undefined} className={`flex min-w-0 flex-1 flex-col gap-3 lg:gap-8 ${c === 1 ? "pt-3 lg:pt-10" : ""}`}>
          {col.map((s) => (
            <a
              key={s.href}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[4/3] overflow-hidden shadow-sm transition-transform duration-200 ease-out hover:-translate-y-0.5 focus-visible:-translate-y-0.5 lg:shadow-md motion-reduce:transition-none"
            >
              <Image src={s.src} alt={`${s.title}, Dribbble shot`} fill sizes="(min-width: 1024px) 459px, 33vw" className="object-cover" />
              <span aria-hidden="true" className="t-meta absolute inset-x-0 bottom-0 hidden translate-y-2 bg-ink px-3 py-2 text-white opacity-0 transition duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 lg:block">
                {s.title}
              </span>
              <span className="sr-only"> (opens Dribbble in a new tab)</span>
            </a>
          ))}
        </div>
      ))}
    </div>
  );
}
