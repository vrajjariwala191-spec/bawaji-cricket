"use client";

// 📖 Docs: obsidian/frontend/hooks.md

import { useLayoutEffect, type RefObject } from "react";

import { useRobot } from "@/components/common/robot-view";
import { gsap, registerGsap } from "@/lib/gsap";

export interface MotionConditions {
  /** prefers-reduced-motion, or the robot form: no pins, no scrub, fades only. */
  reduced: boolean;
  /** No mouse: taps instead of hovers. */
  touch: boolean;
  /** Above 1024: the block may pin and fit a screen under the header. */
  wide: boolean;
  /** Under 560 tall: nothing pins, stages switch by their tabs. */
  low: boolean;
  /** A screen much taller than a block that cannot grow: pinned, it would stand in empty space. */
  tall: boolean;
}

/**
 * Runs GSAP setup scoped to `scope`, re-run (and fully reverted) whenever the
 * reduced-motion or touch condition flips. Return a cleanup for anything GSAP
 * doesn't own (listeners, intervals).
 */
export const useGsap = (
  scope: RefObject<HTMLElement | null>,
  setup: (conditions: MotionConditions) => void | (() => void),
  deps: readonly unknown[] = [],
): void => {
  const robot = useRobot();
  useLayoutEffect(() => {
    registerGsap();
    if (!scope.current) return;
    const mm = gsap.matchMedia(scope.current);
    mm.add(
      {
        // matchMedia only runs the callback while at least one query matches;
        // `all` always does, so desktop (neither reduced nor touch) runs too.
        all: "all",
        reduced: "(prefers-reduced-motion: reduce)",
        touch: "(hover: none), (pointer: coarse)",
        wide: "(min-width: 1025px)",
        low: "(max-height: 559px)",
        tall: "(min-height: 1001px), (orientation: portrait) and (width > 560px)",
      },
      (context) => {
        const { reduced, touch, wide, low, tall } = context.conditions as Record<string, boolean>;
        return setup({ reduced: reduced || robot, touch, wide, low, tall });
      },
    );
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setup is re-created each render; deps say when to re-run
  }, [robot, ...deps]);
};
