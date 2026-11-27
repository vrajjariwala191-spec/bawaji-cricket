"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { PlateButton } from "@/components/ui/plate-button";
import { RollingNumber } from "@/components/ui/rolling-number";
import { SectionLabel } from "@/components/ui/section-label";
import type { homePlanner } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { fl } from "@/lib/breakpoints";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";

export interface FieldPlannerProps {
  content: typeof homePlanner;
}

/**
 * The map frame at 1440 (785 × 673, modules of 115). The other frames scale
 * the same layers with their map box (1024: 482 × 645, 768: 354 × 606,
 * 390: 350 × 350), so every position on the map is a share of the box.
 */
const MAP_W = 785;
const MAP_H = 673;
const MODULE = 115;
/** The map tag sits 75 down, on the selection's left edge. */
const TAG_TOP = 75;
const x = (n: number) => `${(n / MAP_W) * 100}%`;
const y = (n: number) => `${(n / MAP_H) * 100}%`;
const px = (n: number) => `calc(var(--spacing) * ${n})`;

const MIN_OVERS = 10;
const MAX_OVERS = 50;
const STEP_OVERS = 5;
const KNOB = 18;
/** The selection grows from the module at 115 / 115 on the map. */
const ORIGIN = 115;
const MAX_ROWS = 4;

const layout = (overs: number) => {
  const cells = Math.max(2, Math.round(overs / 5));
  const rows = Math.min(MAX_ROWS, Math.max(1, Math.round(Math.sqrt((cells * 3) / 4))));
  const cols = Math.max(1, cells / rows);
  const pitchPoints = Math.min(12, Math.max(2, Math.round(cells * 1.2)));
  const dots = Array.from({ length: pitchPoints }, (_, i) => {
    const perLine = Math.max(1, Math.ceil(cols));
    return [i % perLine, 1 + Math.floor(i / perLine)] as const;
  });
  return { rows, cols, dots };
};

const inr = (n: number) => `₹ ${n.toLocaleString("en-IN")}`;

/** Fluid values of this block (Figma 7860:5385 · 8005:5578 · 8010:5588 · 8014:5644). */
const ROW_H = fl(55, 54, 52, 50);
const TERM_TOP = fl(17, 17, 16, 15);
const VALUE_TOP = fl(11, 12, 12, 12);
const CTA_TOP = fl(31, 32, 32, 32);

/**
 * 04 Landowners · Field planner adapted for Bawaji Cricket Grounds match booking.
 */
