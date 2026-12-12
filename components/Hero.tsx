import { home } from "@/content/site";
import { Evo } from "./Evo";
import { Parallax } from "./Parallax";
import { SectionHead } from "./ui";

// Stage geometry from Figma: desktop stage 1312 wide, mobile 328 wide.
// Values are cqw of the stage, so the wordmark always spans the content width
// and Evo stays seated in the O at every size.
const word = "absolute left-0 leading-none font-bold uppercase whitespace-nowrap tracking-[-0.04em] text-[29.94cqw] md:text-[29.97cqw]";

export function Hero() {
  return (
    <section id="top" className="overflow-hidden">
      <div className="wrap pb-12 lg:pb-16">
        <SectionHead n="§01" name="Hero" page="Home" />
        <div className="@container">
          <h1 data-hero-words className="t-statement-sm mx-auto max-w-[960px] pt-8 text-center md:t-statement md:pt-[120px]">
            {home.hero.split(" ").map((w, i) => (
              <span key={i}>
                <span className="w">{w}</span>{" "}
              </span>
            ))}
          </h1>
          {/* Scrolling out: the whole stage (wordmark + Evo, so Evo stays in the O) lags behind the page. */}
          <Parallax exit from={0} to={160} className="relative mt-[59px] h-[97.26cqw] md:mt-[46px] md:h-[32.77cqw]">
            <p aria-hidden="true" className={`hero-in-word ${word} top-[67.38cqw] md:top-[3.972cqw]`}>Evora</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative svg */}
            <img src="/images/evo/contact-shadow.svg" alt="" className="hero-in-evo absolute hidden md:block md:top-[25.23cqw] md:left-[41.92cqw] md:h-[2.134cqw] md:w-[13.87cqw]" />
            <div className="hero-in-evo absolute top-0 left-[14.63cqw] w-[60.67cqw] md:top-[0.838cqw] md:left-[36.74cqw] md:w-[20.59cqw]">
              <Evo />
            </div>
            {/* Seat strip: a slice of the wordmark drawn in front of Evo, so Evo sits inside the O. */}
            <div aria-hidden="true" className="hero-in-word pointer-events-none absolute left-0 w-full overflow-hidden top-[73.48cqw] h-[10.37cqw] md:top-[26.14cqw] md:h-[3.049cqw]">
              <p className={`${word} top-[-6.098cqw] md:top-[-22.17cqw]`}>Evora</p>
            </div>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
