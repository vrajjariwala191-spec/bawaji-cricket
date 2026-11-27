"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";

import { SectionLabel } from "@/components/ui/section-label";
import type { homeProcess } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { useScroll } from "@/hooks/smooth-scroll/use-scroll";
import { BPS, fl, st } from "@/lib/breakpoints";
import { photoWindowCropped } from "@/lib/photo-window";
import { figmaText } from "@/utils/figma-text";
import { duration, EASE_ENTER, EASE_SCROLL, gsap, ScrollTrigger } from "@/lib/gsap";

export interface ProcessProps {
  content: typeof homeProcess;
}

/**
 * Time-lapse box per frame (1440 / 1024 / 768 / 390): 7860:5432 · 8005:5628 ·
 * 8010:5638 · 8014:5694 — the content width, 690 / 499 / 369 / 440 tall.
 */
const BOX_W = "calc(var(--vw) - 2 * var(--space-margin))";
const BOX_H = fl(690, 499, 369, 440);
const BOX_NOW = `var(--box-h, ${BOX_H})`;
/**
 * The frame the photos and squares are composed on, in Figma's shape (`--f-r`:
 * 1360 × 690 from 768 up, 350 × 440 below), big enough to cover the box. It is
 * the box itself at the reference widths; anywhere else the photos keep their shape.
 */
const FRAME = { w: "var(--f-w)", h: "var(--f-h)" };
const FRAME_VARS = {
  "--f-h": `max(${BOX_W} / var(--f-r), ${BOX_NOW})`,
  "--f-w": "calc(var(--f-h) * var(--f-r))",
} as CSSProperties;
/** The frame centred across the box; a low window takes a third of the trim off its top, the rest off the bottom, so sky and field both stay. */
const FRAME_L = `(${BOX_W} - var(--f-w)) / 2`;
const FRAME_T = `(${BOX_NOW} - var(--f-h)) * 0.35`;
const BAR_GAP = st(24, 28, 28, 28);
/** Under the timeline when the block is too tall for the screen: the gutter (design px, scaled with the root). */
const PIN_MARGIN = 20;
const HEADING_H = "var(--type-body-s-line) + var(--space-label-title) + var(--type-h2-line) + var(--spacing-head-content)";
/** The screen less the header, the timeline (45 tall) and a margin. */
const ROOM = `100svh - var(--space-header) - ${BAR_GAP} - var(--spacing) * 45 - var(--gutter)`;
/**
 * Figma's size; a window too low for it trims the box to fit, heading aside
 * (Diana, 2026-11-02). A roomier screen has nothing to spare around the pinned
 * block (Diana, 2026-11-03): the box grows until block and heading fill it, as
 * far as `--box-cap` of its width.
 */
const BOX_H_FIT = `min(${ROOM}, max(${BOX_H}, min(${ROOM} - (${HEADING_H}), ${BOX_W} * var(--box-cap))))`;
/** A stage photo's crop as the variables `.bp-crop` reads: one for 768 and up, one for 390. */
const cropVars = ({ wide, base }: (typeof homeProcess)["stages"][number]["crop"]) =>
  Object.fromEntries(
    BPS.flatMap((bp) => {
      const [l, t, w, h] = bp === "base" ? base : wide;
      return [
        [`--crop-l-${bp}`, `calc(${FRAME_L} + var(--f-w) * ${l / 100})`],
        [`--crop-t-${bp}`, `calc(${FRAME_T} + var(--f-h) * ${t / 100})`],
        [`--crop-w-${bp}`, `calc(var(--f-w) * ${w / 100})`],
        [`--crop-h-${bp}`, `calc(var(--f-h) * ${h / 100})`],
        [`--fit-${bp}`, "fill"],
      ];
    }),
  ) as CSSProperties;
