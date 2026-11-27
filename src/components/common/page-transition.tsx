"use client";

// 📖 Docs: obsidian/frontend/components/common.md → "Page transition"

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useMotionOff } from "@/hooks/use-motion-off";
import { gsap, registerGsap } from "@/lib/gsap";
import { markArriving, markOpen } from "@/lib/text-reveal";

/** The rows rise over this long at most; a row a little out of line, as the hero folds on scroll. */
const RISE_S = 0.65;
const STEP_S = 0.055;
const SCATTER = 1.6;
/** How long the new page may ask for its images under the modules. */
const LOAD_WAIT_MS = 1500;
/** After that, its entrance runs its course before anyone sees it. */
const SETTLE_MS = 250;

const scatter = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** The first screen's images have arrived and decoded, or the wait is over. */
const firstScreenReady = () => {
  const images = Array.from(document.images).filter((image) => {
    const box = image.getBoundingClientRect();
    return box.width > 0 && box.top < window.innerHeight && box.bottom > 0;
  });
  const posters = Array.from(document.querySelectorAll("video"))
    .filter((video) => video.poster && video.getBoundingClientRect().top < window.innerHeight)
    .map((video) => {
      const image = new window.Image();
      image.src = video.poster;
      return image;
    });
  return Promise.race([
    Promise.all([...images, ...posters].map((image) => image.decode().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, LOAD_WAIT_MS)),
  ]);
};

/**
 * Page-coloured modules rise row by row over the page, as the hero folds on
 * scroll (Diana's pick, variant 3). The new page loads and settles behind them,
 * so none of it is seen arriving, and they go on upwards to open it.
 */
export const PageTransition = () => {
  const ref = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const motionOff = useMotionOff();
  const covering = useRef(false);
  const delays = useRef<number[]>([]);

  useEffect(() => {
    registerGsap();
  }, []);

  const cover = (onCovered: () => void) => {
    const root = ref.current;
    if (!root) return;
    const size = probe.current?.offsetWidth || 92;
    const cols = Math.ceil(window.innerWidth / size);
    const rows = Math.ceil(window.innerHeight / size);
    const order: number[] = [];
    const cells: HTMLElement[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const cell = document.createElement("span");
        cell.dataset.arrival = "";
        cell.className = "absolute bg-page opacity-0";
        // A pixel over the neighbours, so fractional modules leave no hairlines.
        Object.assign(cell.style, { left: `${size * x}px`, top: `${size * y}px`, width: `${size + 1}px`, height: `${size + 1}px` });
        root.append(cell);
        cells.push(cell);
        order.push(rows - 1 - y + scatter(y * cols + x + 1) * SCATTER);
      }
    }
    const step = Math.min(STEP_S, RISE_S / Math.max(...order));
    delays.current = order.map((at) => at * step);
    const tl = gsap.timeline({ onComplete: onCovered });
    cells.forEach((cell, i) => tl.set(cell, { opacity: 1 }, delays.current[i]));
  };

  // Intercept same-site links to another page.
  useEffect(() => {
    if (motionOff) return;
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      event.preventDefault();
      covering.current = true;
      markArriving();
      gsap.set(ref.current, { pointerEvents: "auto" });
      cover(() => router.push(url.pathname + url.search + url.hash));
    };
    // Capture phase: Next's <Link> handles the click on the way up and would
    // navigate first; preventing it here makes <Link> stand down.
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  });

  // The new page is there behind the modules: once it is ready they go on upwards.
  useEffect(() => {
    if (!covering.current) return;
    covering.current = false;
    window.scrollTo(0, 0);
    const root = ref.current;
    let tl: gsap.core.Timeline | undefined;
    let cancelled = false;
    void firstScreenReady().then(() => {
      if (cancelled || !root) return;
      markOpen();
      const cells = Array.from(root.querySelectorAll<HTMLElement>("[data-arrival]"));
      tl = gsap.timeline({
        delay: SETTLE_MS / 1000,
        onComplete: () => {
          cells.forEach((cell) => cell.remove());
          gsap.set(root, { pointerEvents: "none" });
        },
      });
      cells.forEach((cell, i) => tl?.set(cell, { opacity: 0 }, delays.current[i]));
    });
    return () => {
      cancelled = true;
      tl?.progress(1).kill();
    };
  }, [pathname]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <span ref={probe} className="absolute size-(--module) opacity-0" />
    </div>
  );
};
