import Link from "next/link";
import type { ReactNode } from "react";
import type { Step } from "@/content/site";
import { ArrowLeft } from "./icons";
import { Parallax } from "./Parallax";
import { Button, Placeholder, SectionHead } from "./ui";

// Building blocks shared by the service and project detail templates.

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="press t-label inline-flex items-center gap-2 py-1 hover:text-accent-text">
      <ArrowLeft size={20} />
      {children}
    </Link>
  );
}

export function DetailHead(props: {
  n: string; name: string; page: string; back: ReactNode; crumb: string;
  kicker: ReactNode; title: string; lead: string; facts: { label: string; value: string }[];
}) {
  return (
    <section>
      <div className="wrap pb-12 lg:pb-16">
        <SectionHead n={props.n} name={props.name} page={props.page} />
        <div className="flex items-center justify-between pt-6">
          {props.back}
          <p className="t-meta hidden text-muted lg:block">{props.crumb}</p>
        </div>
        <div className="flex flex-col gap-6 pt-6 pb-8 lg:flex-row lg:gap-8 lg:py-12">
          <div data-reveal className="flex flex-col gap-4 lg:w-[864px] lg:max-w-[66%] lg:gap-6">
            {props.kicker}
            <h1 className="t-title lg:t-display">{props.title}</h1>
          </div>
          <p className="t-body flex-1 self-end text-muted">{props.lead}</p>
        </div>
        <dl className="flex flex-col lg:flex-row lg:gap-8">
          {props.facts.map((f, i) => (
            <div key={f.label} data-reveal style={{ "--i": i } as React.CSSProperties} className="flex gap-4 border-t border-line py-4 lg:flex-1 lg:flex-col lg:gap-2 lg:pt-4 lg:pb-0">
              <dt className="t-meta w-24 shrink-0 text-muted lg:w-auto">{f.label}</dt>
              <dd className="t-label">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Block({ head, title, sub, tone = "page", children, titleWide = true }: {
  head: ReactNode; title: string; sub?: string; tone?: "page" | "beige" | "ink"; children: ReactNode; titleWide?: boolean;
}) {
  const bg = tone === "beige" ? "bg-beige" : tone === "ink" ? "bg-ink text-white" : "";
  return (
    <section className={bg}>
      <div className="wrap pb-12 lg:pb-16">
        {head}
        <div className="flex flex-col gap-4 py-8 lg:gap-8 lg:pt-16 lg:pb-12">
          {titleWide ? (
            <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
              <h2 className="t-title lg:w-[864px] lg:max-w-[66%]">{title}</h2>
              {sub && <p className="t-body flex-1 text-muted">{sub}</p>}
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}

// Title left (416), rows right — FAQ, brief, solution, outcome.
export function SplitRows({ title, children, dark }: { title: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:gap-8">
      <h2 className={`t-title lg:w-[416px] lg:shrink-0 ${dark ? "text-white" : ""}`}>{title}</h2>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Steps({ steps, withTime }: { steps: (Step & { time?: string })[]; withTime?: boolean }) {
  return (
    <ol data-steps className="grid gap-8 pt-4 md:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={i} data-reveal style={{ "--i": i } as React.CSSProperties} className="relative flex flex-col gap-3 border-t-2 border-medium pt-4">
          {/* Accent fill over the top rule, scrubbed by scroll (interactions.ts); decorative. */}
          <span data-fill aria-hidden="true" className="absolute inset-x-0 -top-0.5 h-0.5 origin-left bg-accent" />
          <span className="t-title"><span data-num>0{i + 1}</span></span>
          <h3 className="t-heading">{s.name}</h3>
          <p className="t-body text-muted">{s.text}</p>
          {withTime && s.time && <p className="t-meta">{s.time}</p>}
        </li>
      ))}
    </ol>
  );
}

export function Cta({ head, title, text, href, note }: { head: ReactNode; title: string; text: string; href: string; note?: string }) {
  return (
    <section className="bg-accent text-ink">
      <div className="wrap pb-12 lg:pb-16">
        {head}
        <div className="flex flex-col gap-6 py-8 lg:flex-row lg:gap-8 lg:pt-16 lg:pb-24">
          <h2 className="t-display-sm lg:t-display lg:w-[864px] lg:max-w-[66%]">{title}</h2>
          <div className="flex flex-1 flex-col items-start justify-end gap-6">
            <p className="t-body">{text}</p>
            <Button href={href} onAccent>Email</Button>
            {note && <p className="t-meta">{note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

// Detail cover: opens from the bottom once (CSS, data-cover) and drifts with scroll (Motion).
export function Cover({ label, className }: { label: string; className: string }) {
  return (
    <div data-cover className={`relative overflow-hidden ${className}`}>
      <Parallax zoom className="absolute inset-0">
        <Placeholder label={label} className="size-full" />
      </Parallax>
    </div>
  );
}
