// 📖 Docs: obsidian/frontend/utils.md → "photoWindow"

import type { CSSProperties } from "react";

/** A photo shown object-cover in a box, as Figma frames it. Design px. */
export interface CoverFrame {
  box: { w: number; h: number };
  image: { w: number; h: number };
}

const px = (n: number) => `calc(var(--spacing) * ${n})`;

/**
 * The background for a module "window" at x / y in the box: the one shared
 * frame (object-cover in the box), shifted so the window shows its own part
 * of it — one picture, not a cropped copy per square.
 */
export const photoWindow = (src: string, { box, image }: CoverFrame, x: number, y: number): CSSProperties => {
  const k = Math.max(box.w / image.w, box.h / image.h);
  const w = image.w * k;
  const h = image.h * k;
  return {
    backgroundImage: `url(${src})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: `${px(w)} ${px(h)}`,
    backgroundPosition: `${px((box.w - w) / 2 - x)} ${px((box.h - h) / 2 - y)}`,
  };
};

/** The same frame with a fluid box: CSS lengths, as `fl()` / `--module` give them. */
export interface FluidCoverFrame {
  box: { w: string; h: string };
  image: { w: number; h: number };
}

/**
 * `photoWindow` for a box whose size moves with the viewport: the window at
 * CSS lengths x / y shows its part of the one cover frame. Size and position
 * only — the image itself is set where the window is filled.
 */
export const photoWindowFluid = ({ box, image }: FluidCoverFrame, x: string, y: string): CSSProperties => {
  const a = image.w / image.h;
  const w = `max(${box.w}, ${box.h} * ${a})`;
  const h = `max(${box.w} / ${a}, ${box.h})`;
  return {
    backgroundRepeat: "no-repeat",
    backgroundSize: `${w} ${h}`,
    backgroundPosition: `calc((${box.w} - ${w}) / 2 - ${x}) calc((${box.h} - ${h}) / 2 - ${y})`,
  };
};

/**
 * `photoWindowFluid` for a photo with Figma's crop: the crop comes in the
 * variables `--crop-l` / `-t` / `-w` / `-h` (shares of the box), so one window
 * can show any photo of a set.
 */
export const photoWindowCropped = (box: FluidCoverFrame["box"], x: string, y: string): CSSProperties => ({
  backgroundRepeat: "no-repeat",
  backgroundSize: `calc(${box.w} * var(--crop-w)) calc(${box.h} * var(--crop-h))`,
  backgroundPosition: `calc(${box.w} * var(--crop-l) - ${x}) calc(${box.h} * var(--crop-t) - ${y})`,
});
