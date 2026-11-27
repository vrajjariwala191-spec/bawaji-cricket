"use client";

// 📖 Docs: obsidian/frontend/components/common.md → "Cursor"

import { useEffect, useRef, useState } from "react";

import { useMotionOff } from "@/hooks/use-motion-off";
import { duration, EASE_ENTER, gsap, registerGsap } from "@/lib/gsap";

/**
 * Handoff → Курсор: an 8 px dark square following the pointer. The handoff's
 * lerp .2 trailed too far behind (Diana, 2026-10-30): .5 keeps the softness
 * and catches up in a few frames.
 */
const SIZE = 8;
const BIG = 56;
const LINE = 2;
const LERP = 0.5;
/** The desktop layouts with a real pointer — the same gate as the `hover:` variant (Kelder grid). */
const FINE_POINTER = "(hover: hover) and (pointer: fine) and (min-width: 1025px)";

/**
 * The desktop cursor. Over `[data-cursor]` it grows to 56 and shows the
 * label ("View" on photos, "Drag" on the field slider); over a text link it
 * becomes the 2 px line under that text, in the text's colour so it reads on
 * dark blocks too (Diana, 2026-11-02). Touch, reduced motion and the robot
 * form keep the system cursor.
 */
export const Cursor = () => {
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const motionOff = useMotionOff();
  // Followed live: a window resized across 1024 (or a mouse plugged in) switches it.
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(FINE_POINTER);
    const read = () => setFine(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    registerGsap();
    const el = ref.current;
    const label = labelRef.current;
    if (!el || !label || motionOff || !fine) return;
    document.documentElement.dataset.customCursor = "";
    // One design px at this width: the sizes scale with the root, as the page does.
    let unit = 1;
    const measure = () => {
      unit = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    const pos = { x: -100, y: -100 };
    const target = { x: -100, y: -100 };
    let lockedTo: DOMRect | null = null;
    // Cheap per-frame writes: no tween parsing, and none at rest.
    const setX = gsap.quickSetter(el, "x", "px");
    const setY = gsap.quickSetter(el, "y", "px");
    // Off screen until the pointer is known, not a sliver in the page's corner.
    setX(pos.x);
    setY(pos.y);

    const tick = (_t: number, dtMs: number) => {
      const k = 1 - Math.pow(1 - LERP, dtMs / (1000 / 60));
      const goal = lockedTo ? { x: lockedTo.left + lockedTo.width / 2, y: lockedTo.bottom + (LINE * unit) / 2 } : target;
      const dx = goal.x - pos.x;
      const dy = goal.y - pos.y;
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return;
      pos.x += dx * k;
      pos.y += dy * k;
      setX(pos.x);
      setY(pos.y);
    };
    gsap.ticker.add(tick);

    // The colour flips at once, outside the tween; empty is the class's ink.
    const shape = (w: number, h: number, text = "", color = "") => {
      label.textContent = text;
      el.style.backgroundColor = color;
      gsap.to(el, { width: w, height: h, duration: duration(200), ease: EASE_ENTER, overwrite: "auto" });
      gsap.to(label, { opacity: text ? 1 : 0, duration: duration(200) });
    };
    const move = (event: PointerEvent) => {
      // The first move places it under the pointer instead of flying in.
      if (target.x === -100) {
        pos.x = event.clientX;
        pos.y = event.clientY;
        setX(pos.x);
        setY(pos.y);
      }
      target.x = event.clientX;
      target.y = event.clientY;
    };
    const over = (event: PointerEvent) => {
      const node = event.target instanceof Element ? event.target : null;
      const labelled = node?.closest<HTMLElement>("[data-cursor]");
      if (labelled) {
        lockedTo = null;
        shape(BIG * unit, BIG * unit, labelled.dataset.cursor);
        return;
      }
      const link = node?.closest<HTMLElement>("a:not([data-cursor-plain]), button:not([data-cursor-plain])");
      if (link) {
        lockedTo = link.getBoundingClientRect();
        shape(lockedTo.width, LINE * unit, "", getComputedStyle(link).color);
        return;
      }
      lockedTo = null;
      shape(SIZE * unit, SIZE * unit);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    const unlock = () => (lockedTo = null);
    window.addEventListener("scroll", unlock, { passive: true });
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", unlock);
      delete document.documentElement.dataset.customCursor;
    };
  }, [motionOff, fine]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-cursor-dot
      className="pointer-events-none fixed left-0 top-0 z-50 flex will-change-transform size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-ink [html:not([data-custom-cursor])_&]:hidden"
    >
      <span ref={labelRef} className="text-body-s text-on-dark opacity-0" />
    </div>
  );
};