export const FieldPlanner = ({ content }: FieldPlannerProps) => {
  const ref = useRef<HTMLElement>(null);
  const [overs, setOvers] = useState<number>(content.defaultOvers ?? 20);
  const { rows, cols, dots } = layout(overs);

  useGsap(ref, ({ reduced, touch }) => {
    const grid = ref.current?.querySelectorAll("[data-grid-line]");
    if (!grid || reduced) return;
    gsap.from(grid, {
      opacity: 0,
      duration: duration(600, touch),
      ease: EASE_ENTER,
      scrollTrigger: { trigger: ref.current, start: "top 75%" },
    });
  });

  // Dots scale in / out as the format changes (200).
  useGsap(
    ref,
    ({ reduced }) => {
      if (reduced) return;
      const fresh = ref.current?.querySelectorAll("[data-dot]:not([data-seen])");
      if (!fresh?.length) return;
      fresh.forEach((d) => d.setAttribute("data-seen", ""));
      gsap.from(fresh, { scale: 0, duration: duration(200), ease: EASE_ENTER });
    },
    [overs],
  );

  const fillRatio = Math.max(0, Math.min(1, (overs - MIN_OVERS) / (MAX_OVERS - MIN_OVERS)));
  const fill = {
    "--fill-ratio": fillRatio,
  } as React.CSSProperties;

  const matchFormatName =
    overs === 20 ? "T20 (20 Overs)" : overs === 50 ? "ODI (50 Overs)" : `${overs} Overs Match`;

  return (
    <section
      ref={ref}
      id="planner"
      data-figma="7860:5385"
      aria-labelledby="planner-title"
      className="mt-section grid grid-cols-4 gap-x-gutter px-margin md:grid-cols-8 lg:grid-cols-12"
    >
      <div className="col-span-4 flex flex-col items-center text-center md:items-start md:text-left lg:col-span-5 xl:col-span-4">
        <SectionLabel>{content.label}</SectionLabel>
        <h2 id="planner-title" className="mt-label-title text-h2 font-medium text-ink">
          {content.title.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-title-text text-body-l text-muted">{content.lead}</p>
      </div>

      <div className="relative col-span-4 mt-head-content aspect-square overflow-clip md:col-start-5 md:row-span-2 md:row-start-1 md:mt-0 md:aspect-auto lg:col-span-6 lg:col-start-7 xl:col-span-7 xl:col-start-6">
        <Image
          src={content.map}
          alt=""
          fill
          sizes="(max-width: 560px) 160vw, (max-width: 768px) 140vw, (max-width: 1024px) 112vw, 83vw"
          className="object-cover"
        />
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={`v${i}`}
            data-grid-line
            aria-hidden="true"
            className="absolute inset-y-0 w-1 bg-on-dark opacity-30"
            style={{ left: x(i * MODULE) }}
          />
        ))}
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={`h${i}`}
            data-grid-line
            aria-hidden="true"
            className="absolute inset-x-0 h-1 bg-on-dark opacity-30"
            style={{ top: y(i * MODULE) }}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute"
          style={{ left: x(ORIGIN), top: y(ORIGIN), width: x(cols * MODULE), height: y(rows * MODULE) }}
        >
          <span className="absolute inset-0 bg-page opacity-20" />
          <span className="absolute inset-0 border-2 border-dashed border-on-dark" />
        </div>
        {dots.map(([c, line]) => (
          <span
            key={`${c}-${line}`}
            data-dot
            aria-hidden="true"
            className="absolute size-12 rounded-full border-2 border-on-dark bg-ink"
            style={{
              left: `calc(${x(ORIGIN + c * MODULE + MODULE / 2)} - ${px(6)})`,
              top: `calc(${y(ORIGIN + line * MODULE)} - ${px(6)})`,
            }}
          />
        ))}
        <p
          className="glass-light absolute border border-on-dark/50 px-10 py-6 text-body-s text-ink whitespace-nowrap"
          style={{ left: x(ORIGIN), top: y(TAG_TOP) }}
        >
          {overs} Overs Match · Floodlit Pitch
        </p>
      </div>

      <div
        className="col-span-4 mt-40 flex flex-col md:col-start-1 md:row-start-2 md:mt-32 lg:col-span-5 xl:col-span-4"
        style={{ "--cta-top": CTA_TOP } as React.CSSProperties}
      >
        <label className="flex justify-between text-body-s">
          <span className="text-muted">{content.sizeLabel}</span>
          <RollingNumber value={`${overs} Overs`} className="text-ink" />
        </label>
        <div
          className="relative mt-8 h-18"
          style={fill}
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-8 h-2 bg-ink" />
          <span
            aria-hidden="true"
            className="absolute top-0 size-18 rounded-full border-2 border-ink bg-page"
            style={{ left: `calc(100% * var(--fill-ratio) - ${px(KNOB / 2)})` }}
          />
          <input
            type="range"
            min={MIN_OVERS}
            max={MAX_OVERS}
            step={STEP_OVERS}
            value={overs}
            onChange={(e) => setOvers(Number(e.target.value))}
            aria-label={content.sizeLabel}
            aria-valuetext={`${overs} Overs`}
            data-cursor="Drag"
            className="absolute inset-0 w-full cursor-grab opacity-0"
          />
        </div>

        <dl className="mt-24 border-t border-line">
          {[
            [content.rows.overs, matchFormatName],
            [content.rows.boundary, content.boundary],
            [content.rows.slot, inr(overs * (content.ratePerOver ?? 250))],
          ].map(([term, value]) => (
            <div key={term} className="flex items-start justify-between border-b border-line" style={{ height: ROW_H }}>
              <dt className="text-body-m text-muted" style={{ paddingTop: TERM_TOP }}>
                {term}
              </dt>
              <dd className="text-title-l font-medium text-ink" style={{ paddingTop: VALUE_TOP }}>
                <RollingNumber value={value} />
              </dd>
            </div>
          ))}
        </dl>

        <PlateButton href={content.cta.href} stretch className="mt-(--cta-top) w-full md:w-auto md:self-start">
          {content.cta.label}
        </PlateButton>
        <p className="mt-24 text-center text-body-s text-muted whitespace-break-spaces md:text-left md:whitespace-normal">
          {content.note[0]} <br className="md:hidden" />
          {content.note[1]}
        </p>
      </div>
    </section>
  );
};
