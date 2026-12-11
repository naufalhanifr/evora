import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

// Brand card: paper, orange mark, Evora lockup, page title. Uses the default OG font.
export function ogImage(title: string, kicker = "Evora Studio") {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f7f7f3", color: "#0a0a0a", padding: 64 }}>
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
    ogSize,
  );
}
