// 📖 Docs: obsidian/frontend/animation-system.md → "Leeward: GSAP" (ADR-0031)

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Handoff → Анимация: entrance and scroll/pin easings. */
export const EASE_ENTER = "leewardEnter";
export const EASE_SCROLL = "leewardScroll";

/** cubic-bezier(x1, y1, x2, y2) as a GSAP ease. */
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const sample = (t: number, a: number, b: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (sample(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return sample((lo + hi) / 2, y1, y2);
  };
};

let registered = false;

/**
 * Registers ScrollTrigger and the handoff eases — once, on the client.
 * Called by `useGsap` before any setup. It is a call rather than module
 * side effect on purpose: Turbopack skips the body of a module that only
 * re-exports, so top-level registration silently never ran.
 */
export const registerGsap = (): void => {
  if (registered || typeof window === "undefined") return;
  registered = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.registerEase(EASE_ENTER, bezier(0.22, 1, 0.36, 1));
  gsap.registerEase(EASE_SCROLL, bezier(0.65, 0, 0.35, 1));
  // Dev-only handle for inspecting triggers from the console.
  if (process.env.NODE_ENV !== "production") Object.assign(window, { __gsap: { gsap, ScrollTrigger } });
};

/** Handoff durations (ms → s). At ≤ 1024 (the 1024 / 768 / 390 frames) / touch everything runs ~20 % shorter. */
export const duration = (ms: number, touch = false): number =>
  (ms / 1000) * (touch || (typeof window !== "undefined" && window.matchMedia("(width <= 1024px)").matches) ? 0.8 : 1);

export { gsap, ScrollTrigger };
