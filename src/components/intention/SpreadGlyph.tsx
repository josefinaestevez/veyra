import type { CSSProperties } from "react";
import type { ReadingType } from "@/lib/spreads";

/** Small card backs, centred in a 160 × 96 box: x and y are each card's centre, r its tilt in degrees. */
const LAYOUTS: Record<ReadingType, { x: number; y: number; r?: number }[]> = {
  daily: [{ x: 80, y: 48, r: -4 }],
  reflection: [
    { x: 54, y: 48 },
    { x: 80, y: 48 },
    { x: 106, y: 48 },
  ],
  "big-picture": [
    { x: 54, y: 48 },
    { x: 80, y: 48 },
    { x: 106, y: 48 },
  ],
};

const CARD_WIDTH = 20;
const CARD_HEIGHT = 32;

/** A drawing of a reading type's spread. Major Arcana only spreads are filled in violet. Decorative. */
export function SpreadGlyph({ type }: { type: ReadingType }) {
  const major = type === "big-picture";
  return (
    <div
      aria-hidden="true"
      className="relative h-24 w-full rounded-lg"
      style={{ background: "radial-gradient(ellipse at 50% 40%, #241d36 0%, #121117 75%)" }}
    >
      <div className="absolute left-1/2 top-0 h-24 w-40 -translate-x-1/2">
        {LAYOUTS[type].map(({ x, y, r = 0 }, i) => {
          const style: CSSProperties = {
            left: x - CARD_WIDTH / 2,
            top: y - CARD_HEIGHT / 2,
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            transform: `rotate(${r}deg)`,
          };
          return (
            <span
              key={i}
              style={style}
              className={`absolute rounded border ${
                major
                  ? "border-arcana-accent/90 bg-gradient-to-br from-[#8b6fe0] to-[#5b45a8]"
                  : "border-arcana-accent/55 bg-[#1a1724]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
