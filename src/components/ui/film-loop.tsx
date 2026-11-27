"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { useEffect, useRef } from "react";

import { useMotionOff } from "@/hooks/use-motion-off";

export interface FilmLoopProps {
  src: string;
  /** The still before the first frame, and all there is with motion off. */
  poster?: string;
  /** Plays through once and holds its last frame. */
  once?: boolean;
  /**
   * Where a new lap starts, in seconds: for a film whose tail already crossfades
   * into this moment inside the file. Two films playing at once hold the page
   * at 30 fps, so the crossfade is baked, never played live.
   */
  loopFrom?: number;
  /** Wait for the page to be ready (a hero, under the preloader). */
  active?: boolean;
  /** Load only when it first comes on screen. */
  lazy?: boolean;
}

/** How close to the end the next copy takes over: under one frame of these films. */
const LAST_FRAME = 0.03;

/**
 * A muted film that runs only while on screen. A `<video loop>` seeks back and
 * stutters at the seam, so a looping film is two copies: the second waits on
 * its first frame of the lap and takes over as the first ends.
 */
export const FilmLoop = ({ src, poster, once, loopFrom = 0, active = true, lazy }: FilmLoopProps) => {
  const box = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLVideoElement>(null);
  const secondRef = useRef<HTMLVideoElement>(null);
  const motionOff = useMotionOff();

  useEffect(() => {
    const root = box.current;
    const first = firstRef.current;
    if (!root || !first || !active || motionOff) return;
    // Data saver: the poster is enough.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const second = secondRef.current;
    let current = first;
    let raf = 0;

    const swap = () => {
      if (!second) return;
      const next = current === first ? second : first;
      if (next.readyState < 2) return;
      const old = current;
      current = next;
      void next.play().catch(() => {});
      next.style.opacity = "1";
      old.style.opacity = "0";
      old.pause();
      old.currentTime = loopFrom;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (current.duration - current.currentTime <= LAST_FRAME) swap();
    };
    const warmSecond = () => {
      if (second && second.preload === "none") {
        second.preload = "auto";
        second.addEventListener("loadedmetadata", () => { second.currentTime = loopFrom; }, { once: true });
        second.load();
      }
    };
    first.addEventListener("playing", warmSecond);
    first.addEventListener("ended", swap);
    second?.addEventListener("ended", swap);

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) {
        void current.play().catch(() => {});
        if (second) raf = requestAnimationFrame(tick);
      } else {
        current.pause();
      }
    });
    seen.observe(root);

    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      first.removeEventListener("playing", warmSecond);
      first.removeEventListener("ended", swap);
      second?.removeEventListener("ended", swap);
      first.pause();
      second?.pause();
    };
  }, [active, loopFrom, motionOff]);

  const copy = "absolute inset-0 size-full object-fill";
  return (
    <div ref={box} className="absolute inset-0">
      <video
        ref={firstRef}
        src={src}
        poster={poster}
        muted
        playsInline
        preload={lazy ? "none" : "auto"}
        className={copy}
      />
      {!once && (
        <video ref={secondRef} src={src} muted playsInline preload="none" className={copy} style={{ opacity: 0 }} />
      )}
    </div>
  );
};