/** 1440 / 1024 / 768 draw the squares as the 1440 composition scaled with the frame. */
const UNIT = "calc(var(--f-h) / 690)";
const SQUARE = 115;
/** The module squares the next stage arrives in, round the turbine (7860:5436 · 8005:5632), 1440 px. */
const SQUARES_LG: readonly (readonly [number, number])[] = [
  [565, 0], [565, 115], [680, 115], [450, 230], [565, 230], [680, 230],
  [565, 345], [680, 345], [795, 345], [450, 460], [565, 460],
];
/** 768 (8010:5642): the same shape one square right and up, in 1440 px. */
const SQUARES_MD: readonly (readonly [number, number])[] = [
  [680, 0], [795, 0], [565, 115], [680, 115], [795, 115],
  [680, 230], [795, 230], [910, 230], [565, 345], [680, 345],
];
/** The whole box on modules: the change has to read on the sky and the field too, where two stages look alike (Diana, 2026-11-02). */
const grid = (cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)] as const);
const GRID_WIDE = grid(12, 6);
const GRID_BASE = grid(4, 6);
/** A square fades in under a soft page-coloured tile that clears to the next stage. */
const TILE_OPACITY = 0.5;
const TILE_LIFE = 600;
/** Each square's own fade in, so it never pops (smoother switch, 2026-11-07). */
const SQUARE_FADE = 400;
/** The squares land over this long, in random order. */
const LANDING = 900;
/** The stage word slides and the stage copy cross-fades over this long. */
const WORD_MS = 600;
const TEXT_MS = 500;
const PREPARE_PER_FRAME = 8;
/** Timeline: ticks at thirds of the box width (7860:5462 …). */
const TICKS = [0, 1 / 3, 2 / 3, 1];
/** 1440 states give the bar in 1440 px (the box is 1360): 8 · 453 · 843 · 1352. */
const BAR_DESIGN_W = 1360;
/** The scrub handle: 16 × 16 at 1440, 12 × 16 below; the bar ends at its centre. */
const HANDLE_W = fl(16, 12, 12, 12);
const HALF_HANDLE = `calc(${HANDLE_W} / 2)`;

/**
 * One frame's window squares on a grid of flush tracks (no seams between
 * them), `origin` in from the box's left edge; each square shows its part of
 * the one frame. `group` = the frame set it belongs to.
 */
const Squares = ({
  group,
  cells,
  rest = [],
  size,
  origin,
  top,
  className,
}: {
  group: string;
  /** [column, row], 0-based. */
  cells: readonly (readonly [number, number])[];
  /** The squares Figma's "arriving" frames hold still. */
  rest?: readonly (readonly [number, number])[];
  size: string;
  /** Where the grid starts in the box. */
  origin: string;
  top: string;
  className: string;
}) => (
  <div
    aria-hidden="true"
    className={`absolute ${className}`}
    style={{
      left: origin,
      top,
      gridTemplateColumns: `repeat(${Math.max(...cells.map(([c]) => c)) + 1}, ${size})`,
      gridTemplateRows: `repeat(${Math.max(...cells.map(([, r]) => r)) + 1}, ${size})`,
    }}
  >
    {cells.map(([c, r]) => (
      <div
        key={`${c}-${r}`}
        data-square={group}
        data-rest={rest.some(([x, y]) => x === c && y === r) ? "" : undefined}
        className="relative opacity-0"
        style={{
          gridColumn: c + 1,
          gridRow: r + 1,
          ...photoWindowCropped(
            FRAME,
            `calc(${origin} - (${FRAME_L}) + ${size} * ${c})`,
            `calc(${top} - (${FRAME_T}) + ${size} * ${r})`,
          ),
        }}
      >
        <span className="absolute inset-0 bg-page opacity-0" />
      </div>
    ))}
  </div>
);

/** 1440 px positions → grid cells: the squares sit on modules from x = -10 (the tile offset 30 less the margin 40). */
const LG_ORIGIN = -10;
const toCells = (list: readonly (readonly [number, number])[]) =>
  list.map(([x, y]) => [(x - LG_ORIGIN) / SQUARE, y / SQUARE] as const);

type Breaks = Partial<Record<"xl" | "lg", readonly string[]>>;

/** A `<br>` shown only at the frames that break there. */
const BR_CLASS = { xl: "hidden xl:inline", lg: "hidden lg:inline xl:hidden", both: "hidden lg:inline" } as const;

/**
 * Stage copy with Figma's line ends where Chrome would wrap differently
 * (1440 / 1024, each fragment ends a line); 768 and 390 wrap at their width.
 */
