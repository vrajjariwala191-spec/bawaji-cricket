"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";

import { useRobot } from "@/components/common/robot-view";
import { SectionLabel } from "@/components/ui/section-label";
import type { homeWhatWeDo } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { fl } from "@/lib/breakpoints";
import { duration, gsap } from "@/lib/gsap";

export interface WhatWeDoProps {
  content: typeof homeWhatWeDo;
}

/** Figma per frame (1440 / 1024 / 768 / 390): 7876:5343 · 8005:5565 · 8010:5575 · 8014:5631. */
const PHOTO_W = fl(150, 112, 97, 69);
const PHOTO_H = fl(72, 54, 47, 34);
/** Text → photo → text. */
const PHOTO_GAP = fl(20, 15, 12, 10);
/** Row top → photo top. */
const PHOTO_TOP = fl(8, 5, 5, 3);
/** Row to row (line + the gap between rows: 86 + 10, 64 + 8, 56 + 8, 40 + 6). */
const ROW_STEP = fl(96, 72, 64, 46);
/** Half the gap between rows: the leading the rows' line box adds above and below. */
const HALF_GAP = [5, 4, 4, 3] as const;

const SHAPE = {
  pill: { width: PHOTO_W, radius: "rounded-full", cols: 6 },
  rect: { width: PHOTO_W, radius: "", cols: 6 },
  circle: { width: PHOTO_H, radius: "rounded-full", cols: 3 },
} as const;

/** The veil's rows of modules; its columns are per shape. */
const VEIL_ROWS = 3;

/** Words not yet reached by the scroll (Figma: line 3 at .18, its photo at .3). */
const PALE = 0.18;
const PHOTO_PALE = 0.3;

const Words = ({ text, pale, className = "" }: { text: string; pale: boolean; className?: string }) => (
  <span className={className}>
    {text.split(" ").map((word, i) => (
      <span key={i}>
        {i > 0 && " "}
        <span data-word style={pale ? { opacity: PALE } : undefined}>
          {word}
        </span>
      </span>
    ))}
  </span>
);

/** 02 What we do — Figma 7876:5343. */
export const WhatWeDo = ({ content }: WhatWeDoProps) => {
  const ref = useRef<HTMLElement>(null);
  const robot = useRobot();

  useGsap(ref, ({ reduced, touch }) => {
    const root = ref.current;
    if (!root) return;
    const lines = gsap.utils.toArray<HTMLElement>("[data-line]", root);

    if (reduced) {
      gsap.set(root.querySelectorAll("[data-word]"), { opacity: 1 });
      return;
    }

    lines.forEach((line) => {
      const words = line.querySelectorAll("[data-word]");
      const veil = line.querySelectorAll("[data-photo-veil]");
      gsap.set(words, { opacity: PALE });
      gsap.set(veil, { opacity: 1 - PHOTO_PALE });
      // Words darken as the line climbs to the middle of the screen.
      gsap.to(words, {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: line, start: "top 75%", end: "center 50%", scrub: true },
      });
      // Once the line is dark, the veil's modules drop out in random order.
      gsap.to(veil, {
        opacity: 0,
        duration: 0.01,
        ease: "none",
        stagger: { amount: duration(600, touch), from: "random" },
        scrollTrigger: {
          trigger: line,
          start: "center 50%",
          toggleActions: "play none none reverse",
        },
      });
    });

  });

  const [h1, h2, h3, h4] = HALF_GAP;

  return (
    <section
      ref={ref}
      data-figma="7876:5343"
      aria-labelledby="what-we-do-title"
      className="mt-section flex flex-col items-center"
    >
      <SectionLabel>{content.label}</SectionLabel>
      {/* Inline rows: the line box is one row step, so its half-leading is
          taken back above the first row and below the last. */}
      <h2
        id="what-we-do-title"
        className="text-center text-h1 font-medium text-ink"
        style={{
          lineHeight: ROW_STEP,
          marginTop: `calc(var(--space-label-title) - ${fl(h1, h2, h3, h4)})`,
          marginBottom: `calc(${fl(h1, h2, h3, h4)} * -1)`,
        }}
      >
        {content.lines.map((line) => {
          const [head, tail] = line.before;
          const shape = SHAPE[line.photo.shape];
          return (
            <span key={head} data-line className="block whitespace-nowrap">
              {/* 768 breaks after the head; it ends its row there. */}
              <Words text={head} pale={!robot} className="md:to-tablet:trail-h1" />{" "}
              <br className="hidden md:to-tablet:inline" />
              <Words text={tail} pale={!robot} className="trail-h1" />
              {/* 390 breaks before the photo, which then starts its row. */}
              <br className="md:hidden" />
              <span
                data-photo
                className={`relative inline-block overflow-hidden align-top md:ms-(--gap) ${shape.radius}`}
                style={
                  {
                    "--gap": PHOTO_GAP,
                    width: shape.width,
                    height: PHOTO_H,
                    marginTop: `calc(${PHOTO_TOP} + ${fl(h1, h2, h3, h4)})`,
                    marginInlineEnd: PHOTO_GAP,
                  } as CSSProperties
                }
              >
                <Image src={line.photo.src} alt="" fill sizes="(min-width: 1441px) 10.42vw, 150px" className="object-cover" />
                {/* The page colour over the photo reads as the photo at PHOTO_PALE. */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${shape.cols}, 1fr)`,
                    gridTemplateRows: `repeat(${VEIL_ROWS}, 1fr)`,
                  }}
                >
                  {Array.from({ length: shape.cols * VEIL_ROWS }, (_, i) => (
                    <span key={i} data-photo-veil className="bg-page opacity-0" />
                  ))}
                </span>
              </span>
              <Words text={line.after} pale={!robot} className="trail-h1" />
            </span>
          );
        })}
      </h2>
    </section>
  );
};
