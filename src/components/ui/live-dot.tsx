"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { useRef } from "react";

import { useGsap } from "@/hooks/use-gsap";
import { duration, gsap } from "@/lib/gsap";

export interface LiveDotProps {
  className?: string;
}

const PULSE_OPACITY = 0.3;

/**
 * The 8 px signal dot on live tiles. It pulses all the time (Diana, 2026-11-02),
 * only while on screen; motion off and the robot form hold it still.
 */
export const LiveDot = ({ className = "" }: LiveDotProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  useGsap(ref, ({ reduced }) => {
    const dot = ref.current;
    if (!dot || reduced) return;
    const pulse = gsap.to(dot, {
      opacity: PULSE_OPACITY,
      duration: duration(800),
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      paused: true,
    });
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) pulse.play();
      else pulse.pause();
    });
    seen.observe(dot);
    return () => seen.disconnect();
  });

  return <span ref={ref} aria-hidden="true" className={`block size-8 rounded-full bg-signal ${className}`} />;
};
