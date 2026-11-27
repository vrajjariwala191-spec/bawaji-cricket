#!/usr/bin/env node
// Text-on-photo contrast, measured on pixels (handoff → Контраст: ≥ 4.5, large ≥ 3).
// For each text element matching --selector: hide its text, shoot the box, and
// compare the text colour with every background pixel under it. Prints the
// 5th-percentile contrast (the darkest / lightest patches) and the minimum.
//
//   node tools/qa/contrast-check.mjs --url http://localhost:3000/ --width 390 --selector "[data-figma='7890:5341'] h1, …" [--eval "<js>"]
import { playwright, PNG as loadPNG } from "./lib/deps.mjs";
import { chromePath } from "./lib/chrome.mjs";

const arg = (n, f) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : f; };
const width = Number(arg("width", 1440));
const HEIGHTS = { 1440: 900, 1024: 768, 768: 900, 390: 760 };
const PNG = await loadPNG();
const { chromium } = await playwright();
const browser = await chromium.launch({ executablePath: chromePath() || undefined });
const page = await browser.newPage({ viewport: { width, height: Number(arg("height", HEIGHTS[width] ?? 900)) }, reducedMotion: "reduce" });
await page.addInitScript(() => { localStorage.setItem("cookie-consent-v1", "{}"); sessionStorage.setItem("leeward-skip-preloader", "1"); });
await page.goto(arg("url", "http://localhost:3000/"), { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
if (arg("eval")) await page.evaluate(arg("eval"));
await page.waitForTimeout(500);

const lum = ([r, g, b]) => {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const handles = await page.$$(arg("selector"));
for (const h of handles) {
  const info = await h.evaluate((el) => {
    el.scrollIntoView({ block: "center" });
    const s = getComputedStyle(el);
    const rgb = s.color.match(/[\d.]+/g).slice(0, 3).map(Number);
    const size = parseFloat(s.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700);
    const r = el.getBoundingClientRect();
    const visible = r.width > 0 && el.offsetParent !== null && Number(s.opacity) > 0 && el.textContent.trim() !== "";
    return { text: el.textContent.trim().slice(0, 32), rgb, large, visible };
  });
  if (!info.visible) continue;
  await h.evaluate((el) => el.style.setProperty("color", "transparent", "important"));
  await page.waitForTimeout(50);
  const buf = await h.screenshot({ timeout: 5000 }).catch(() => null);
  if (!buf) continue;
  const shot = PNG.sync.read(buf);
  await h.evaluate((el) => el.style.removeProperty("color"));
  const values = [];
  for (let i = 0; i < shot.data.length; i += 4) values.push(ratio(info.rgb, [shot.data[i], shot.data[i + 1], shot.data[i + 2]]));
  values.sort((a, b) => a - b);
  const p5 = values[Math.floor(values.length * 0.05)];
  const need = info.large ? 3 : 4.5;
  console.log(`${p5 >= need ? "ok  " : "LOW "} ${p5.toFixed(2)} (min ${values[0].toFixed(2)}, need ${need}) · ${info.text}`);
}
await browser.close();
