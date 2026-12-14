import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_BACKGROUND, BRAND_SLATE, BRAND_STAR, BRAND_WATER, starPath } from "@/lib/brand-star.mjs";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Lucero Tarot";

// The brand's typefaces (OFL), read once: the renderer can't use next/font, and without them it falls back to a plain sans.
const fontsDir = join(process.cwd(), "src/assets/fonts");
const [cormorant, cormorantItalic, inter] = await Promise.all(
  [
    "cormorant-garamond-latin-500-normal.woff",
    "cormorant-garamond-latin-400-italic.woff",
    "inter-latin-400-normal.woff",
  ].map((file) => readFile(join(fontsDir, file)))
);

/** Where the sky meets the water, as in the app icon. */
const HORIZON = 500;

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        height: "100%",
        background: `linear-gradient(180deg, ${BRAND_BACKGROUND} 0%, #12151c ${HORIZON}px, ${BRAND_WATER} ${HORIZON}px, #151925 100%)`,
        position: "relative",
      }}
    >
      {/* A faint halo around the star. */}
      <div
        style={{
          position: "absolute",
          width: 520,
          height: 520,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(237,230,216,0.09) 0%, transparent 70%)",
          top: -90,
          left: 340,
          display: "flex",
        }}
      />

      {/* The ✦ mark, drawn as a shape: the renderer's fonts have no glyph for it (#44). */}
      <svg width={120} height={120} viewBox="0 0 512 512" style={{ marginTop: 56 }}>
        <path d={starPath(256)} fill={BRAND_STAR} />
      </svg>

      <div
        style={{
          color: BRAND_STAR,
          fontSize: 120,
          fontWeight: 500,
          letterSpacing: "0.04em",
          fontFamily: "Cormorant",
          marginTop: 12,
          display: "flex",
        }}
      >
        Lucero
      </div>

      <div
        style={{
          color: BRAND_SLATE,
          fontSize: 22,
          letterSpacing: "0.6em",
          fontFamily: "Inter",
          textTransform: "uppercase",
          marginTop: 4,
          paddingLeft: "0.6em",
          display: "flex",
        }}
      >
        Tarot
      </div>

      <div
        style={{
          color: BRAND_STAR,
          opacity: 0.8,
          fontSize: 36,
          marginTop: 30,
          fontFamily: "Cormorant",
          fontStyle: "italic",
          display: "flex",
        }}
      >
        A mirror for the present
      </div>

      {/* The horizon, fading out at both ends. */}
      <div
        style={{
          position: "absolute",
          top: HORIZON - 1,
          left: 0,
          width: "100%",
          height: 2,
          background:
            "linear-gradient(90deg, rgba(237,230,216,0) 0%, rgba(237,230,216,0.8) 50%, rgba(237,230,216,0) 100%)",
          display: "flex",
        }}
      />

      {/* The star's reflection, squashed and fading below the horizon. */}
      <svg
        width={120}
        height={50}
        viewBox="0 0 512 213"
        preserveAspectRatio="none"
        style={{ position: "absolute", top: HORIZON + 10, left: 540, opacity: 0.35 }}
      >
        <path d={starPath(256)} transform="scale(1 0.416)" fill={BRAND_STAR} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: HORIZON + 78,
          left: 552,
          width: 96,
          height: 3,
          borderRadius: 2,
          background: BRAND_STAR,
          opacity: 0.12,
          display: "flex",
        }}
      />

      <div
        style={{
          position: "absolute",
          bottom: 26,
          color: BRAND_STAR,
          opacity: 0.55,
          fontSize: 16,
          fontFamily: "Inter",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          display: "flex",
        }}
      >
        Tarot for reflection
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: cormorant, style: "normal", weight: 500 },
        { name: "Cormorant", data: cormorantItalic, style: "italic", weight: 400 },
        { name: "Inter", data: inter, style: "normal", weight: 400 },
      ],
    }
  );
}
