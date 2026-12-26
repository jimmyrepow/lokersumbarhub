import sharp from "sharp";
import path from "node:path";

const SVG = "public/tugaskawan/favicon.svg";

async function render(size, out) {
  const density = Math.round((size / 64) * 72);
  await sharp(SVG, { density })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 95, alphaQuality: 100 })
    .toFile(out);
  console.log("wrote", out, size + "x" + size);
}

async function renderPng(size, out) {
  const density = Math.round((size / 64) * 72);
  await sharp(SVG, { density })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log("wrote", out, size + "x" + size);
}

await render(64, "public/tugaskawan/favicon.webp");
await render(180, "public/tugaskawan/apple-touch-icon.webp");
await render(128, "public/tugaskawan/images/logo.webp");
await renderPng(32, "src/app/tugaskawan/icon.png");
console.log("done");
