"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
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
const CLIP_MS = 2000;
const IDLE_MS = 2500; // mouse still this long: ease back to centre and resume the glance loop

export function Evo() {
  const ref = useRef<HTMLButtonElement>(null);
  const clip = useRef<number | undefined>(undefined);
  const [hi, setHi] = useState(false);
  useEffect(() => () => clearTimeout(clip.current), []);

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
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("blur", reset);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      glance.kill();
      gsap.killTweensOf(s);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", reset);
    };
  }, []);

  // Button: Enter and Space fire onClick too.
  const sayHi = () => {
    if (hi) return;
    setHi(true);
    clip.current = window.setTimeout(() => setHi(false), CLIP_MS);
  };

  return (
    <button ref={ref} type="button" aria-label="Say hi to Evo" onClick={sayHi} className={`${styles.evo} ${hi ? styles.hi : ""}`}>
      <span className={styles.hop}>
        <span className={styles.follow}>
          <span className={styles.idle}>
            <span className={`${styles.idlePose} absolute inset-0`}>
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
