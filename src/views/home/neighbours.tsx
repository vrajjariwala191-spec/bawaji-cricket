"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { MarkSquare } from "@/components/ui/pinwheel";
import { SectionLabel } from "@/components/ui/section-label";
import type { homeNeighbours } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { fl } from "@/lib/breakpoints";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";
import { useLiveWind, windFactor } from "@/lib/live-wind";
import { figmaText } from "@/utils/figma-text";

import { DistanceIllustration } from "./distance-illustration";

export interface NeighboursProps {
  content: typeof homeNeighbours;
}

/** One rotor turn (handoff: 6 s, scaled by the live wind). */
const TURN_S = 6;

/**
 * Figma 7860:5473 · 8005:5669 · 8010:5679 · 8014:5735. 1440 / 1024: three
 * cards on the grid; 768 / 390: 300 × 520 cards in a horizontal scroller
 * with a scroll indicator 24 below.
 */
const CARD_H = fl(690, 560, 520, 520);
/** Copy width: 285 (360 on the distance card) at 1440, the card's inner width below. */
const COPY_W = fl(285, 251, 236, 252);
const DISTANCE_COPY_W = fl(360, 251, 236, 252);
/** The village photo, inset 12 in its card. */
const VILLAGE_PHOTO_H = fl(440, 342, 314, 338);
/** Distance card: mark → title. */
const MARK_TITLE = fl(16, 24, 24, 24);

/** The scroller's visible share and position, for the indicator (0–1). */
interface ScrollState {
  size: number;
  start: number;
}

