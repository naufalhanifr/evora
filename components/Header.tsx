"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mailto, nav } from "@/content/site";

export function Logo({ onAccent = false }: { onAccent?: boolean }) {
  return (
    <Link href="/" aria-label="Evora, home" className="flex items-center gap-[7px] lg:gap-[9px]">
      <span className={`size-[13px] transition-colors duration-200 ease-out lg:size-[18px] ${onAccent ? "bg-ink" : "bg-accent"}`} />
      <span className="text-[24px] leading-6 font-bold tracking-[-0.02em] lg:text-[32px] lg:leading-8">Evora</span>
    </Link>
  );
}

type Tone = "light" | "dark" | "accent";
// Header theme per section (DS v1.7 Header set): light = paper/beige, dark = About (ink),
// accent = Contact (orange). CTAs reuse the Button primary variants (ui.tsx).
const TONE = {
  light: { text: "text-ink", cta: "bg-ink text-white hover:bg-accent hover:text-ink" },
  dark: { text: "text-paper", cta: "bg-accent text-ink hover:bg-accent-hover" },
  accent: { text: "text-ink", cta: "border border-ink bg-ink text-white hover:bg-accent hover:text-ink" },
};
const ids = nav.map((n) => n.href.split("#")[1]);

export function Header() {
  const path = usePathname();
  const [tone, setTone] = useState<Tone>("light");
  const [active, setActive] = useState<string>();
  const [bar, setBar] = useState({ x: 0, y: 0, w: 0 });
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);

  // Transparent bar (Brief 11): the theme follows the section under the bar's middle line, so text
  // stays ink on paper/beige/accent or paper on ink. Scrollspy (home only): a link is active while
  // 40% of the viewport lies between its section's top and the next linked section's top, so
  // Services also covers Why Evora; Dribbble ends at its own bottom, leaving Contact and the footer
  // without one. One rAF-throttled scroll read of a handful of rects.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = (barRef.current?.offsetHeight ?? 0) / 2;
      const under = [...document.querySelectorAll("section.bg-ink, section.bg-accent, footer.bg-ink")].find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      });
      setTone(!under ? "light" : under.classList.contains("bg-accent") ? "accent" : "dark");
      const mid = innerHeight * 0.4;
      const r = ids.map((id) => document.getElementById(id!)?.getBoundingClientRect());
      setActive(path === "/" ? ids.find((_, i) => {
        const end = i < ids.length - 1 ? r[i + 1]?.top : r[i]?.bottom;
        return r[i] && end !== undefined && r[i]!.top <= mid && end > mid;
      }) : undefined);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [path]);

  // Active indicator (DS Link nav active): 2px bar, 4px under the label, label colour; one bar
  // moved with transform only (translate + scaleX).
  useEffect(() => {
    const measure = () => {
      const a = navRef.current?.querySelector<HTMLElement>('[aria-current="location"]');
      // label box sits inside px-3 / py-3.5 (12 / 14 px)
      if (a) setBar({ x: a.offsetLeft + 12, y: a.offsetTop + a.offsetHeight - 14 + 4, w: a.offsetWidth - 24 });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')?.focus();
    };
    // The menu is lg:hidden; without this a menu left open stays "open" (paper bar) after widening to desktop.
    const wide = matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const t = TONE[open ? "light" : tone];
  // transform-gpu: own GPU layer, so 3D-rotated content (Evo head turn, tilted tiles) cannot paint through it in Safari.
  // Transparent by request (Brief 11); a light blur keeps the links legible over images passing under.
  return (
    <header ref={barRef} className={`sticky top-0 z-50 transform-gpu border-b transition-colors duration-200 ease-out motion-reduce:**:transition-none motion-reduce:transition-none ${t.text} ${open ? "border-line bg-paper" : "border-transparent backdrop-blur-[6px]"}`}>
      <div className="wrap flex items-center justify-between py-1.5 lg:py-[18px]">
        <Logo onAccent={!open && tone === "accent"} />
        <nav ref={navRef} aria-label="Main" className="relative hidden items-center gap-2 lg:flex">
          {nav.map((n, i) => (
            <Link key={n.href} href={n.href} aria-current={active === ids[i] ? "location" : undefined} className="press t-meta px-3 py-3.5 hover:underline aria-[current=location]:no-underline">
              {n.label}
            </Link>
          ))}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-0.5 w-px origin-left bg-current transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `translate(${bar.x}px, ${bar.y}px) scaleX(${bar.w})`, opacity: active ? 1 : 0 }}
          />
          <a href={mailto()} data-magnetic className={`press t-label inline-flex h-12 items-center rounded-[2px] px-6 ${t.cta}`}>
            Start a project
          </a>
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className="press t-label-sm inline-flex h-10 items-center rounded-[2px] border border-current px-4 hover:bg-current/10 lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        // Overlay below the bar, not in flow: opening it must not move the page, or an anchor target
        // measured with the menu open is off by the menu height once it closes (Brief 10, DevOps).
        <div id="mobile-menu" ref={menuRef} className="wrap absolute inset-x-0 top-full flex flex-col border-b border-line bg-paper pb-6 lg:hidden">
          {nav.map((n, i) => (
            <Link key={n.href} href={n.href} aria-current={active === ids[i] ? "location" : undefined} onClick={() => setOpen(false)} className="press t-heading border-t border-line py-3 aria-[current=location]:text-accent-text">
              {n.label}
            </Link>
          ))}
          <a href={mailto()} className="press t-label mt-4 inline-flex h-12 items-center justify-center rounded-[2px] bg-ink px-6 text-white">
            Start a project
          </a>
        </div>
      )}
    </header>
  );
}
