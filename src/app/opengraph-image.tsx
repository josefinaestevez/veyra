import { ImageResponse } from "next/og";
import { BRAND_BACKGROUND, BRAND_STAR, starPath } from "@/lib/brand-star.mjs";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Veyra";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: BRAND_BACKGROUND,
        gap: 0,
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(167,139,250,0.08) 0%, transparent 70%)",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          display: "flex",
        }}
      />

      {/* The ✦ mark, drawn as a shape: the renderer's fonts have no glyph for it (#44). */}
      <svg width={56} height={56} viewBox="0 0 512 512" style={{ marginBottom: 8 }}>
        <path d={starPath(256)} fill={BRAND_STAR} />
      </svg>

      <div
        style={{
          color: "#F5ECD7",
          fontSize: 96,
          letterSpacing: "0.12em",
          fontFamily: "Georgia, serif",
          display: "flex",
        }}
      >
        Veyra
      </div>

      <div
        style={{
          color: "#A89F94",
          fontSize: 28,
          marginTop: 20,
          fontFamily: "system-ui, sans-serif",
          fontStyle: "italic",
          display: "flex",
        }}
      >
        Know thyself through the wisdom of the cards
      </div>

      <div
        style={{
          color: "#A78BFA",
          opacity: 0.45,
          fontSize: 16,
          marginTop: 36,
          fontFamily: "system-ui, sans-serif",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          display: "flex",
        }}
      >
        3-card readings · tarot for self-reflection
      </div>
    </div>,
    { ...size }
  );
}
