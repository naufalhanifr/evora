import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

// The site's Schibsted Grotesk as static 400/700 TTF instances of app/fonts/schibsted-grotesk-latin.woff2
// (fontTools instancer): the OG renderer reads neither WOFF2 nor variable fonts, and without a font
// it falls back to one regular weight, so fontWeight 700 rendered regular (QA, Brief 17).
const font = (w: 400 | 700) => readFile(join(process.cwd(), `app/fonts/schibsted-grotesk-${w}-latin.ttf`));

// Brand card: paper, orange mark, Evora lockup, page title. Rendered at build (static routes).
export async function ogImage(title: string, kicker = "Evora Studio") {
  const [regular, bold] = await Promise.all([font(400), font(700)]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f7f7f3", color: "#0a0a0a", padding: 64, fontFamily: "Schibsted Grotesk" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 36, height: 36, background: "#ff4f00" }} />
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -1.3 }}>Evora</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 22, textTransform: "uppercase", letterSpacing: 1, color: "#5e5e5a" }}>{kicker}</div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5, maxWidth: 1000 }}>{title}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Schibsted Grotesk", data: regular, weight: 400, style: "normal" },
        { name: "Schibsted Grotesk", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
