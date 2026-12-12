import Link from "next/link";
import { mailto, nav, site } from "@/content/site";
import { Parallax } from "./Parallax";
import { ArrowOut } from "./ui";

const linkCls = "press t-label py-[11px] text-white hover:text-accent hover:underline lg:py-2.5";
const outCls = `${linkCls} group inline-flex items-center gap-2`;
const colHead = "t-meta text-inverse-muted";

export function Footer() {
  return (
    // overflow-clip: the wordmark starts 80 px low (Parallax enter); unclipped it made the page 80 px
    // taller until it rose, so scroll positions measured near the end went stale (Brief 14).
    <footer className="overflow-clip bg-ink text-white">
      <div className="wrap pb-12">
        <div className="flex flex-wrap gap-4 py-8 lg:flex-nowrap lg:gap-8 lg:py-12">
          <div className="flex w-[calc(50%-8px)] flex-col items-start lg:w-[304px] lg:gap-1">
            <p className={colHead}>Pages</p>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={linkCls}>{n.label}</Link>
            ))}
          </div>
          <div className="flex w-[calc(50%-8px)] flex-col items-start lg:w-[304px] lg:gap-1">
            <p className={colHead}>Links</p>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className={outCls}>LinkedIn<ArrowOut /><span className="sr-only">(opens in a new tab)</span></a>
            <a href={site.dribbble} target="_blank" rel="noopener noreferrer" className={outCls}>Dribbble<ArrowOut /><span className="sr-only">(opens in a new tab)</span></a>
            <a href="#top" className={`${linkCls} lg:hidden`}>Back to top</a>
          </div>
          <div className="flex w-full flex-col items-start lg:w-[416px] lg:gap-1">
            <p className={colHead}>Email</p>
            <a href={mailto()} className={outCls}>{site.email}<ArrowOut /></a>
          </div>
          <div className="hidden w-[192px] flex-col items-start gap-1 lg:flex">
            <p className={colHead}>Top</p>
            <a href="#top" className={linkCls}>Back to top</a>
          </div>
        </div>
        {/* Wordmark sizes are fractions of the 1312 / 328 content width, so cqw keeps the Figma proportions. */}
        <Parallax enter from={80} to={0} className="@container">
          <div aria-hidden="true" className="flex items-center gap-[8.23cqw]">
            <span className="size-[16.2cqw] shrink-0 bg-accent" />
            <span data-letters className="text-[29.5cqw] leading-[0.8] font-bold tracking-[-0.06em] whitespace-nowrap">
              {[..."Evora"].map((ch, i) => (
                <span key={i} style={{ "--i": i } as React.CSSProperties}>{ch}</span>
              ))}
            </span>
          </div>
        </Parallax>
        <div className="t-meta mt-0 flex flex-col gap-1 border-t border-inverse-line pt-4 pb-6 text-inverse-muted lg:flex-row lg:justify-between lg:gap-8 lg:py-6">
          <p>© 2026 Evora Studio</p>
          <p>Designed and built by Naufal Hanif R</p>
        </div>
      </div>
    </footer>
  );
}
