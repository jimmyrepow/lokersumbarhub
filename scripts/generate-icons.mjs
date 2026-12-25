import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "assets", "sumbarhub", "logo.png");
const PUBLIC_LOGO = path.join(ROOT, "public", "logo.webp");

function gradientSvg(size) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#1255A0"/><stop offset="1" stop-color="#102D5C"/>` +
      `</linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
}

async function trimmedEmblem() {
  return sharp(SOURCE).trim({ threshold: 10 }).png().toBuffer({ resolveWithObject: true });
}

async function makeSquareLogo(emblem) {
  const size = 512;
  const padding = 20;
  const inner = size - padding * 2;
  const resized = await sharp(emblem.data)
    .resize({ width: inner, height: inner, fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = Math.round((size - resized.info.width) / 2);
  const top = Math.round((size - resized.info.height) / 2);
  await sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: resized.data, left, top }])
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(PUBLIC_LOGO);
}

async function makeIcon(emblem, size, inset, outFile) {
  const inner = Math.max(1, Math.round(size * (1 - inset * 2)));
  const resized = await sharp(emblem.data)
    .resize({ width: inner, height: inner, fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = Math.round((size - resized.info.width) / 2);
  const top = Math.round((size - resized.info.height) / 2);
  await sharp(gradientSvg(size))
    .composite([{ input: resized.data, left, top }])
    .png({ compressionLevel: 9 })
    .toFile(outFile);
}

const emblem = await trimmedEmblem();
await makeSquareLogo(emblem);
await makeIcon(emblem, 192, 0.12, path.join(ROOT, "public", "icons", "icon-192.png"));
await makeIcon(emblem, 512, 0.12, path.join(ROOT, "public", "icons", "icon-512.png"));
await makeIcon(emblem, 512, 0.22, path.join(ROOT, "public", "icons", "icon-maskable-512.png"));
await makeIcon(emblem, 180, 0.1, path.join(ROOT, "public", "icons", "apple-touch-icon.png"));
await makeIcon(emblem, 32, 0.08, path.join(ROOT, "src", "app", "icon.png"));

console.log("Logo dan ikon SUMBARHUB berhasil dibuat dari emblem.");