const StageText = ({ text, breaks = {} }: { text: string; breaks?: Breaks }) => {
  const at = new Map<number, Set<"xl" | "lg">>();
  (["xl", "lg"] as const).forEach((bp) =>
    breaks[bp]?.forEach((end) => {
      const i = text.indexOf(end);
      if (i < 0) return;
      const k = i + end.length;
      at.set(k, (at.get(k) ?? new Set()).add(bp));
    }),
  );
  const cuts = [...at.keys()].sort((x, y) => x - y);
  const parts = [0, ...cuts].map((from, i) => text.slice(from, cuts[i] ?? text.length).trim());
  return parts.map((part, i) => {
    const bps = i > 0 ? at.get(cuts[i - 1]) : undefined;
    const cls = bps ? BR_CLASS[bps.size === 2 ? "both" : bps.has("xl") ? "xl" : "lg"] : "";
    return (
      <span key={i}>
        {i > 0 && (
          <>
            {" "}
            <br className={cls} />
          </>
        )}
        {part}
      </span>
    );
  });
};

export interface ProcessState {
  stage: number;
  /** Show the next stage in the squares (the page frame shows Run arriving; never at 390). */
  arriving: boolean;
  /** Bar width in 1440 design px (box 1360) — scaled to the box at every width. */
  bar: number;
}

