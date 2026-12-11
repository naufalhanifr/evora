"use client";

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
const CLIP_MS = 2000;
const IDLE_MS = 2500; // mouse still this long: look back to centre and resume the glance loop

export function Evo() {
  const ref = useRef<HTMLButtonElement>(null);
  const clip = useRef<number | undefined>(undefined);
  const [hi, setHi] = useState(false);
  useEffect(() => () => clearTimeout(clip.current), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Reduced motion (05 §5): pupils still follow, without easing; the body does not turn.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number | undefined;
    const reset = () => {
      clearTimeout(timer);
      el.removeAttribute("data-follow");
      ["--px", "--py", "--yaw", "--pitch"].forEach((p) => el.style.removeProperty(p));
    };
    // Pupils max 12 px (clipped by the sclera), body max 10° sideways and 6° up/down.
    const look = (x: number, y: number, holdMs: number) => {
      const r = el.getBoundingClientRect();
      let dx = (x - (r.left + r.width / 2)) / (window.innerWidth / 2);
      let dy = (y - (r.top + r.height * 0.45)) / (window.innerHeight / 2);
      const m = Math.max(1, Math.hypot(dx, dy)); // keep diagonals inside the same radius
      dx /= m;
      dy /= m;
      el.setAttribute("data-follow", "");
      el.style.setProperty("--px", u(dx * 12));
      el.style.setProperty("--py", u(dy * 8));
      clearTimeout(timer);
      timer = window.setTimeout(reset, holdMs);
      if (still) return;
      el.style.setProperty("--yaw", `${dx * 10}deg`);
      el.style.setProperty("--pitch", `${-dy * 6}deg`);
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
      reset();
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
                <span key={i} className={styles.eye} style={{ left: u(e.l), top: u(e.t), width: u(e.w), height: u(e.h) }}>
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
