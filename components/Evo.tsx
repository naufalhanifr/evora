"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./evo.module.css";

// Layered PNG Evo (glb not delivered yet). Geometry is in Figma px of a 270.162 × 340 box,
// converted to cqw so the same layers scale to any size.
const u = (px: number) => `${(px / 270.162) * 100}cqw`;
const SRC = "/images/evo/evo-idle.png";

type Eye = { l: number; t: number; w: number; h: number; iris: { l: number; t: number; w: number; h: number }; lid: { t: number; w: number; h: number } };
const eyes: Eye[] = [
  { l: 90.48, t: 126.99, w: 39.761, h: 31.647, iris: { l: 9.74, t: 0.41, w: 30.024, h: 32.458 }, lid: { t: -39, w: 43.437, h: 37.16 } },
  { l: 171.62, t: 125.37, w: 38.95, h: 32.458, iris: { l: -1.22, t: 3.25, w: 27.589, h: 31.647 }, lid: { t: -39.81, w: 42.626, h: 37.972 } },
];

export function Evo() {
  const ref = useRef<HTMLButtonElement>(null);
  const [hi, setHi] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Pupils up to 12 px, body up to 10° sideways and 6° up/down (vault 05 §5).
    const look = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      const dy = Math.max(-1, Math.min(1, (y - (r.top + r.height * 0.4)) / (window.innerHeight / 2)));
      el.style.setProperty("--px", u(dx * 12));
      el.style.setProperty("--py", u(dy * 8));
      el.style.setProperty("--yaw", `${dx * 10}deg`);
      el.style.setProperty("--pitch", `${-dy * 6}deg`);
    };
    const reset = () => ["--px", "--py", "--yaw", "--pitch"].forEach((p) => el.style.removeProperty(p));
    let timer: number | undefined;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return look(e.clientX, e.clientY);
      // Touch: look at the tap for 600 ms.
      look(e.clientX, e.clientY);
      clearTimeout(timer);
      timer = window.setTimeout(reset, 600);
    };
    const onMouse = (e: PointerEvent) => e.pointerType === "mouse" && onMove(e);
    window.addEventListener("pointermove", onMouse, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMouse);
      window.removeEventListener("pointerdown", onMove);
      clearTimeout(timer);
    };
  }, []);

  const sayHi = () => {
    if (hi) return;
    setHi(true);
    window.setTimeout(() => setHi(false), 1750);
  };

  return (
    <button ref={ref} type="button" aria-label="Say hi to Evo" onClick={sayHi} className={`${styles.evo} ${hi ? styles.hi : ""}`}>
      <span className={styles.follow}>
        <span className={styles.sway}>
          <span className={styles.bob}>
            {/* eslint-disable-next-line @next/next/no-img-element -- layered art, sized by cqw */}
            <img src={SRC} alt="Evo, the Evora fox" className={styles.render} fetchPriority="high" />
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
        </span>
      </span>
    </button>
  );
}
