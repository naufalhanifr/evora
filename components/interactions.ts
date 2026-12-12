import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// GSAP scroll and pointer interactions, wired by data attributes. Everything lives in one
// matchMedia context: reduced motion never registers it, and the returned revert() kills every
// tween, ScrollTrigger and listener (called on unmount and before each route change).
// Only transform and opacity are animated. Elements here are not touched by the CSS reveal,
// so each element is animated by one library.
export function interactions(fold: number) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  const all = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // Hero headline: words rise on load (pre-hidden in CSS, so no flash before hydration),
    // then lift and fade a little while the hero scrolls out.
    const words = all("[data-hero-words] .w");
    if (words.length) {
      gsap.fromTo(words, { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.04, delay: 0.1 });
      gsap.to("[data-hero-words]", { y: -48, opacity: 0.4, ease: "none", scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: 0.6 } });
    }

    // Section titles (split into words by RevealObserver): scrubbed in as they rise into view.
    all("[data-words]").forEach((h) =>
      gsap.fromTo(h.querySelectorAll(".w"), { opacity: 0, yPercent: 50 }, {
        opacity: 1, yPercent: 0, stagger: 0.08, ease: "none",
        scrollTrigger: { trigger: h, start: "top 92%", end: "top 62%", scrub: 0.6 },
      }),
    );

    // Tiles and cards below the fold: staggered entrance per batch; scrolling back up past the
    // start line plays it in reverse ("play none none reverse"). Cards on screen at load are skipped.
    const cards = all("[data-card]").filter((el) => el.getBoundingClientRect().top > fold);
    gsap.set(cards, { opacity: 0, y: 32 });
    ScrollTrigger.batch(cards, {
      start: "top 88%",
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, overwrite: true }),
      onLeaveBack: (batch) => gsap.to(batch, { opacity: 0, y: 32, duration: 0.4, ease: "power2.in", stagger: 0.04, overwrite: true }),
    });

    // Process steps: the accent line fills step by step with scroll progress.
    all("[data-steps]").forEach((list) =>
      gsap.timeline({ scrollTrigger: { trigger: list, start: "top 75%", end: "bottom 45%", scrub: 0.6 } })
        .fromTo(list.querySelectorAll("[data-fill]"), { scaleX: 0 }, { scaleX: 1, ease: "none", stagger: 1, duration: 1 }),
    );
  });

  // Pointer-only effects (mouse/trackpad): small tilt on tiles, light pull on primary buttons.
  mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
    const off: (() => void)[] = [];
    const bind = (el: HTMLElement, move: (dx: number, dy: number) => void) => {
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        move((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); // -0.5..0.5
      };
      const onLeave = () => move(0, 0);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      off.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      });
    };
    all("[data-tilt]").forEach((el) => {
      gsap.set(el, { transformPerspective: 900 });
      const rx = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power3.out" });
      const ry = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power3.out" });
      bind(el, (dx, dy) => { ry(dx * 6); rx(-dy * 6); }); // max ±3°
    });
    all("[data-magnetic]").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      bind(el, (dx, dy) => { x(dx * 12); y(dy * 12); }); // max ±6 px
    });
    return () => off.forEach((f) => f());
  });

  return () => mm.revert();
}
