// Generates a few colorful test portraits in ./photos so the demo doesn't need real photos.
import { mkdir } from "node:fs/promises";
import { Jimp } from "jimp";

const colors = [
  [0x34, 0xd5, 0x9a],
  [0x7c, 0xc4, 0xff],
  [0xf5, 0xb8, 0x4b],
  [0xff, 0x8f, 0xa3],
  [0xb6, 0x9c, 0xff],
  [0x5e, 0xea, 0xd4],
];

await mkdir("photos", { recursive: true });

for (const [i, [r, g, b]] of colors.entries()) {
  const size = 900;
  const img = new Jimp({ width: size, height: size, color: 0x0b0d0eff });
  img.scan(0, 0, size, size, (x, y, idx) => {
    const dx = x - size / 2;
    const dy = y - size * 0.42;
    const head = Math.hypot(dx, dy) < size * 0.2;
    const body = Math.hypot(dx / 1.6, y - size * 1.05) < size * 0.42;
    const t = y / size;
    const bg = [r * (0.25 + 0.3 * t), g * (0.25 + 0.3 * t), b * (0.25 + 0.3 * t)];
    const px = head || body ? [r, g, b] : bg;
    img.bitmap.data[idx] = px[0];
    img.bitmap.data[idx + 1] = px[1];
    img.bitmap.data[idx + 2] = px[2];
    img.bitmap.data[idx + 3] = 255;
  });
  await img.write(`photos/portrait-${i + 1}.png`);
}

console.log("wrote photos/portrait-1.png … portrait-6.png");
