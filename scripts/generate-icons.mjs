// Generates the app icons from the brand sources in docs/brand/: the star over water, in ink.
//
//   node scripts/generate-icons.mjs
//
// Uses sharp, which Next.js installs for image optimization. Writes:
//   src/app/icon.svg          favicon for modern browsers (Next.js file convention): the simplified
//                             favicon, since browsers show it at 32 px and below
//   src/app/favicon.ico       16, 32 and 48 px fallback (Next.js file convention), from the favicon
//   src/app/apple-icon.png    180 px home screen icon (Next.js file convention), full bleed: iOS rounds it
//   public/icons/icon-{192,512}.png           manifest icons, purpose "any", with rounded corners
//   public/icons/icon-maskable-{192,512}.png  manifest icons, purpose "maskable", full bleed (the star,
//                                             horizon and reflection sit inside the central 80% safe zone)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const icon = await readFile(join(ROOT, "docs/brand/lucero-icon-ink.svg"));
const favicon = await readFile(join(ROOT, "docs/brand/lucero-favicon-ink.svg"));

const png = (source, size) => sharp(source, { density: 300 }).resize(size, size).png().toBuffer();

/** The full icon with rounded corners (the same 22% radius as the favicon), for launchers that don't mask. */
async function rounded(size) {
  const radius = Math.round(size * 0.22);
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}"/></svg>`
  );
  return sharp(await png(icon, size))
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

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

await write("src/app/icon.svg", favicon);
await write(
  "src/app/favicon.ico",
  ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(favicon, size) }))))
);
await write("src/app/apple-icon.png", await png(icon, 180));
for (const size of [192, 512]) {
  await write(`public/icons/icon-${size}.png`, await rounded(size));
  await write(`public/icons/icon-maskable-${size}.png`, await png(icon, size));
}
