// 📖 Docs: obsidian/frontend/utils.md → "figmaText"

import type { ReactNode } from "react";

/** Archivo's ligatures (GSUB liga): ffi, ffl, ff, fi, fl. */
const LIGATURE = /(ff[il]?|f[il])/g;

/**
 * Figma shapes "fi" as one ligature glyph and gives it one step of tracking;
 * Chrome drops optional ligatures under letter-spacing and tracks each letter,
 * so a tracked heading runs 2 px short per "fi" (H2). Wrapping every letter of
 * the run but the last in letter-spacing 0 gives the run one step, as in Figma.
 */
export const figmaText = (text: string): ReactNode => {
  const parts = text.split(LIGATURE);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i}>
        <span className="tracking-normal">{part.slice(0, -1)}</span>
        {part.slice(-1)}
      </span>
    ) : (
      part
    ),
  );
};
