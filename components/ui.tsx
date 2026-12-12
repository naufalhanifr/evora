import Image from "next/image";
import type { ReactNode } from "react";
import { comingSoon, type Service } from "@/content/site";
import { ArrowRight, ArrowUpRight, Lock } from "./icons";
import Link from "next/link";
import { Parallax } from "./Parallax";

type Tone = "light" | "dark" | "accent";

export function SectionHead({ n, name, page, tone = "light" }: { n: string; name: string; page: string; tone?: Tone }) {
  // On orange, muted text fails contrast (2:1), so ink is used there.
  const c = tone === "dark" ? "border-line text-line" : tone === "accent" ? "border-ink text-ink" : "border-muted text-muted";
  return (
    <div className={`t-meta flex h-10 items-start gap-4 border-t py-4 !leading-[1.5] lg:gap-8 ${c}`}>
      <p className="w-10 shrink-0 lg:w-20">{n}</p>
      <p className="min-w-0 flex-1">{name}</p>
      <p className="shrink-0">Evora / {page}</p>
    </div>
  );
}

export function Section({ id, className = "", children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={className}>
      <div className="wrap pb-12 lg:pb-16">{children}</div>
    </section>
  );
}

// DS Link type=link. Hover colour only on light backgrounds (onAccent skips it).
// Up-right arrow on hover/focus: flies out top-right while a copy slides in from bottom-left
// (200 ms, DS fast). Clipped by its own box, so nothing shifts. Needs `group` on the link.
// Reduced motion: no movement (DS: colour change only).
const slide = "transition-transform duration-200 ease-out";
export function ArrowOut({ size = 20 }: { size?: number }) {
  return (
    <span className="relative inline-flex shrink-0 overflow-hidden" style={{ width: size, height: size }}>
      <ArrowUpRight size={size} className={`${slide} motion-safe:group-hover:translate-x-full motion-safe:group-hover:-translate-y-full motion-safe:group-focus-visible:translate-x-full motion-safe:group-focus-visible:-translate-y-full`} />
      <ArrowUpRight size={size} className={`${slide} absolute inset-0 -translate-x-full translate-y-full motion-safe:group-hover:translate-x-0 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-x-0 motion-safe:group-focus-visible:translate-y-0`} />
    </span>
  );
}

export function ExternalLink({ href, children, large, onAccent }: { href: string; children: ReactNode; large?: boolean; onAccent?: boolean }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`press group inline-flex items-center gap-2 py-1 underline decoration-from-font underline-offset-[0.12em] hover:underline-offset-[0.28em] focus-visible:underline-offset-[0.28em] ${onAccent ? "" : "hover:text-accent-text"} ${large ? "t-label lg:t-heading" : "t-label"}`}
    >
      {children}
      <ArrowOut size={large ? 24 : 20} />
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}

export function Badge({ meta }: { meta: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="t-meta flex h-6 items-center rounded-[2px] bg-ink px-2 text-white">Concept</span>
      <span className="t-meta text-muted">{meta}</span>
    </div>
  );
}

export function ComingSoonCard({ src, imageClass = "aspect-video" }: { src: string; imageClass?: string }) {
  return (
    <article data-card className="flex flex-col gap-3 lg:gap-4">
      <div className={`relative flex items-center justify-center overflow-hidden ${imageClass}`}>
        <Parallax zoom className="absolute inset-0">
          <Image src={src} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover blur-[12px]" />
        </Parallax>
        <div className="absolute inset-0 bg-ink/30" />
        <div className="relative flex size-16 items-center justify-center bg-ink text-white">
          <Lock size={32} />
        </div>
      </div>
      <Badge meta={comingSoon.meta} />
      <h3 className="t-heading">{comingSoon.name}</h3>
      <p className="t-body text-muted">{comingSoon.text}</p>
    </article>
  );
}

// Service tile: one link per tile. Hover/focus inverts to ink (vault 05 §5).
export function ServiceTile({ s, wide }: { s: Service; wide?: boolean }) {
  return (
    <Link
      href={`/services/${s.slug}`}
      data-card
      data-tilt
      className={`press group flex h-full flex-col gap-3 rounded-[2px] border border-line bg-paper p-6 hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white lg:gap-6 lg:p-8 ${wide ? "lg:flex-row lg:gap-8" : ""}`}
    >
      <span className="t-title text-accent-text transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent lg:t-display"><span data-num>{s.number}</span></span>
      <span className="flex min-w-0 flex-1 flex-col gap-3">
        <span className="t-heading">{s.name}</span>
        <span className="t-body text-muted transition-colors duration-200 group-hover:text-white group-focus-visible:text-white">{s.summary}</span>
        <span className="mt-auto flex items-center justify-between border-t border-line pt-3 lg:pt-4">
          <span className="t-meta text-muted transition-colors duration-200 group-hover:text-inverse-muted group-focus-visible:text-inverse-muted">{s.foot}</span>
          <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:!translate-x-0" />
        </span>
      </span>
    </Link>
  );
}

// DS Buttons hover: primary turns accent with ink text, secondary turns bg-subtle (beige).
// On an orange section the accent hover would vanish, so onAccent adds an ink outline.
export function Button({ href, children, size = "md", variant = "primary", icon, onAccent }: { href: string; children: ReactNode; size?: "sm" | "md" | "lg"; variant?: "primary" | "secondary"; icon?: ReactNode; onAccent?: boolean }) {
  const sz = size === "lg" ? "h-14 px-8 t-label" : size === "sm" ? "h-10 px-4 t-label-sm" : "h-12 px-6 t-label";
  const v = variant === "primary" ? `bg-ink text-white hover:bg-accent hover:text-ink ${onAccent ? "border border-ink" : ""}` : "border border-ink text-ink hover:bg-beige";
  const Tag = href.startsWith("/") ? Link : "a";
  return (
    <Tag href={href} data-magnetic={variant === "primary" || undefined} className={`press inline-flex items-center justify-center gap-2 rounded-[2px] ${sz} ${v}`}>
      {icon}
      {children}
    </Tag>
  );
}

export function Placeholder({ label, className }: { label: string; className: string }) {
  return (
    <div className={`flex items-center justify-center bg-beige px-4 ${className}`}>
      <p className="t-meta text-center text-muted">{label}</p>
    </div>
  );
}
