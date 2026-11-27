#!/usr/bin/env node
// Finds the offset of a region between a Figma ref and a page shot (both from
// figma-diff.mjs). For each "x,y,w,h" region it tries shifts of ±R px and
// prints the one with the lowest mean error: 0,0 means aligned; anything else
// is a real positional mismatch, not anti-aliasing.
//
//   node tools/qa/figma-shift.mjs --ref a.png --page b.png --region 40,144,520,180 [--region …] [--radius 4]
import { readFileSync } from "node:fs";
import { PNG as loadPNG } from "./lib/deps.mjs";

const PNG = await loadPNG();
const args = process.argv.slice(2);
const get = (n, f) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : f; };
const regions = args.flatMap((a, i) => (a === "--region" ? [args[i + 1]] : []));
const R = Number(get("radius", 4));
const ref = PNG.sync.read(readFileSync(get("ref")));
const page = PNG.sync.read(readFileSync(get("page")));

const err = (x0, y0, w, h, dx, dy) => {
  let s = 0, n = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const px = x + dx, py = y + dy;
    if (px < 0 || py < 0 || px >= page.width || py >= page.height) continue;
    const a = (y * ref.width + x) * 4, b = (py * page.width + px) * 4;
    s += Math.abs(ref.data[a] - page.data[b]) + Math.abs(ref.data[a + 1] - page.data[b + 1]) + Math.abs(ref.data[a + 2] - page.data[b + 2]);
    n++;
  }
  return s / n / 3;
};

for (const r of regions) {
  const [x, y, w, h] = r.split(",").map(Number);
  let best = [0, 0, err(x, y, w, h, 0, 0)];
  const zero = best[2];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const e = err(x, y, w, h, dx, dy);
    if (e < best[2]) best = [dx, dy, e];
  }
  console.log(`${r}: best shift page→ref dx=${best[0]} dy=${best[1]} (err ${best[2].toFixed(2)}, at 0,0 ${zero.toFixed(2)})`);
}