/** 03 Process · Same field — Figma 7860:5427 · 8005:5623 · 8010:5633 · 8014:5689 (states: handoff). */
export const Process = ({ content }: ProcessProps) => {
  const ref = useRef<HTMLElement>(null);
  const lenis = useScroll((s) => s.lenis);
  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const jumpRef = useRef<(index: number) => void>(() => {});
  /** The last state the pixel-diff hook asked for; re-applied if setup re-runs. */
  const testState = useRef<ProcessState | null>(null);
  const { stages } = content;

  useGsap(
    ref,
    ({ reduced, touch, low }) => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const photos = q("[data-stage-photo]");
      const words = q("[data-stage-word]");
      const texts = q("[data-stage-text]");
      const squares = q("[data-square]");
      const bar = q("[data-bar]")[0];
      const handle = q("[data-handle]")[0];
      const d = (ms: number) => duration(reduced ? 200 : ms, touch);
      /** The squares of the frame on screen (each frame draws its own set). */
      const shown = () => squares.filter((s) => s.offsetParent !== null);
      /** The set is read ahead, not in the frame a stage changes: reading it forces a layout. */
      let live = shown();
      const onResize = () => {
        live = shown();
      };
      window.addEventListener("resize", onResize);
      /** A square shows its part of that stage's photo, in the crop of its own frame. */
      const paintSquare = (square: HTMLElement, stage: number) => {
        if (square.dataset.painted === String(stage)) return;
        square.dataset.painted = String(stage);
        const { photo, crop } = stages[stage];
        const [l, t, w, h] = square.dataset.square === "base" ? crop.base : crop.wide;
        square.style.backgroundImage = `url(${photo})`;
        square.style.setProperty("--crop-l", String(l / 100));
        square.style.setProperty("--crop-t", String(t / 100));
        square.style.setProperty("--crop-w", String(w / 100));
        square.style.setProperty("--crop-h", String(h / 100));
      };

      /** Scroll: the bar runs from the handle's half to the end less it. */
      // Written straight to the style, not through `gsap.set`: GSAP converts a
      // `calc()` width / left to px by inserting a probe element and reading it
      // back — a forced style + layout on every scroll frame of the pin (pass 1,
      // 2026-11-12). The values are the same strings.
      const setProgress = (t: number) => {
        bar.style.width = `calc(${HALF_HANDLE} + (100% - ${HANDLE_W}) * ${t})`;
        handle.style.left = `calc((100% - ${HANDLE_W}) * ${t})`;
      };
      /** A state's bar, as a share of the box, held inside the handle's travel. */
      const setBarShare = (f: number) => {
        const w = `clamp(${HALF_HANDLE}, 100% * ${f}, 100% - ${HALF_HANDLE})`;
        bar.style.width = w;
        handle.style.left = `calc(${w} - ${HALF_HANDLE})`;
      };

      const showStatic = (index: number) => {
        photos.forEach((p, i) => gsap.set(p, { autoAlpha: i === index ? 1 : 0 }));
        words.forEach((w, i) => gsap.set(w, { yPercent: i === index ? 0 : 100, autoAlpha: i === index ? 1 : 0 }));
        texts.forEach((t, i) => gsap.set(t, { autoAlpha: i === index ? 1 : 0 }));
        gsap.set(squares, { autoAlpha: 0 });
      };

      let current = stageRef.current;
      let tl: gsap.core.Timeline | null = null;
      /**
       * The next stage's arrival is made ready ahead, a few squares a frame,
       * while nothing else is going on: painting the squares and building their
       * animation in the frame the stage changes was the one hitch in this
       * scroll (a 50-60 ms frame at each change, 75-150 ms on a slower machine).
       */
      let prepareId = 0;
      let arrival: { stage: number; from: number; landing: gsap.core.Timeline; finish: () => void } | null = null;
      const startArrival = (stage: number, from: number) => {
        const landing = gsap.timeline({ paused: true });
        const rest = [...live];
        const add = (count: number) =>
          rest.splice(0, count).forEach((square) => {
            paintSquare(square, stage);
            const tile = square.firstElementChild;
            const at = d(LANDING) * Math.random();
            landing
              .set(tile, { opacity: TILE_OPACITY }, 0)
              .fromTo(square, { autoAlpha: 0 }, { autoAlpha: 1, duration: d(SQUARE_FADE), ease: EASE_ENTER, immediateRender: false }, at)
              .to(tile, { opacity: 0, duration: d(TILE_LIFE), ease: EASE_ENTER }, at);
          });
        const finish = () => {
          add(rest.length);
          const landed = d(LANDING + Math.max(TILE_LIFE, SQUARE_FADE));
          landing.set(photos[stage], { autoAlpha: 1 }, landed).set(photos[from], { autoAlpha: 0 }, landed).set(live, { autoAlpha: 0 }, landed);
        };
        arrival = { stage, from, landing, finish };
        const batch = () => {
          add(PREPARE_PER_FRAME);
          if (rest.length) prepareId = requestAnimationFrame(batch);
        };
        prepareId = requestAnimationFrame(batch);
      };
      const prepare = (stage: number, from: number) => {
        cancelAnimationFrame(prepareId);
        arrival?.landing.kill();
        arrival = null;
        if (stages[stage]) startArrival(stage, from);
      };
      const stop = () => {
        cancelAnimationFrame(prepareId);
        arrival?.landing.kill();
        window.removeEventListener("resize", onResize);
      };

      const goTo = (next: number) => {
        if (next === current) return;
        const from = current;
        current = next;
        stageRef.current = next;
        setStage(next);
        cancelAnimationFrame(prepareId);
        tl?.progress(1).kill();
        const dir = next > from ? 1 : -1;
        tl = gsap.timeline({ onComplete: () => prepare(next + dir, next) });
        tl.to(words[from], { yPercent: -100 * dir, autoAlpha: 0, duration: d(WORD_MS), ease: EASE_SCROLL }, 0)
          .fromTo(words[next], { yPercent: 100 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: d(WORD_MS), ease: EASE_SCROLL }, 0)
          .to(texts[from], { autoAlpha: 0, duration: d(TEXT_MS), ease: EASE_ENTER }, 0)
          .to(texts[next], { autoAlpha: 1, duration: d(TEXT_MS), ease: EASE_ENTER }, d(200));
        if (reduced) {
          tl.to(photos[from], { autoAlpha: 0, duration: d(200) }, 0).to(photos[next], { autoAlpha: 1, duration: d(200) }, 0);
          return;
        }
        // The next stage arrives in squares over the whole box, in random order.
        if (!arrival || arrival.stage !== next || arrival.from !== from) prepare(next, from);
        cancelAnimationFrame(prepareId);
        const ready = arrival as NonNullable<typeof arrival>;
        arrival = null;
        ready.finish();
        tl.add(ready.landing.paused(false), 0);
      };

      showStatic(current);
      setProgress(current / (stages.length - 1));

      // Test hook for the Figma pixel diffs (tools/qa/figma-diff.mjs --eval).
      const setState = (state: ProcessState) => {
        testState.current = state;
        current = state.stage;
        stageRef.current = state.stage;
        setStage(state.stage);
        showStatic(state.stage);
        setBarShare(state.bar / BAR_DESIGN_W);
        if (state.arriving && stages[state.stage + 1]) {
          // 390 has no window squares at rest (handoff): only in the animation.
          const still = shown().filter((s) => s.dataset.rest !== undefined);
          still.forEach((s) => paintSquare(s, state.stage + 1));
          gsap.set(still, { autoAlpha: 1 });
        }
      };
      Object.assign(root, { leewardSetState: setState });
      if (testState.current) setState(testState.current);

      // Under 560 tall nothing pins: the stage names are tabs.
      if (reduced || low) {
        jumpRef.current = (index) => goTo(index);
        return stop;
      }

      // The squares draw the files themselves, not next/image's: have them
      // before the block arrives, or the first pass shows empty squares.
      const warmed: HTMLImageElement[] = [];
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom+=100%",
        once: true,
        onEnter: () => {
          // Decoded too, not just fetched (pass 1, 2026-11-12): the squares'
          // first raster of a stage's photo was the one 51-58 ms frame left
          // at a stage change on a phone (hosted scroll test, 2/3 runs).
          stages.forEach((s) => {
            const image = new window.Image();
            image.decoding = "async";
            image.src = s.photo;
            image.decode().catch(() => {});
            warmed.push(image);
          });
          prepare(current + 1, current);
        },
      });

      // The block pins whole, heading included, and fills the screen.
      // In a window too low for all of it the heading is what goes off the top,
      // so the box keeps Figma's size if it can (Diana, 2026-11-02).
      gsap.set(root, { "--box-h": BOX_H_FIT });

      // Pinned for four screens; the scroll runs the clock on the one field.
      const pinned = root;
      const st = ScrollTrigger.create({
        trigger: pinned,
        start: () => {
              const header = document.querySelector("header")?.offsetHeight ?? 0;
              const room = window.innerHeight - header;
              return `top ${pinned.offsetHeight <= room ? header + (room - pinned.offsetHeight) / 2 : window.innerHeight - pinned.offsetHeight - (PIN_MARGIN * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 16}px`;
            },
        end: "+=400%",
        pin: true,
        // Before the triggers below it, whatever order they were made in: they count its length.
        refreshPriority: 1,
        invalidateOnRefresh: true,
        // The pinned box sits in a flex column, where GSAP turns spacing off by default.
        pinSpacing: true,
        scrub: true,
        // Each stage gets a quarter of the pin. The handle reaches a stage's
        // tick as that stage starts, so the word, text and active label always
        // name the stretch the handle is on; Run holds the last quarter.
        onUpdate: (self) => {
          const last = stages.length - 1;
          const t = Math.min(1, (self.progress * stages.length) / last);
          setProgress(t);
          goTo(Math.min(last, Math.floor(self.progress * stages.length)));
        },
      });
      ScrollTrigger.refresh();
      jumpRef.current = (index) => {
        // The start of that stage's quarter (its tick), a hair in.
        const y = st.start + ((st.end - st.start) * (index + 0.02)) / stages.length;
        if (lenis) lenis.scrollTo(y, { duration: d(800) });
        else window.scrollTo({ top: y, behavior: "smooth" });
      };
      return stop;
    },
    [lenis],
  );

  return (
    <section
      ref={ref}
      data-figma="7860:5427"
      aria-labelledby="process-title"
      className="mt-section flex flex-col items-center px-margin [--box-cap:1.4] [--f-r:0.7955] md:[--box-cap:1] md:[--f-r:1.971] lg:landscape:[--box-cap:0.5625]"
      style={FRAME_VARS}
    >
      <SectionLabel>{content.label}</SectionLabel>
      <h2 id="process-title" className="trail-h2 mt-label-title text-h2 font-medium text-ink text-center text-balance md:whitespace-nowrap">
        {figmaText(content.title)}
      </h2>

      <div data-pinned className="mt-head-content w-full">
        <div className="relative">
          <div
            data-cursor="View"
            className="relative w-full overflow-clip"
            style={{ height: BOX_NOW }}
          >
            {stages.map((s, i) => (
              <div key={s.name} data-stage-photo className="absolute inset-0 overflow-hidden" style={{ opacity: i === 0 ? 1 : 0 }}>
                <div className="bp-crop absolute" style={cropVars(s.crop)}>
                  <Image src={s.photo} alt="" fill sizes="(max-width: 560px) 230.77vw, 95vw" />
                </div>
              </div>
            ))}
            <Squares
              group="lg"
              cells={GRID_WIDE}
              rest={toCells(SQUARES_LG)}
              size={`calc(${UNIT} * ${SQUARE})`}
              origin={`calc(${FRAME_L} + ${UNIT} * ${LG_ORIGIN})`}
              top={`calc(${FRAME_T})`}
              className="hidden lg:grid"
            />
            <Squares
              group="md"
              cells={GRID_WIDE}
              rest={toCells(SQUARES_MD)}
              size={`calc(${UNIT} * ${SQUARE})`}
              origin={`calc(${FRAME_L} + ${UNIT} * ${LG_ORIGIN})`}
              top={`calc(${FRAME_T})`}
              className="hidden md:grid lg:hidden"
            />
            <Squares group="base" cells={GRID_BASE} size="var(--module)" origin="0px" top="0px" className="grid md:hidden" />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 z-2 bg-linear-to-b from-photo-shade-clear to-deep/75"
              style={{ height: fl(260, 188, 139, 198) }}
            />
            <div
              className="absolute right-0 z-2 overflow-hidden"
              style={{ left: fl(9, 7, 6, 4), bottom: fl(2, 0, 0, 0), height: fl(260, 188, 139, 198) }}
            >
              {stages.map((s, i) => (
                <p
                  key={s.name}
                  data-stage-word
                  aria-hidden={i !== stage}
                  className="text-fade-on-dark absolute bottom-0 left-0 text-display font-medium whitespace-nowrap"
                  style={{ opacity: i === 0 ? 1 : 0 }}
                >
                  {s.name}
                </p>
              ))}
            </div>
          </div>
          {/* 1440 / 1024 / 768: on the photo, from the bottom; 390: under it, muted. */}
          <div
            className="mt-24 grid w-full text-body-m text-muted md:absolute md:z-2 md:mt-0 md:w-(--text-w) md:text-on-dark"
            style={
              { left: `min(${fl(920, 586, 374, 0)}, 100% - ${fl(325, 315, 260, 0)})`, bottom: fl(17, 8, 6, 0), "--text-w": fl(325, 315, 260, 0) } as CSSProperties
            }
          >
            {stages.map((s, i) => (
              <p
                key={s.name}
                data-stage-text
                aria-hidden={i !== stage}
                className="col-start-1 row-start-1 self-end"
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <StageText text={s.text} breaks={"breaks" in s ? s.breaks : undefined} />
              </p>
            ))}
          </div>
        </div>

        <div className="relative h-45" style={{ marginTop: BAR_GAP }}>
          <span aria-hidden="true" className="absolute inset-x-0 top-8 h-1 bg-ink opacity-20" />
          <span data-bar aria-hidden="true" className="absolute left-0 top-7 h-2 bg-ink" style={{ width: HALF_HANDLE }} />
          {TICKS.map((t, i) => (
            <span
              key={t}
              aria-hidden="true"
              className="absolute top-4 h-8 w-1 bg-ink opacity-40"
              style={i === TICKS.length - 1 ? { right: 0 } : { left: `calc(100% * ${t})` }}
            />
          ))}
          <span data-handle aria-hidden="true" className="absolute top-0 h-16 bg-ink" style={{ left: 0, width: HANDLE_W }} />
          <ol className="absolute inset-x-0 top-24">
            {stages.map((s, i) => (
              <li
                key={s.name}
                // 390 centres the middle labels on their ticks.
                className={`absolute ${i > 0 && i < stages.length - 1 ? "to-phone:-translate-x-1/2" : ""}`}
                style={i === stages.length - 1 ? { right: 0 } : { left: `calc(100% * ${TICKS[i]})` }}
              >
                <button
                  type="button"
                  aria-current={i === stage ? "step" : undefined}
                  onClick={() => jumpRef.current(i)}
                  className={`block text-body-s transition-colors duration-[var(--duration-hover)] ease-entrance ${i === stage ? "text-ink" : "text-muted"}`}
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
