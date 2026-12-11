import type { Metadata } from "next";
import { ArrowRight } from "@/components/icons";
import { Parallax } from "@/components/Parallax";
import { Button } from "@/components/ui";
import { mailto } from "@/content/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[560px] flex-col justify-center py-16 lg:min-h-[816px] lg:py-24">
      <div className="flex flex-col-reverse gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col items-start gap-6 lg:gap-8">
          <p className="hero-in t-meta text-muted">Error 404</p>
          <h1 className="hero-in t-title max-w-[760px] [animation-delay:80ms] lg:t-display">This page cannot be found.</h1>
          <p className="hero-in t-body max-w-[560px] text-muted [animation-delay:160ms]">The link may be out of date. Return to the home page or send an email.</p>
          <div className="hero-in flex flex-wrap items-center gap-6 [animation-delay:240ms]">
            <Button href="/" size="lg" icon={<ArrowRight />}>Back to home</Button>
            <a href={mailto()} className="press t-label py-1 underline hover:text-accent-text">Email</a>
          </div>
        </div>
        <Parallax from={-24} to={48}>
          <p aria-hidden="true" className="hero-in-word t-display-sm lg:t-display-xl">404</p>
        </Parallax>
      </div>
    </section>
  );
}
