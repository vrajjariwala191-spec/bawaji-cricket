#!/usr/bin/env node
// Pixel diff of a rendered block against its Figma screenshot.
//
//   node tools/qa/figma-diff.mjs --url http://localhost:3000/ --ref hero.png \
//     --selector '[data-figma="7890:5341"]' [--width 1440] [--out .qa/diff] [--name hero]
//
// The ref is `get_screenshot` of the block at 1× (maxDimension = the block's
// longer edge). The page is shot in real Chrome with reduced motion, fonts
// loaded, the block scrolled into view at the given width, then compared pixel
// by pixel: a pixel "differs" when any channel is off by more than --tolerance
// (default 24 / 255 — photo resampling noise stays under it). Writes
// <name>-page.png, <name>-diff.png (red = differs) and prints the share of
// differing pixels plus the bounding box of the differences.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { playwright, PNG as loadPNG } from "./lib/deps.mjs";
import { chromePath } from "./lib/chrome.mjs";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const url = arg("url");
const refPath = arg("ref");
const selector = arg("selector");
const width = Number(arg("width", 1440));
// The reference frames' viewports: the hero is 100svh, so the height matters.
const HEIGHTS = { 1440: 900, 1024: 768, 768: 900, 390: 760 };
const height = Number(arg("height", HEIGHTS[width] ?? 900));
const out = arg("out", ".qa/diff");
const name = arg("name", "block");
const tolerance = Number(arg("tolerance", 24));
const state = arg("eval"); // optional JS run in the page before the shot

if (!url || !refPath || !selector) {
  console.error("usage: figma-diff.mjs --url <url> --ref <png> --selector <css> [--width 1440]");
  process.exit(1);
}

const PNG = await loadPNG();
const ref = PNG.sync.read(readFileSync(refPath));

const { chromium } = await playwright();
const browser = await chromium.launch({ executablePath: chromePath() || undefined });
const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});
// Mark the cookie choice as made so the consent banner stays out of the shot.
await page.addInitScript(() => { localStorage.setItem("cookie-consent-v1", "{}"); if (!window.__keepPreloader) sessionStorage.setItem("leeward-skip-preloader", "1"); });
await page.goto(url, { waitUntil: "load", timeout: 60000 });
// A film or a lazy image can keep the network busy for long; don't wait for ever.
await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
await page.evaluate(() => document.fonts.ready);
// Let late effects (Lenis, re-run setups) settle before a state is applied.
await page.waitForTimeout(800);
if (state) await page.evaluate(state);
const el = page.locator(selector).first();
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(400);
// Again, in case scrolling in re-ran a setup and reset it; then let any
// images the state brings in (CSS module windows) finish loading.
if (state) {
  await page.waitForTimeout(1200);
  await page.evaluate(state);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(600);
}
// The header is fixed: it belongs to the hero's frame only, so it is hidden
// for every block further down the page.
await el.evaluate((node) => {
  const atTop = node.getBoundingClientRect().top + window.scrollY < 1;
  const header = document.querySelector("[data-site-header]");
  if (header && !atTop && !node.contains(header)) header.style.visibility = "hidden";
});
await el.evaluate((node) => Promise.all([...node.querySelectorAll("img")].map((img) => { img.loading = "eager"; return img.decode().catch(() => {}); })));
await page.waitForTimeout(300);
const shot = await el.screenshot({ animations: "disabled" });
await browser.close();

const got = PNG.sync.read(shot);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, `${name}-page.png`), shot);

const w = Math.min(ref.width, got.width);
const h = Math.min(ref.height, got.height);
const diff = new PNG({ width: w, height: h });
let bad = 0;
let box = [w, h, -1, -1];
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const ir = (y * ref.width + x) * 4;
    const ig = (y * got.width + x) * 4;
    const d = Math.max(
      Math.abs(ref.data[ir] - got.data[ig]),
      Math.abs(ref.data[ir + 1] - got.data[ig + 1]),
      Math.abs(ref.data[ir + 2] - got.data[ig + 2]),
    );
    const o = (y * w + x) * 4;
    const grey = (ref.data[ir] + ref.data[ir + 1] + ref.data[ir + 2]) / 3;
    if (d > tolerance) {
      bad++;
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)];
      diff.data.set([255, 0, 0, 255], o);
    } else {
      const g = 200 + grey / 5;
      diff.data.set([g, g, g, 255], o);
    }
  }
}
writeFileSync(join(out, `${name}-diff.png`), PNG.sync.write(diff));

const sizeNote =
  ref.width === got.width && ref.height === got.height
    ? "size match"
    : `SIZE MISMATCH figma ${ref.width}×${ref.height} vs page ${got.width}×${got.height}`;
console.log(
  `${name}: ${((bad / (w * h)) * 100).toFixed(2)}% pixels differ (tol ${tolerance}) · ${sizeNote}` +
    (bad ? ` · diff box ${box[0]},${box[1]} → ${box[2]},${box[3]}` : ""),
);
