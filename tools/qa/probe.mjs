#!/usr/bin/env node
// Prints boxes / computed styles at a width — for checking against Figma numbers.
//   node tools/qa/probe.mjs --url http://localhost:3000/ --width 1024 --js "<expression returning JSON-able>"
import { playwright } from "./lib/deps.mjs";
import { chromePath } from "./lib/chrome.mjs";

const arg = (n, f) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : f; };
const width = Number(arg("width", 1440));
const HEIGHTS = { 1440: 900, 1024: 768, 768: 900, 390: 760 };
const { chromium } = await playwright();
const browser = await chromium.launch({ executablePath: chromePath() || undefined });
const page = await browser.newPage({ viewport: { width, height: Number(arg("height", HEIGHTS[width] ?? 900)) }, reducedMotion: "reduce" });
await page.addInitScript(() => { localStorage.setItem("cookie-consent-v1", "{}"); if (!window.__keepPreloader) sessionStorage.setItem("leeward-skip-preloader", "1"); });
await page.goto(arg("url", "http://localhost:3000/"), { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
console.log(JSON.stringify(await page.evaluate(arg("js")), null, 1));
await browser.close();
