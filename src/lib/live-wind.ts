"use client";

// 📖 Docs: obsidian/frontend/hooks.md → "useLiveWind"

import { useEffect } from "react";
import { create } from "zustand";

/**
 * "Live wind" — the one number the motion follows (marquee speed, rotor
 * speed, the live tiles). A placeholder feed until the real park API exists:
 * it starts at the Figma values (NW 7.4 m/s, 2,418 MW) and drifts a little
 * every 60 s, as the handoff's "обновляется раз в 60 с".
 */
export interface LiveWind {
  /** m/s */
  speed: number;
  direction: string;
  /** Output across all parks, MW. */
  output: number;
  /** Bumps on every update — the live dots blink on it. */
  tick: number;
}

const START: LiveWind = { speed: 7.4, direction: "NW", output: 2418, tick: 0 };
/** 7.4 m/s is the design's "normal" — motion runs at its nominal speed there. */
export const NOMINAL_WIND = START.speed;
const UPDATE_MS = 60_000;

const useWindStore = create<LiveWind>(() => START);

let subscribers = 0;
let timer: ReturnType<typeof setInterval> | undefined;

const drift = () =>
  useWindStore.setState((s) => {
    const speed = Math.min(14, Math.max(1, s.speed + (Math.random() - 0.5) * 1.2));
    return {
      speed: Math.round(speed * 10) / 10,
      output: Math.round(s.output * (speed / s.speed)),
      direction: s.direction,
      tick: s.tick + 1,
    };
  });

/** Subscribe to the live wind; the feed runs while anything listens. */
export const useLiveWind = (): LiveWind => {
  useEffect(() => {
    subscribers++;
    if (!timer) timer = setInterval(drift, UPDATE_MS);
    return () => {
      subscribers--;
      if (!subscribers && timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };
  }, []);
  return useWindStore();
};

/** Motion speed factor for a wind speed: a calm crawl to about twice as fast in a gale. */
export const windFactor = (speed: number): number =>
  Math.min(2, Math.max(0.2, speed / NOMINAL_WIND));
