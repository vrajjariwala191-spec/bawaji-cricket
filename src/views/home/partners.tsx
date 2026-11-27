"use client";

import { useEffect, useRef } from "react";

import { SectionLabel } from "@/components/ui/section-label";
import type { homePartners } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { fl } from "@/lib/breakpoints";
import { duration, gsap } from "@/lib/gsap";

export interface PartnersProps {
  content: typeof homePartners;
}

/** 40 px/s marquee scroll speed */
const SPEED = 40;
const START_X = fl(-60, -40, -30, -24);
const GAP = fl(56, 36, 30, 24);
const STRIP_H = fl(161, 129, 113, 97);
const SEP_K = fl(1, 0.8, 0.68, 0.51);
const sep = (n: number) => `calc(${n} * var(--sep-k))`;

/** Cricket ball seam separator icon */
const SeparatorCricket = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className="size-full text-ink"
  >
    <circle cx="10" cy="10" r="8" />
    <path d="M7 3.5C8.8 5.5 9.8 7.6 9.8 10s-1 4.5-2.8 6.5" strokeDasharray="1.5 1.5" />
    <path d="M13 3.5C11.2 5.5 10.2 7.6 10.2 10s1 4.5 2.8 6.5" strokeDasharray="1.5 1.5" />
  </svg>
);

export const Partners = ({ content }: PartnersProps) => {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced, touch }) => {
    const root = ref.current;
    const track = root?.querySelector<HTMLElement>("[data-track]");
    if (!root || !track) return;
    const logos = gsap.utils.toArray<HTMLElement>("[data-logo]", track);
    if (reduced) return;

    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    let x = 0;
    let paused = false;
    let period = track.scrollWidth / 2;
    const ro = new ResizeObserver(() => {
      period = track.scrollWidth / 2;
    });
    ro.observe(track);

    const tick = (_t: number, dtMs: number) => {
      if (paused || !period) return;
      x = (x - (SPEED * remPx * dtMs) / 1000) % period;
      gsap.set(track, { x });
    };

    let running = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) gsap.ticker.add(tick);
      else if (!entry.isIntersecting && running) gsap.ticker.remove(tick);
      running = entry.isIntersecting;
    });
    io.observe(root);

    const stopRow = () => {
      io.disconnect();
      ro.disconnect();
      gsap.ticker.remove(tick);
    };
    if (touch) return stopRow;

    const enter = (logo: HTMLElement) => {
      paused = true;
      gsap.to(logo, { opacity: 1, duration: duration(200) });
    };
    const leave = (logo: HTMLElement) => {
      paused = false;
      gsap.to(logo, { opacity: "", duration: duration(200), clearProps: "opacity" });
    };
    const offs = logos.map((logo) => {
      const on = () => enter(logo);
      const off = () => leave(logo);
      logo.addEventListener("mouseenter", on);
      logo.addEventListener("mouseleave", off);
      return () => {
        logo.removeEventListener("mouseenter", on);
        logo.removeEventListener("mouseleave", off);
      };
    });
    return () => {
      stopRow();
      offs.forEach((off) => off());
    };
  });

  const set = (copy: number) =>
    content.logos.map((logo) => (
      <li
        key={`${copy}-${logo.name}`}
        className="flex shrink-0 items-center"
        style={{ gap: GAP, paddingRight: GAP }}
        aria-hidden={copy > 0}
      >
        <span
          data-logo
          className="flex items-center gap-3 text-ink opacity-50 select-none cursor-default whitespace-nowrap"
        >
          <span className={`text-[1.2rem] md:text-[1.55rem] uppercase ${logo.style}`}>
            {logo.name}
          </span>
          {"tag" in logo && logo.tag ? (
            <span className="rounded border border-ink/25 px-2 py-0.5 text-[0.62rem] font-mono font-bold tracking-widest text-muted uppercase">
              {logo.tag}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="relative flex items-center justify-center opacity-30"
          style={{ width: sep(20), height: sep(20) }}
        >
          <SeparatorCricket />
        </span>
      </li>
    ));

  return (
    <section
      ref={ref}
      data-figma="7860:5542"
      aria-labelledby="partners-title"
      className="mt-section flex flex-col items-center overflow-clip"
      style={{ "--sep-k": SEP_K } as React.CSSProperties}
    >
      <SectionLabel>{content.label}</SectionLabel>
      <h2
        id="partners-title"
        className="trail-h2 mt-label-title text-h2 font-medium text-ink text-center text-balance md:whitespace-nowrap"
      >
        {content.title}
      </h2>
      <div className="relative mt-head-content w-full" style={{ height: STRIP_H }}>
        <span aria-hidden="true" className="absolute inset-x-margin top-0 h-1 bg-ink opacity-15" />
        <span aria-hidden="true" className="absolute inset-x-margin bottom-0 h-1 bg-ink opacity-15" />
        <ul
          data-track
          className="absolute bottom-1 top-0 flex w-max items-center"
          style={{ left: START_X }}
        >
          {set(0)}
          {set(1)}
        </ul>
      </div>
    </section>
  );
};
