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
// Click frames from UIUX (Brand v1.6), same 440 × 501 canvas as the Clicked art. evo-click-00 and
// evo-return-06 are Idle itself, so the live Idle (with following eyes) stands in for both; that also
// skips the R5 → R6 hard cut. Forward plays click-01…17 (~24 fps), holds Clicked for HOLD s, then
// return-01…05 back to Idle. Total ≈ 2 s (05 §5). Any frame count works: edit the lists, FPS, MS.
const pad = (i: number) => String(i).padStart(2, "0");
const FORWARD = Array.from({ length: 17 }, (_, i) => `evo-click-${pad(i + 1)}`);
const BACK = Array.from({ length: 5 }, (_, i) => `evo-return-${pad(i + 1)}`);
const FRAMES = [...FORWARD, ...BACK];
const FPS = 24; // fallback frame rate for frames without a timing below
// Per-frame ms, eased per phase (Brief 11): slow anticipation (01–04), fast rise slowing into the
// peak (05–10), accelerating fall (11–13), ease-out settle into Clicked (14–17). Return eases in and out.
const MS = [60, 55, 50, 45, 28, 30, 34, 38, 44, 50, 40, 32, 28, 40, 50, 60, 70];
const BACK_MS = [50, 45, 45, 50, 60];
const OUT_MS = 90; // last return frame fades into Idle
const HOP = { from: "evo-click-04", peak: "evo-click-10", land: "evo-click-13" }; // 40 px CSS hop: up from → end of peak, down → land
const HOLD = 1;
console.assert([HOP.from, HOP.peak, HOP.land].every((n) => FORWARD.includes(n)), "Evo: HOP names a frame not in FORWARD");
// Desktop retina gets @2x; phones get 1x (Evo is ~220 css px there, and 22 decoded @2x frames ≈ 78 MB).
const frameSrc = (n: string) => `/images/evo/${n}${matchMedia("(min-width: 1024px) and (min-resolution: 2dppx)").matches ? "@2x" : ""}.webp`;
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
    // Click clip: frame sequence (squash/stretch baked into the art) plus the 40 px hop as a CSS
    // translate, since the canvas has no room for it. Frames load after the page has loaded and are
    // decoded before the first play, so no frame shows half-drawn. Reduced motion: pose swap only.
    const hop = el.querySelector(`.${styles.hop}`);
    const idlePose = el.querySelector<HTMLElement>(`.${styles.idlePose}`)!;
    const frames = [...el.querySelectorAll<HTMLImageElement>("img[data-frame]")];
    const show = (i: number) => {
      idlePose.style.opacity = i < 0 ? "" : "0";
      frames.forEach((f, j) => (f.style.opacity = j === i ? "1" : ""));
    };
    const load = () => Promise.all(frames.map((f) => {
      if (!f.src) f.src = frameSrc(f.dataset.frame!);
      return f.decode().catch(() => undefined);
    }));
    let ready: Promise<unknown> | undefined;
    const preload = () => (ready ??= load());
    // Warm the frames once the browser is idle after load; on Save-Data or 2g/3g the first click loads them.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = conn?.saveData || /2g|3g/.test(conn?.effectiveType ?? "");
    let idle: number | undefined;
    const ric = typeof requestIdleCallback === "function"; // Safari has none
    const warm = () => { idle = ric ? requestIdleCallback(preload, { timeout: 2000 }) : window.setTimeout(preload, 1000); };
    if (!slow) {
      if (document.readyState === "complete") warm();
      else window.addEventListener("load", warm, { once: true });
    }
    let dead = false;

    const clip = gsap.timeline({ paused: true, onComplete: () => el.removeAttribute("data-hi") });
    clip.call(() => { el.setAttribute("data-hi", ""); following = true; glance.pause(); });
    const last = FORWARD.length - 1; // Clicked; FRAMES starts with FORWARD, so indexes match
    const ix = (n: string) => FRAMES.indexOf(n);
    if (still) clip.call(show, [last]).call(reset, [], 1.6).call(show, [-1], 1.75);
    else {
      // Frame blending: each frame fades in over its own duration on top of the previous one, which
      // is hidden once covered, so the art moves continuously instead of swapping hard at 24 fps.
      // Later frames sit above earlier ones in the DOM, and Idle under all of them.
      const layer = (i: number) => (i < 0 ? idlePose : frames[i]);
      const at: number[] = [];
      let prev = -1, t = 0;
      const step = (i: number, ms: number) => {
        const d = ms / 1000;
        clip.fromTo(layer(i), { opacity: 0 }, { opacity: 1, duration: d, ease: "none", immediateRender: false }, t);
        clip.set(layer(prev), { opacity: 0 }, t + d);
        at[i] = t;
        prev = i;
        t += d;
      };
      FORWARD.forEach((_, i) => step(i, MS[i] ?? 1000 / FPS));
      const up = at[ix(HOP.from)], top = at[ix(HOP.peak) + 1], down = at[ix(HOP.land)];
      clip.to(hop, { yPercent: -11.8, duration: top - up, ease: "power2.out" }, up);
      clip.to(hop, { yPercent: 0, duration: down - top, ease: "power2.in" }, top);
      t += HOLD;
      clip.call(reset, [], t - 0.4); // eyes back to centre while still hidden
      BACK.forEach((n, i) => step(ix(n), BACK_MS[i] ?? 1000 / FPS));
      clip.set(idlePose, { opacity: 1 }, t);
      clip.to(layer(prev), { opacity: 0, duration: OUT_MS / 1000, ease: "none" }, t);
      clip.call(show, [-1], t + OUT_MS / 1000);
    }
    const onClick = () => !clip.isActive() && preload().then(() => { if (!dead && !clip.isActive()) clip.restart(); });
    el.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("blur", reset);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      glance.kill();
      dead = true;
      window.removeEventListener("load", warm);
      if (ric) cancelIdleCallback(idle!); else clearTimeout(idle);
      clip.kill();
      gsap.set(hop, { clearProps: "transform" });
      show(-1);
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
            {FRAMES.map((n) => (
              // eslint-disable-next-line @next/next/no-img-element -- click frames, src set after load (Evo.tsx effect)
              <img key={n} data-frame={n} alt="" className={`${styles.render} ${styles.clicked}`} />
            ))}
          </span>
        </span>
      </span>
    </button>
  );
}
