"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import styles from "./evo.module.css";

// Layered Evo (glb not delivered yet). Geometry is in Figma px of a 270.162 × 340 box,
// converted to cqw so the same layers scale to any size.
const u = (px: number) => `${(px / 270.162) * 100}cqw`;

type Eye = { l: number; t: number; w: number; h: number; iris: { l: number; t: number; w: number; h: number }; lid: { t: number; w: number; h: number } };
const eyes: Eye[] = [
  { l: 90.48, t: 126.99, w: 39.761, h: 31.647, iris: { l: 9.74, t: 0.41, w: 30.024, h: 32.458 }, lid: { t: -39, w: 43.437, h: 37.16 } },
  { l: 171.62, t: 125.37, w: 38.95, h: 32.458, iris: { l: -1.22, t: 3.25, w: 27.589, h: 31.647 }, lid: { t: -39.81, w: 42.626, h: 37.972 } },
];
// Figma rests each iris against a different side of its eye (left eye looks right, right eye
// looks left), so a shared offset clipped one iris and not the other: cross-eyed. Each iris is
// first centred in its eye, then both move by the same --px/--py.
const centre = (e: Eye) => ({ ["--bx" as string]: (e.w - e.iris.w) / 2 - e.iris.l, ["--by" as string]: (e.h - e.iris.h) / 2 - e.iris.t });
const HOLD_S = 0.8; // in (~0.6 s) + hold + the same timeline reversed ≈ the 2 s click clip (05 §5)
const IDLE_MS = 2500; // mouse still this long: ease back to centre and resume the glance loop

