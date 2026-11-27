"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { useEffect, useRef, useState } from "react";

import { RollingNumber } from "@/components/ui/rolling-number";
import { useGsap } from "@/hooks/use-gsap";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";
import { useLiveWind } from "@/lib/live-wind";

export interface LiveOutputValueProps {
  /** "load" counts up on page load (Home hero); "inview" when it scrolls in (Right now). */
  start: "load" | "inview";
  className?: string;
}

const COUNT_UP_MS = 1200;
const format = (mw: number) => `${Math.round(mw).toLocaleString("en-US")} MW`;

/**
 * The live output across all parks: counts up from zero (1200), then each
 * minute's update rolls only the digits that changed. Reduced motion shows
 * the number as it is.
 */
export const LiveOutputValue = ({ start, className = "" }: LiveOutputValueProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const wind = useLiveWind();
  const [shown, setShown] = useState(wind.output);
  const [counting, setCounting] = useState(false);
  const target = useRef(wind.output);
  useEffect(() => {
    target.current = wind.output;
  }, [wind.output]);

  useGsap(ref, ({ reduced, touch }) => {
    if (reduced || !ref.current) return;
    const state = { mw: 0 };
    setShown(0);
    setCounting(true);
    const tween = gsap.to(state, {
      mw: target.current,
      duration: duration(COUNT_UP_MS, touch),
      ease: EASE_ENTER,
      paused: start === "inview",
      onUpdate: () => setShown(state.mw),
      onComplete: () => setCounting(false),
      scrollTrigger: start === "inview" ? { trigger: ref.current, start: "top 85%", once: true } : undefined,
    });
    return () => tween.kill();
  });

  return (
    <span ref={ref} className={className}>
      {counting ? format(shown) : <RollingNumber value={format(wind.output)} />}
    </span>
  );
};
