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
// Click frames from UIUX (Brand v1.5, Figma 2045:42–48), same 440 × 501 canvas as the Clicked art.
// Frame 00 is Idle itself, so the live Idle (with following eyes) stands in for it.
const FRAMES = ["01-anticipation", "02-stretch", "03-paw-half", "04-hop-peak", "05-overshoot", "06-land-squash", "07-clicked"];
const frameSrc = (n: string, x = "") => `/images/evo/evo-click-${n}${x}.webp`;
// Forward, ms per frame (~12 fps; 03 is the weakest frame, so it stays under 1/12 s). Then hold on
// 07 and lower the paw back through 04 → 03 → 02, with no squash and no second hop. Total ≈ 2 s (05 §5).
const FORWARD = [90, 60, 60, 90, 80, 80];
const HOLD = 1.2;
const BACK = [3, 2, 1];
const BACK_MS = 55;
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
      if (!f.src) { f.srcset = f.dataset.srcset!; f.src = f.dataset.src!; }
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
    if (still) clip.call(show, [6]).call(reset, [], 1.6).call(show, [-1], 1.75);
    else {
      let t = 0;
      FORWARD.forEach((ms, i) => { clip.call(show, [i], t); t += ms / 1000; });
      clip.call(show, [6], t);
      // Up from the stretch (02) to the peak (04), down through the overshoot, landed on 06.
      clip.to(hop, { yPercent: -11.8, duration: 0.21, ease: "power2.out" }, 0.09);
      clip.to(hop, { yPercent: 0, duration: 0.08, ease: "power2.in" }, 0.3);
      t += HOLD;
      clip.call(reset, [], t - 0.4); // eyes back to centre while still hidden
      BACK.forEach((f) => { clip.call(show, [f], t); t += BACK_MS / 1000; });
      clip.call(show, [-1], t);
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
              <img key={n} data-frame data-src={frameSrc(n)} data-srcset={`${frameSrc(n)} 1x, ${frameSrc(n, "@2x")} 2x`} alt="" className={`${styles.render} ${styles.clicked}`} />
            ))}
          </span>
        </span>
      </span>
    </button>
  );
}
