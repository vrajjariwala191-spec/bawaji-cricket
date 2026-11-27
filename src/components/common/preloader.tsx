"use client";

// 📖 Docs: obsidian/frontend/components/common.md → "Preloader"

import { useEffect, useRef } from "react";

import { useRobot } from "@/components/common/robot-view";
import { BPS, COLS, showAt, type Bp } from "@/lib/breakpoints";
import { duration, EASE_ENTER, gsap, registerGsap } from "@/lib/gsap";
import { usePreloader } from "@/lib/preloader";

export interface PreloaderProps {
  label: string;
}

/** Handoff → Прелоадер. */
const SQUARE_MS = 200;
const STAGGER_S = 0.03;
/** A film that hasn't buffered by then (data saver) no longer holds the count. */
const FILM_WAIT_MS = 3000;
/** Rows of modules, bottom-up, enough for a tall tablet; the top row is cut by the screen, as in Figma. */
const ROWS = 18;
/** The counter tile: the last 3 modules at 1440 / 1024, 2 at 768 / 390, two rows high (8097:66 · :153 · :214 · :242). */
const COUNTER_W: Record<Bp, number> = { base: 2, md: 2, lg: 3, xl: 3 };

const GRID_COLS: Record<Bp, string> = {
  base: "grid-cols-tiles-4",
  md: "grid-cols-tiles-8",
  lg: "grid-cols-tiles-12",
  xl: "grid-cols-tiles-12",
};

/** Edge-aware grid columns, as the hero tiles: k0 spans the leading offset, the last module the trailing rest. */
const column = (k: number, w: number, n: number) => ({
  gridColumnStart: k === 0 ? 1 : k + 2,
  gridColumnEnd: k + w === n ? -1 : k + w + 2,
});

/** Loaded share of the page: the eagerly loaded images (lazy ones below the fold never start), the hero's film and the window load. */
const progress = () => {
  const images = Array.from(document.images).filter(
    (img) => img.loading !== "lazy",
  );
  const films = Array.from(document.querySelectorAll<HTMLVideoElement>("video:not([preload='none'])")).filter((v) => v.offsetParent);
  const done = images.filter((img) => img.complete).length;
  const buffered = films.filter((v) => v.readyState >= 3 || performance.now() > FILM_WAIT_MS).length;
  const loaded = document.readyState === "complete" ? 1 : 0;
  return (done + buffered + loaded) / (images.length + films.length + 1);
};

/**
 * Leeward — Preloader (8095:5962 · 8096:5838 · 8096:5923 · 8096:5985).
 * Light module squares on the hero grid cover the screen; the page's hero is
 * already under them. As the page loads they go one by one in random order
 * (fade 200, stagger 30) and the dark corner tile counts 0 → 100; at 100 the
 * last squares and the tile go and the hero entrance starts. Every full page
 * load, however fast (Diana, 2026-11-02: the handoff's "once a session" and "under
 * 600 ms shows nothing" kept hiding it); moving between pages shows none. Reduced motion: a fade.
 */
export const Preloader = ({ label }: PreloaderProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const robot = useRobot();
  const finish = usePreloader((s) => s.finish);

  useEffect(() => {
    registerGsap();
    const root = ref.current;
    const shown = root && getComputedStyle(root).display !== "none";
    if (!root || !shown || robot) {
      finish();
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // The strip of the current breakpoint (each frame has its own grid).
    const visible = Array.from(
      root.querySelectorAll<HTMLElement>("[data-preloader-strip]"),
    ).find((el) => getComputedStyle(el).display !== "none");
    const counts = root.querySelectorAll("[data-preloader-count]");
    const squares = gsap.utils.shuffle(
      Array.from(
        visible?.querySelectorAll<HTMLElement>("[data-preloader-square]") ?? [],
      ),
    );
    let gone = 0;
    let shownCount = 0;
    let raf = 0;
    let ended = false;

    const end = () => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      const remove = () => {
        root.style.display = "none";
        finish();
      };
      if (reduced) {
        gsap.to(root, {
          opacity: 0,
          duration: duration(SQUARE_MS),
          onComplete: remove,
        });
        return;
      }
      const remainingSquares = squares.slice(gone);
      const tl = gsap.timeline({ onComplete: remove });
      if (remainingSquares.length > 0) {
        tl.to(remainingSquares, {
          opacity: 0,
          duration: duration(SQUARE_MS),
          ease: EASE_ENTER,
          stagger: STAGGER_S / 2,
        });
      }
      tl.to(
        root.querySelectorAll("[data-preloader-counter]"),
        { opacity: 0, duration: duration(SQUARE_MS) },
        remainingSquares.length > 0 ? "<" : undefined,
      );
    };

    const tick = () => {
      const p = progress();
      // The counter eases toward the real share, so it never jumps or runs backwards.
      const gap = p * 100 - shownCount;
      if (gap > 0)
        shownCount = Math.min(
          100,
          shownCount + Math.max(1, Math.round(gap * 0.08)),
        );
      counts.forEach((el) => (el.textContent = String(shownCount)));
      if (!reduced) {
        const target = Math.floor((shownCount / 100) * squares.length);
        if (target > gone) {
          gsap.to(squares.slice(gone, target), {
            opacity: 0,
            duration: duration(SQUARE_MS),
            ease: EASE_ENTER,
            stagger: STAGGER_S,
          });
          gone = target;
        }
      }
      if (shownCount >= 100) return end();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finish, robot]);

  return (
    <div
      ref={ref}
      data-preloader
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-clip"
    >
      {BPS.map((bp) => {
        const n = COLS[bp];
        const w = COUNTER_W[bp];
        return (
          <div
            key={bp}
            data-preloader-strip
            className={`bp-show absolute inset-x-0 bottom-0 ${GRID_COLS[bp]}`}
            style={{
              ...showAt([bp], "grid"),
              gridTemplateRows: `repeat(${ROWS}, var(--module))`,
            }}
          >
            {Array.from({ length: ROWS * n }, (_, i) => {
              const r = Math.floor(i / n);
              const k = i % n;
              // The counter tile takes the bottom-right corner.
              if (r >= ROWS - 2 && k >= n - w) return null;
              return (
                <span
                  key={i}
                  data-preloader-square
                  // A 1 px ring in the same colour closes the hairline seams of fractional modules.
                  className="bg-page shadow-[0_0_0_1px_var(--page)]"
                  style={{ gridRow: r + 1, ...column(k, 1, n) }}
                />
              );
            })}
            <div
              data-preloader-counter
              className="relative flex flex-col justify-between bg-deep p-20"
              style={{
                gridRow: `${ROWS - 1} / span 2`,
                ...column(n - w, w, n),
              }}
            >
              <span className="text-body-s text-on-dark-soft">{label}</span>
              <span
                data-preloader-count
                className="text-h1 font-medium text-on-dark"
              >
                0
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
