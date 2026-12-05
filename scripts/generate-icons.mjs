// Generates the app icons from the brand mark: the violet four-point star (✦)
// on the near-black background, as in src/app/opengraph-image.tsx.
//
//   node scripts/generate-icons.mjs
//
// Uses sharp, which Next.js installs for image optimization. Writes:
//   src/app/icon.svg          favicon for modern browsers (Next.js file convention)
//   src/app/favicon.ico       16, 32 and 48 px fallback (Next.js file convention)
//   src/app/apple-icon.png    180 px home screen icon (Next.js file convention)
//   public/icons/icon-{192,512}.png           manifest icons, purpose "any"
//   public/icons/icon-maskable-{192,512}.png  manifest icons, purpose "maskable"
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BACKGROUND = "#0D0D0F";
const STAR = "#A78BFA";

/** Four-point star centred in a 512 box, with the given radius. */
function star(radius) {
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

/**
 * @param {object} options
 * @param {number} options.radius star radius in the 512 box
 * @param {number} options.corner background corner radius (0 for full bleed)
 */
function svg({ radius, corner }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="glow">
      <stop offset="0" stop-color="${STAR}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${STAR}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="${corner}" fill="${BACKGROUND}"/>
  <circle cx="256" cy="256" r="${Math.round(radius * 1.15)}" fill="url(#glow)"/>
  <path d="${star(radius)}" fill="${STAR}"/>
</svg>
`;
}

const rounded = svg({ radius: 200, corner: 112 });
const fullBleed = svg({ radius: 180, corner: 0 });
// Maskable icons keep the mark inside the central 80% safe zone.
const maskable = svg({ radius: 150, corner: 0 });

const png = (source, size) => sharp(Buffer.from(source)).resize(size, size).png().toBuffer();

/** An ICO file holding PNG images, which every current browser accepts. */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const { size, data } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

async function write(path, data) {
  const target = join(ROOT, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data);
  console.log(`wrote ${path}`);
}

await write("src/app/icon.svg", rounded);
await write(
  "src/app/favicon.ico",
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(rounded, size) })))),
);
await write("src/app/apple-icon.png", await png(fullBleed, 180));
for (const size of [192, 512]) {
  await write(`public/icons/icon-${size}.png`, await png(rounded, size));
  await write(`public/icons/icon-maskable-${size}.png`, await png(maskable, size));
}
