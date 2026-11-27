// 📖 Docs: obsidian/frontend/design-system.md → "Leeward: tokens & breakpoints (the Kelder grid)"

import type { CSSProperties } from "react";

/**
 * Layouts — the Kelder grid (ADR-0035): base = the 390 frame (≤ 560), md = 768 (561–768),
 * lg = 1024 (769–1024), xl = 1440 (1025 up). Each frame is scaled with the root
 * font-size over its range; above 1920 the root holds.
 */
export type Bp = "base" | "md" | "lg" | "xl";
export const BPS: readonly Bp[] = ["base", "md", "lg", "xl"];
export type PerBp<T> = Record<Bp, T>;

/** Grid columns per breakpoint (handoff → Сетки). */
export const COLS: PerBp<number> = { base: 4, md: 8, lg: 12, xl: 12 };

/**
 * A per-frame length, for type and what grows with it: the exact Figma value of
 * the range's frame, scaled with the root like every other rem (weights in globals.css).
 * Arguments in design px, largest frame first — as the handoff tables read.
 */
export const fl = (xl: number, lg: number, md: number, base: number): string =>
  `calc(${base} * var(--raw-w390) + ${md} * var(--raw-w768) + ${lg} * var(--raw-w1024) + ${xl} * var(--raw-w1440))`;

/** Spacing: the value of the range's frame ("отступы не тянутся"). On the Kelder grid it is `fl()`. */
export const st = fl;

/** n columns with the gutters between them. */
export const cols = (n: number): string => `calc(var(--col) * ${n} + var(--gutter) * ${n - 1})`;

/** n modules (column + gutter). */
export const modules = (n: number): string => `calc(var(--module) * ${n})`;

/** `.bp-show`: shown at the breakpoints listed, display:none elsewhere. */
export const showAt = (bps: readonly Bp[], display = "block"): CSSProperties =>
  Object.fromEntries(BPS.map((bp) => [`--show-${bp}`, bps.includes(bp) ? display : "none"])) as CSSProperties;
