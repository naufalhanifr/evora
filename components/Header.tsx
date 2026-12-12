"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { mailto, nav } from "@/content/site";

export function Logo() {
  return (
    <Link href="/" aria-label="Evora, home" className="flex items-center gap-[7px] lg:gap-[9px]">
      <span className="size-[13px] bg-accent lg:size-[18px]" />
      <span className="text-[24px] leading-6 font-bold tracking-[-0.02em] lg:text-[32px] lg:leading-8">Evora</span>
    </Link>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 border-b bg-paper transition-colors duration-200 ${scrolled || open ? "border-line" : "border-transparent"}`}>
      <div className="wrap flex items-center justify-between py-1.5 lg:py-[18px]">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-2 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="press t-meta px-3 py-3.5 hover:underline">
              {n.label}
            </Link>
          ))}
          <a href={mailto()} data-magnetic className="press t-label inline-flex h-12 items-center rounded-[2px] bg-ink px-6 text-white hover:bg-accent hover:text-ink">
            Start a project
          </a>
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className="press t-label-sm inline-flex h-10 items-center rounded-[2px] border border-ink px-4 hover:bg-beige lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div id="mobile-menu" ref={menuRef} className="wrap flex flex-col pb-6 lg:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="press t-heading border-t border-line py-3">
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