/** 05 Neighbours — Figma 7860:5473. */
export const Neighbours = ({ content }: NeighboursProps) => {
  const ref = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLUListElement>(null);
  const [scroll, setScroll] = useState<ScrollState>({ size: 1, start: 0 });
  const { birds, village, distance } = content;

  // The indicator follows the scroller: thumb = visible share, offset = scrolled share.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const { scrollWidth, clientWidth, scrollLeft } = el;
      setScroll({
        size: clientWidth / scrollWidth,
        start: scrollLeft / scrollWidth,
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", queue, { passive: true });
    const observer = new ResizeObserver(queue);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", queue);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Rotors turn faster or slower with the live wind (handoff: "скорость от живого ветра").
  const wind = useLiveWind();
  const spins = useRef<gsap.core.Tween[]>([]);
  useEffect(() => {
    spins.current.forEach((t) => t.timeScale(windFactor(wind.speed)));
  }, [wind.speed]);

  useGsap(ref, ({ reduced, touch }) => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const rotors = q("[data-rotor]");
    const line = root.querySelector("[data-distance]");
    spins.current = [];

    if (reduced) {
      gsap.from(q("[data-card]"), {
        opacity: 0,
        duration: duration(200),
        scrollTrigger: { trigger: root, start: "top 80%" },
      });
      return;
    }

    // Cards rise one after another, left to right.
    gsap.from(q("[data-card]"), {
      y: 40,
      opacity: 0,
      duration: duration(600, touch),
      ease: EASE_ENTER,
      stagger: 0.08,
      scrollTrigger: { trigger: q("[data-cards]")[0], start: "top 80%" },
    });

    rotors.forEach((rotor) => {
      // Turn round the hub (the circle after the group), in the SVG's own
      // units — a CSS transform-origin on an SVG group is ignored by GSAP and
      // the blades swung off their towers.
      const hub = rotor.nextElementSibling;
      const svgOrigin = hub ? `${hub.getAttribute("cx")} ${hub.getAttribute("cy")}` : undefined;
      spins.current.push(gsap.to(rotor, { svgOrigin, rotation: 360, duration: TURN_S, ease: "none", repeat: -1 }));
    });

    spins.current.forEach((t) => t.timeScale(windFactor(wind.speed)));

    // The distance to the home draws in once its card is on screen.
    if (line) {
      gsap.fromTo(
        line,
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: duration(800, touch),
          ease: EASE_ENTER,
          scrollTrigger: {
            trigger: q("[data-card='distance']")[0],
            start: "top 60%",
          },
        },
      );
    }
  });

  const card = "relative shrink-0 overflow-clip w-300 lg:w-auto";

  return (
    <section
      ref={ref}
      data-figma="7860:5473"
      aria-labelledby="neighbours-title"
      className="mt-section flex flex-col items-center px-margin"
      style={{ "--card-h": CARD_H, "--copy-w": COPY_W } as React.CSSProperties}
    >
      <SectionLabel>{content.label}</SectionLabel>
      <h2
        id="neighbours-title"
        className="trail-h2 mt-label-title text-h2 font-medium text-ink text-center text-balance md:whitespace-nowrap"
      >
        {content.title}
      </h2>

      <ul
        ref={scroller}
        data-cards
        aria-label={content.title}
        className="-mx-margin mt-head-content flex w-[calc(100%_+_2_*_var(--space-margin))] gap-20 overflow-x-auto px-margin [scrollbar-width:none] lg:mx-0 lg:grid lg:w-full lg:grid-cols-3 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <li
          data-card
          data-cursor="View"
          className={`${card} bg-page`}
          style={{ height: CARD_H }}
        >
          <Image
            src={birds.photo}
            alt=""
            fill
            sizes="(max-width: 560px) 76.92vw, (max-width: 768px) 39.06vw, 31vw"
            className="object-cover"
          />
          <div className="absolute left-card top-card w-(--copy-w)">
            <h3 className="text-h3 font-medium text-ink">
              {figmaText(birds.title)}
            </h3>
            <p className="mt-16 text-body-m text-muted">{birds.text}</p>
          </div>
          <MarkSquare tone="glass" className="absolute bottom-card left-card" />
        </li>

        <li
          data-card
          className={`${card} bg-surface`}
          style={{ height: CARD_H }}
        >
          <div
            data-cursor="View"
            className="absolute inset-x-12 top-12"
            style={{ height: VILLAGE_PHOTO_H }}
          >
            <Image
              src={village.photo}
              alt=""
              fill
              sizes="(max-width: 560px) 70.77vw, (max-width: 768px) 35.94vw, 29vw"
              className="object-cover"
            />
            <MarkSquare tone="ink" className="absolute bottom-20 right-20" />
          </div>
          <div
            className="absolute left-card w-(--copy-w)"
            style={{
              top: `calc(var(--spacing) * 12 + ${VILLAGE_PHOTO_H} + var(--space-card))`,
            }}
          >
            <h3 className="text-h3 font-medium text-ink">
              {figmaText(village.title)}
            </h3>
            <p className="mt-16 text-body-m text-muted">{village.text}</p>
          </div>
        </li>

        <li
          data-card="distance"
          className={`${card} bg-accent`}
          style={{ height: CARD_H }}
        >
          <DistanceIllustration
            label={distance.label}
            className="absolute inset-x-0 bottom-0"
          />
          <div className="relative flex flex-col items-center pt-card text-center">
            <MarkSquare tone="page" className="relative" />
            <h3
              className="text-h3 font-medium text-on-dark"
              style={{ marginTop: MARK_TITLE, width: DISTANCE_COPY_W }}
            >
              {figmaText(distance.title)}
            </h3>
            <p
              className="mt-16 text-body-m text-on-dark-soft"
              style={{ width: DISTANCE_COPY_W }}
            >
              {distance.text}
            </p>
          </div>
        </li>
      </ul>

      {/* 768 / 390: the scroller's indicator — track = content width, thumb = visible share. */}
      <div
        aria-hidden="true"
        className="relative mt-24 h-2 w-full bg-line lg:hidden"
      >
        <span
          data-scroll-thumb
          className="absolute inset-y-0 bg-ink"
          style={{
            left: `${scroll.start * 100}%`,
            width: `${scroll.size * 100}%`,
          }}
        />
      </div>
    </section>
  );
};
