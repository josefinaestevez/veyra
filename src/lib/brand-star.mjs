// The brand mark: the violet four-point star (✦) on the near-black background.
// Shared by scripts/generate-icons.mjs (app icons) and src/app/opengraph-image.tsx,
// which draws the star as a shape because the OG renderer has no font with the ✦ glyph.

export const BRAND_BACKGROUND = "#0D0D0F";
export const BRAND_STAR = "#A78BFA";

/**
 * SVG path of a four-point star centred in a 512 box.
 * @param {number} radius distance from the centre to each point
 * @returns {string}
 */
export function starPath(radius) {
  const c = 256;
  const k = radius * 0.12; // how far the curves bow in toward the centre
  const top = c - radius;
  const bottom = c + radius;
  const left = c - radius;
  const right = c + radius;
  return (
    `M${c} ${top}` +
    `C${c + k} ${c - k} ${c + k} ${c - k} ${right} ${c}` +
    `C${c + k} ${c + k} ${c + k} ${c + k} ${c} ${bottom}` +
    `C${c - k} ${c + k} ${c - k} ${c + k} ${left} ${c}` +
    `C${c - k} ${c - k} ${c - k} ${c - k} ${c} ${top}Z`
  );
}
