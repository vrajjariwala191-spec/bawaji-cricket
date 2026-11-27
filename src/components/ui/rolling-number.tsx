"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { useLayoutEffect, useRef } from "react";

import { duration, EASE_ENTER, gsap, registerGsap } from "@/lib/gsap";

export interface RollingNumberProps {
  /** The formatted value ("€ 72,000 / yr", "2,418 MW"). Only its digits roll. */
  value: string;
  /** Roll time in ms (handoff: 300 for the planner figures). */
  ms?: number;
  className?: string;
}

const DIGITS = "0123456789";

/**
 * Text whose digits sit on vertical 0–9 reels: when `value` changes only the
 * digits that changed scroll to their new place. Reduced motion jumps.
 */
export const RollingNumber = ({ value, ms = 300, className = "" }: RollingNumberProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    registerGsap();
    const root = ref.current;
    if (!root) return;
    const reels = root.querySelectorAll<HTMLElement>("[data-reel]");
    const instant =
      first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    reels.forEach((reel) => {
      const digit = Number(reel.dataset.reel);
      gsap.to(reel, {
        yPercent: -10 * digit,
        duration: instant ? 0 : duration(ms),
        ease: EASE_ENTER,
        overwrite: true,
      });
    });
  }, [value, ms]);

  return (
    <span ref={ref} className={`inline-flex whitespace-pre ${className}`}>
      <span className="sr-only">{value}</span>
      {[...value].map((char, i) =>
        DIGITS.includes(char) ? (
          <span key={i} aria-hidden="true" className="relative inline-block h-lh overflow-hidden">
            <span className="invisible">{char}</span>
            <span data-reel={char} className="absolute inset-x-0 top-0 flex flex-col">
              {[...DIGITS].map((d) => (
                <span key={d} className="h-lh">{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">{char}</span>
        ),
      )}
    </span>
  );
};
