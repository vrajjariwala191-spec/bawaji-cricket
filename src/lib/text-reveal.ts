// 📖 Docs: obsidian/frontend/animation-system.md → "Leeward: text"

import { duration, gsap } from "@/lib/gsap";

/** The squares open over this long, a repeatable scatter. */
const OPEN_MS = 700;
/** Past the text's box, for overhanging glyphs. */
const BLEED = 4;
const OPENED = "leeward:page-open";

const scatter = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** Hidden until `revealHeading` opens it. Clipping leaves the layout and the crawlers' text alone. */
export const hideHeading = (el: HTMLElement) => {
  el.style.clipPath = "inset(50%)";
};

/**
 * A heading opens through squares half its line high, in a scatter: it needs no
 * cover in the page's colour, so it works on a photo too. Only the clip changes,
 * and only on the frames a square opens.
 */
export const revealHeading = (el: HTMLElement) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const box = el.getBoundingClientRect();
  const text = range.getBoundingClientRect();
  const size = Math.max(8, Math.round(parseFloat(getComputedStyle(el).lineHeight) / 2));
  const squares: { d: string; at: number }[] = [];
  const left = text.left - box.left - BLEED;
  const top = text.top - box.top - BLEED;
  for (let y = top, row = 0; y < top + text.height + BLEED * 2; y += size, row++) {
    for (let x = left, col = 0; x < left + text.width + BLEED * 2; x += size, col++) {
      squares.push({ d: `M${x} ${y}h${size + 1}v${size + 1}h${-(size + 1)}z`, at: scatter(row * 97 + col + 1) });
    }
  }
  squares.sort((a, b) => a.at - b.at);
  let shown = 0;
  let path = "";
  const progress = { value: 0 };
  return gsap.to(progress, {
    value: 1,
    duration: duration(OPEN_MS),
    ease: "none",
    onUpdate: () => {
      const count = Math.ceil(progress.value * squares.length);
      if (count === shown) return;
      for (; shown < count; shown++) path += squares[shown].d;
      el.style.clipPath = `path("${path}")`;
    },
    onComplete: () => el.style.removeProperty("clip-path"),
  });
};

/** Runs now, or when the page transition opens the new page. */
export const whenPageOpen = (run: () => void) => {
  if (document.documentElement.dataset.arriving === undefined) {
    run();
    return () => {};
  }
  window.addEventListener(OPENED, run, { once: true });
  return () => window.removeEventListener(OPENED, run);
};

export const markArriving = () => {
  document.documentElement.dataset.arriving = "";
};

export const markOpen = () => {
  delete document.documentElement.dataset.arriving;
  window.dispatchEvent(new Event(OPENED));
};