export function Evo() {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Reduced motion (05 §5): pupils still follow, without easing; no head turn, no glance.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // One state drives the eyes and head (pupils in Figma px, head in degrees). GSAP eases it on
    // its rAF ticker, which idles once values settle and pauses in background tabs.
    const s = { px: 0, py: 0, yaw: 0, pitch: 0 };
    const render = () => {
      el.style.setProperty("--px", String(s.px));
      el.style.setProperty("--py", String(s.py));
      el.style.setProperty("--yaw", String(s.yaw));
      el.style.setProperty("--pitch", String(s.pitch));
    };
    const to = (k: keyof typeof s) => gsap.quickTo(s, k, { duration: still ? 0 : 0.35, ease: "power3.out", onUpdate: render });
    const px = to("px"), py = to("py"), yaw = to("yaw"), pitch = to("pitch");
    // Self glance while idle, ~6 s loop (Figma offsets 4.869 / 1.623 / 2.029 px). Same state as the
    // cursor follow, so switching between them continues from the current value instead of jumping.
    const glance = gsap
      .timeline({ repeat: -1, paused: still, defaults: { duration: 0.5, ease: "power2.inOut", onUpdate: render } })
      .to(s, { px: 4.87, py: -1.62 }, "+=1.2")
      .to(s, { px: -4.87, py: 1.22 }, "+=0.7")
      .to(s, { px: 1.62, py: -2.03 }, "+=0.7")
      .to(s, { px: 0, py: 0 }, "+=0.7");

    let timer: number | undefined;
    let following = false;
    let seen = true;
    const reset = () => {
      clearTimeout(timer);
      following = false;
      px(0); py(0); yaw(0); pitch(0);
      // The loop opens with a 1.2 s hold, so the ease back to centre finishes first.
      if (!still && seen) glance.invalidate().restart();
    };
    // Off screen the loop would keep writing styles every frame, so pause it there.
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!seen) glance.pause();
      else if (!still && !following) glance.play();
    });
    io.observe(el);
    // Pupils max 5 × 3 px, inside the free room of both eyes (4.9 and 5.7 px wide), so neither
    // iris is clipped more than the other. Body max 10° sideways and 6° up/down.
    const look = (x: number, y: number, holdMs: number) => {
      const r = el.getBoundingClientRect();
      let dx = (x - (r.left + r.width / 2)) / (window.innerWidth / 2);
      let dy = (y - (r.top + r.height * 0.45)) / (window.innerHeight / 2);
      const m = Math.max(1, Math.hypot(dx, dy)); // keep diagonals inside the same radius
      dx /= m;
      dy /= m;
      following = true;
      glance.pause();
      px(dx * 5);
      py(dy * 3);
      if (!still) {
        yaw(dx * 10);
        pitch(-dy * 6);
      }
      clearTimeout(timer);
      timer = window.setTimeout(reset, holdMs);
    };
    const onMove = (e: PointerEvent) => e.pointerType === "mouse" && look(e.clientX, e.clientY, IDLE_MS);
    // Touch: look at the tap for 600 ms. A tap on Evo itself plays the click clip instead.
    const onDown = (e: PointerEvent) => e.pointerType !== "mouse" && !(e.target instanceof Node && el.contains(e.target)) && look(e.clientX, e.clientY, 600);
    const onOut = (e: PointerEvent) => !e.relatedTarget && reset();
    // Click clip (Brand file has only the Idle and Clicked poses, no in-betweens): squash, hop
    // while the poses crossfade and the eyes look up, settle; then the same timeline in reverse.
    // Reduced motion: pose swap only (05 §5). Button, so Enter and Space click too.
    const [hop, idlePose, clicked] = [styles.hop, styles.idlePose, styles.clicked].map((c) => el.querySelector(`.${c}`));
    let hold: gsap.core.Tween | undefined;
    const clip = gsap.timeline({
      paused: true,
      onStart: () => el.setAttribute("data-hi", ""),
      onComplete: () => { hold = gsap.delayedCall(HOLD_S, () => clip.reverse()); },
      onReverseComplete: () => { el.removeAttribute("data-hi"); reset(); },
    });
    if (still) clip.set(idlePose, { opacity: 0, immediateRender: false }).set(clicked, { opacity: 1, immediateRender: false }).to({}, { duration: 0.6 });
    else clip
      .to(hop, { scaleX: 1.04, scaleY: 0.92, duration: 0.12, ease: "power2.in" })
      .add(() => { following = true; glance.pause(); px(0); py(-3); }, 0)
      .to(hop, { scaleX: 1, scaleY: 1, yPercent: -11.8, duration: 0.24, ease: "power2.out" })
      .to(idlePose, { opacity: 0, duration: 0.2, ease: "none" }, "<")
      .to(clicked, { opacity: 1, duration: 0.2, ease: "none" }, "<")
      .to(hop, { yPercent: 0, duration: 0.26, ease: "back.out(1.7)" });
    const onClick = () => !clip.isActive() && !el.hasAttribute("data-hi") && clip.restart();
    el.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("blur", reset);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      glance.kill();
      hold?.kill();
      clip.revert();
      el.removeEventListener("click", onClick);
      gsap.killTweensOf(s);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return (
    <button ref={ref} type="button" aria-label="Say hi to Evo" className={styles.evo}>
      <span className={styles.hop}>
        <span className={styles.follow}>
          <span className={styles.idle}>
            <span className={styles.idlePose}>
              {/* eslint-disable-next-line @next/next/no-img-element -- layered art, sized by cqw */}
              <img src="/images/evo/evo-idle.webp" alt="Evo, the Evora fox" className={styles.render} fetchPriority="high" />
              {eyes.map((e, i) => (
                <span key={i} className={styles.eye} style={{ left: u(e.l), top: u(e.t), width: u(e.w), height: u(e.h), ...centre(e) }}>
                  <span className={styles.sclera} />
                  <span className={styles.irisMove}>
                    <span
                      className={styles.iris}
                      style={{
                        left: u(e.iris.l), top: u(e.iris.t), width: u(e.iris.w), height: u(e.iris.h),
                        backgroundPosition: `${u(-(e.l + e.iris.l))} ${u(-(e.t + e.iris.t))}`,
                      }}
                    />
                  </span>
                  <span className={styles.lidShadow} />
                  <span className={styles.lid} style={{ left: u(-1.84), top: u(e.lid.t), width: u(e.lid.w), height: u(e.lid.h), ["--blink" as string]: u(-e.lid.t) }} />
                </span>
              ))}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element -- second pose, swapped by CSS */}
            <img src="/images/evo/evo-clicked.webp" alt="" className={`${styles.render} ${styles.clicked}`} loading="eager" />
          </span>
        </span>
      </span>
    </button>
  );
}
