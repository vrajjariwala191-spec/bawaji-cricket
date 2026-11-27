#!/usr/bin/env node
// In-between widths sweep (brief → п.2): at every width and page checks
//   overflow  — horizontal page scroll (scrollWidth > clientWidth)
//   overlap   — two text leaves whose boxes overlap (by more than 2 px each way)
//   hanging   — a heading (h1–h3) whose last line is a single word
//   gaps      — hero tiles off the module grid (a gap or overlap between squares)
//   squeezed  — a button / plate whose content no longer fits (scrollWidth > clientWidth)
// Reduced motion, preloader skipped, so the page is at rest.
//
//   node tools/qa/widths-check.mjs [--base http://localhost:3000] [--widths 360,375,…] [--paths /,/wind-parks]
import { playwright } from "./lib/deps.mjs";
import { chromePath } from "./lib/chrome.mjs";

const arg = (n, f) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : f; };
const base = arg("base", "http://localhost:3000");
const widths = arg("widths", "320,360,375,390,414,430,560,561,600,768,769,820,834,912,1024,1025,1180,1280,1366,1440,1536,1920").split(",").map(Number);
const paths = arg("paths", "/,/wind-parks,/landowners").split(",");

const { chromium } = await playwright();
const browser = await chromium.launch({ executablePath: chromePath() || undefined });
let problems = 0;

for (const path of paths) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await page.addInitScript(() => {
      localStorage.setItem("cookie-consent-v1", "{}");
      sessionStorage.setItem("leeward-skip-preloader", "1");
    });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const found = await page.evaluate(() => {
      const out = [];
      const de = document.documentElement;
      if (de.scrollWidth > de.clientWidth + 0.5) out.push(`overflow ${de.scrollWidth} > ${de.clientWidth}`);

      const visible = (el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0 && el.closest("[inert],[aria-hidden=true],.sr-only") === null;
      };
      const label = (el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 28)}"`;

      // Text leaves: elements with their own text node.
      const leaves = [...document.querySelectorAll("main *, footer *, header *")].filter(
        (el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !el.closest("[data-marquee]"),
      );
      // Inline text: its glyph boxes; a block: its own box (tight-leaded lines
      // of one heading would otherwise "overlap" by their glyph ascent).
      const boxes = leaves.map((el) => {
        if (getComputedStyle(el).display !== "inline") return { el, r: el.getBoundingClientRect() };
        const range = document.createRange();
        range.selectNodeContents(el);
        return { el, r: range.getBoundingClientRect() };
      });
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
          const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (ox > 2 && oy > 2) out.push(`overlap ${label(a.el)} × ${label(b.el)}`);
        }
      }

      // Hanging words: per heading line, the words that start on it.
      for (const h of document.querySelectorAll("h1, h2, h3")) {
        if (!visible(h)) continue;
        const lines = [];
        for (const block of h.querySelectorAll(":scope > span.block, :scope > span[data-hero-line]").length ? h.querySelectorAll(":scope > span") : [h]) {
          const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
          const words = [];
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (node.parentElement?.closest("[aria-hidden=true], .sr-only")) continue;
            for (const m of node.textContent.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, m.index);
              range.setEnd(node, m.index + m[0].length);
              const r = range.getClientRects()[0];
              if (r) words.push(Math.round(r.top));
            }
          }
          const tops = [...new Set(words)];
          tops.forEach((t) => lines.push(words.filter((w) => w === t).length));
        }
        const total = lines.reduce((s, n) => s + n, 0);
        if (lines.length > 1 && lines.at(-1) === 1 && total > 2) out.push(`hanging ${label(h)} (${lines.join("/")})`);
      }

      // Hero tiles: every tile edge on the module grid of its strip.
      for (const strip of document.querySelectorAll("[data-tile-strip]")) {
        if (!visible(strip)) continue;
        const tiles = [...strip.children].map((t) => t.getBoundingClientRect());
        const xs = [...new Set(tiles.flatMap((r) => [r.left, r.right]).map((x) => Math.round(x * 2) / 2))].sort((p, q) => p - q);
        // The module and the leading offset, measured from the tokens themselves.
        const probe = document.createElement("div");
        probe.style.cssText = "position:absolute;width:var(--module);height:var(--space-tile-offset)";
        document.body.append(probe);
        const mod = probe.getBoundingClientRect().width;
        const off = probe.getBoundingClientRect().height;
        probe.remove();
        for (const x of xs) {
          if (x <= 0.5 || x >= de.clientWidth - 0.5) continue;
          const k = (x - off) / mod;
          if (Math.abs(k - Math.round(k)) * mod > 0.75) out.push(`gaps tile edge ${x} off grid`);
        }
        for (const r of tiles) if (Math.abs(r.height - tiles[0].height) > 0.5 && r.height < tiles[0].height * 1.5) out.push(`gaps tile height ${r.height}`);
      }

      // Squeezed controls.
      for (const el of document.querySelectorAll("a span, button")) {
        if (!visible(el) || el.closest("[data-marquee]")) continue;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible") out.push(`squeezed ${label(el)}`);
      }
      return [...new Set(out)];
    });
    await page.close();
    if (found.length) {
      problems += found.length;
      console.log(`${path} @${width}: ${found.length} issue(s)`);
      found.slice(0, 12).forEach((f) => console.log(`  - ${f}`));
    } else console.log(`${path} @${width}: ok`);
  }
}
await browser.close();
console.log(problems ? `\n${problems} issue(s)` : "\nall clear");
process.exitCode = problems ? 1 : 0;
