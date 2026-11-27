#!/usr/bin/env node
// Preloader on a throttled first load: shots while it counts, then that it lifts.
//   node tools/qa/preloader-check.mjs [--url …] [--width 390] [--out .qa/preloader]
import { mkdirSync } from "node:fs";
import { playwright } from "./lib/deps.mjs";
import { chromePath } from "./lib/chrome.mjs";

const arg = (n, f) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : f; };
const width = Number(arg("width", 390));
const HEIGHTS = { 1440: 900, 1024: 768, 768: 1024, 390: 844 };
const out = arg("out", ".qa/preloader");
mkdirSync(out, { recursive: true });
const { chromium } = await playwright();
const browser = await chromium.launch({ executablePath: chromePath() || undefined });
const page = await browser.newPage({ viewport: { width, height: HEIGHTS[width] ?? 900 }, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" });
await page.addInitScript(() => localStorage.setItem("cookie-consent-v1", "{}"));
const cdp = await page.context().newCDPSession(page);
await cdp.send("Network.enable");
await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 400_000, uploadThroughput: 100_000 });
const t0 = Date.now();
page.goto(arg("url", "http://localhost:3000/")).catch(() => {});
const states = [];
for (const ms of (process.env.SHOTS ?? "500,1500,3000,6000,10000,16000").split(",").map(Number)) {
  await page.waitForTimeout(ms - (Date.now() - t0));
  const s = await page.evaluate(() => {
    const p = document.querySelector("[data-preloader]");
    const sq = [...(p?.querySelectorAll("[data-preloader-square]") ?? [])].filter((e) => e.offsetParent && getComputedStyle(e).opacity !== "0").length;
    const count = [...(p?.querySelectorAll("[data-preloader-count]") ?? [])].find((e) => e.offsetParent)?.textContent;
    return { shown: !!p && getComputedStyle(p).display !== "none", squares: sq, count };
  }).catch((e) => ({ error: String(e).slice(0, 80) }));
  await page.screenshot({ path: `${out}/${width}-${ms}.png` }).catch(() => {});
  states.push({ ms, ...s });
}
console.log(JSON.stringify(states));
await browser.close();
