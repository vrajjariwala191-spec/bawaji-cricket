"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { preload } from "react-dom";

import { buildRise, HeroTiles, type HeroTileSets, type RiseCell } from "@/components/ui/hero-tiles";
import { FilmLoop } from "@/components/ui/film-loop";
import { TextLink } from "@/components/ui/text-link";
import { useGsap } from "@/hooks/use-gsap";
import { cols, st, showAt, type Bp, type PerBp } from "@/lib/breakpoints";
import { figmaText } from "@/utils/figma-text";
import { duration, EASE_ENTER, gsap, ScrollTrigger } from "@/lib/gsap";
import { photoLayers, PHOTO_H, type HeroPhoto } from "@/lib/hero-frame";
import { hideHeading, revealHeading, whenPageOpen } from "@/lib/text-reveal";
import { usePreloader } from "@/lib/preloader";

export type { HeroFilm, HeroPhoto } from "@/lib/hero-frame";

export interface PageHeroProps {
  /** Figma node of the hero block. */
  figma: string;
  titleId: string;
  title: readonly string[];
  lead: string;
  link?: { label: string; href: string };
  /** The lead in the heading's colour instead of muted. */
  leadInk?: boolean;
  /** In the 390 frame (≤ 560) the text stands left, in the sky clear of the film's rotor, not centred on it. */
  leftOnPhones?: boolean;
  /** The film or photo of each frame. */
  photo: PerBp<HeroPhoto>;
  tiles: HeroTileSets;
}

/** Handoff → 01 Hero. */
const LIFT = 6;
const LIFT_RADIUS = 1.5; // in modules round the pointer
const LIGHTEN = 0.4;
const PHOTO_ZOOM = 1.08;
const PARALLAX = 0.1;
/** The top row lands just as the hero leaves the screen. */
const RISE_PACE = 1.05;
/** Each rising module fades in / out instead of switching, so the fill reads as smooth. */
const RISE_FADE_MS = 300;
/** The strip's height in modules: the hero keeps it clear of the text, by breakpoint. */
const heroRows = (tiles: HeroTileSets) => {
  const rows = (bp: Bp) => Math.max(...tiles[bp].map((t) => t.r + (t.h ?? 1)));
  return { "--hero-rows-base": rows("base"), "--hero-rows-md": rows("md"), "--hero-rows-lg": rows("lg"), "--hero-rows-xl": rows("xl") } as CSSProperties;
};

/** The fill's rendered width, for `sizes`: the crop box, or a cover of the 100svh hero. */
const renderedWidth = ({ crop, aspect }: HeroPhoto) =>
  crop
    ? `${Math.ceil(crop[2])}vw`
    : `max(100vw, ${Math.ceil(aspect * 100)}svh)`;

const SIZES: PerBp<string> = {
  base: "(max-width: 560px)",
  md: "(max-width: 768px)",
  lg: "(max-width: 1024px)",
  xl: "",
};

/**
 * The full-screen hero every Leeward page opens with (100svh): photo, shade,
 * the H1 and lead on the grid, and the module tiles along the bottom.
 * 1440 / 1024: H1 left, lead in the right columns; 768 / 390: centred, stacked.
 */
export const PageHero = ({
  figma,
  titleId,
  title,
  lead,
  link,
  leadInk,
  leftOnPhones,
  photo,
  tiles,
}: PageHeroProps) => {
  const ref = useRef<HTMLElement>(null);
  // A film's poster is the hero's LCP: fetch it first, as `priority` would.
  photoLayers(photo)
    .filter((layer) => layer.film)
    .forEach((layer) =>
      preload(layer.src, { as: "image", fetchPriority: "high" }),
    );

  // The entrance holds (at its start state) until the preloader lifts.
  const ready = usePreloader((s) => s.done);

  useGsap(
    ref,
    ({ reduced, touch }) => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const d = (ms: number) => duration(ms, touch);

      if (reduced) {
        gsap.from(q("[data-hero-in]"), {
          opacity: 0,
          duration: duration(200),
          paused: !ready,
        });
        return;
      }

      // Load: the header fades in (400); H1 lines rise 24 → 0 (600, stagger 80);
      // lead and link 200 later.
      // After a page transition the entrance waits until the new page is open.
      const tl = gsap.timeline({ paused: true });
      const stopWaiting = ready ? whenPageOpen(() => tl.play()) : () => {};
      tl.from(
        document.querySelector("[data-site-header]"),
        { opacity: 0, duration: d(400) },
        0,
      );
      tl.from(
        q("[data-hero-lead] > *"),
        {
          y: 16,
          opacity: 0,
          duration: d(600),
          ease: EASE_ENTER,
          stagger: 0.08,
        },
        0.2,
      );
      // The heading opens through squares, as the section headings do (Diana's pick).
      const heading = q("h1")[0];
      hideHeading(heading);
      tl.add(() => void revealHeading(heading), 0);

      // Tiles appear one by one from the bottom row (40 ms, opacity + 8 px).
      // data-tile-row counts from the bottom (1 = the bottom row).
      // Only this breakpoint's strip counts for the 40 ms steps.
      const rows = [1, 2, 3]
        .flatMap((row) => q(`[data-tile-row="${row}"]`))
        .filter((tile) => tile.offsetParent);
      tl.from(
        rows,
        { y: 8, opacity: 0, duration: d(400), ease: EASE_ENTER, stagger: 0.04 },
        0,
      );

      // Scroll: the photo creeps closer and moves slower than the page.
      gsap.to(q("[data-hero-photo]"), {
        scale: PHOTO_ZOOM,
        yPercent: PARALLAX * 100,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Scroll: page-coloured modules rise row by row, the hero dissolves into the page.
      const rise = q("[data-hero-rise]")[0];
      let cells: RiseCell[] = [];
      let builtFor = "";
      // A scroll fades each module; a rebuild (resize) sets it at once.
      const paint = (progress: number, instant = false) =>
        cells.forEach((cell) => {
          const on = progress >= cell.at * RISE_PACE;
          if (on === cell.on) return;
          cell.on = on;
          const opacity = on ? 1 : 0;
          if (instant) {
            gsap.set(cell.el, { opacity, overwrite: true });
            return;
          }
          gsap.to(cell.el, {
            opacity,
            duration: d(RISE_FADE_MS),
            ease: EASE_ENTER,
            overwrite: true,
          });
        });
      const build = (progress: number) => {
        const strip = q("[data-tile-strip]").find((s) => s.offsetParent);
        const size = `${root.offsetWidth}x${root.offsetHeight}`;
        if (strip && size !== builtFor) {
          builtFor = size;
          cells = buildRise(rise, strip);
        }
        paint(progress, true);
      };
      const riseTrigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => paint(self.progress),
        onRefresh: (self) => build(self.progress),
      });
      build(riseTrigger.progress);
      const clearRise = () => rise.replaceChildren();

      if (touch) {
        return () => {
          stopWaiting();
          clearRise();
        };
      }
      // Near the pointer the glass tiles lift and lighten, like grass in wind.
      const glass = q("[data-tile-kind='glass']");
      const move = (event: PointerEvent) => {
        const size = glass[0]?.getBoundingClientRect().height ?? 1;
        glass.forEach((tile) => {
          const r = tile.getBoundingClientRect();
          const dist = Math.hypot(
            event.clientX - (r.left + r.width / 2),
            event.clientY - (r.top + r.height / 2),
          );
          const near = dist < size * LIFT_RADIUS;
          gsap.to(tile, {
            y: near ? -LIFT : 0,
            duration: duration(400),
            ease: EASE_ENTER,
            overwrite: "auto",
          });
          gsap.to(tile.querySelector("[data-tile-light]"), {
            opacity: near ? LIGHTEN : 0,
            duration: duration(400),
            overwrite: "auto",
          });
        });
      };
      const leave = () => {
        gsap.to(glass, { y: 0, duration: duration(400), ease: EASE_ENTER });
        gsap.to(q("[data-tile-light]"), {
          opacity: 0,
          duration: duration(400),
        });
      };
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
      return () => {
        stopWaiting();
        clearRise();
        root.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", leave);
      };
    },
    [ready],
  );

  return (
    <section
      ref={ref}
      data-figma={figma}
      aria-labelledby={titleId}
      data-bleed
      // The screen's height, or taller if the text and the tiles need the 40 between them.
      // The last pixel row is cut: at a fractional scale the layers' seam reads as a line there.
      className="[clip-path:inset(0_0_var(--spacing)_0)] relative min-h-screen min-h-svh overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div data-hero-photo className="absolute inset-0">
          {photoLayers(photo).map((layer) => (
            <div
              key={layer.src}
              className="bp-show absolute inset-x-0 top-0 h-(--photo-h)"
              style={
                {
                  ...showAt(layer.bps),
                  "--photo-h": PHOTO_H,
                } as CSSProperties
              }
            >
              {/* Figma crops the fill to this box. */}
              <div className="bp-crop absolute" style={layer.crop}>
                {layer.film ? (
                  <FilmLoop
                    src={layer.film.src}
                    poster={layer.src}
                    once={layer.film.once}
                    loopFrom={layer.film.loopFrom}
                    active={ready}
                  />
                ) : (
                  <Image
                    src={layer.src}
                    alt=""
                    fill
                    priority
                    sizes={layer.bps
                      .map((bp: Bp) =>
                        `${SIZES[bp]} ${renderedWidth(photo[bp])}`.trim(),
                      )
                      .join(", ")}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        // Its share of the hero, as in every frame (569 / 900 · 486 / 768 · 480 / 760).
        className={`absolute inset-x-0 bottom-0 h-[63.2%] bg-linear-to-b from-shade-clear to-shade ${photo.xl.noShade ? "xl:hidden" : ""} ${photo.lg.noShade ? "lg:to-laptop:hidden" : ""} ${photo.md.noShade ? "md:to-tablet:hidden" : ""} ${photo.base.noShade ? "to-phone:hidden" : ""}`}
      />
      {/* 1440 / 1024: a light scrim under the header keeps the nav legible. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 hidden h-[20.83%] bg-linear-to-b from-scrim via-scrim-mid to-scrim-clear lg:block xl:h-[17.78%]"
      />

      {/* Over the tiles, so they fold away with the hero; under the text. */}
      <HeroTiles tiles={tiles} />

      <div data-hero-rise aria-hidden="true" />

      <div
        data-hero-in
        className="relative mx-auto grid w-(--vw) grid-cols-4 gap-x-gutter px-margin pt-[calc(var(--space-header)+var(--space-header-title))] pb-[calc(var(--module)*var(--hero-rows)+var(--spacing)*40)] md:grid-cols-8 lg:grid-cols-12"
        style={heroRows(tiles)}
      >
        <h1
          id={titleId}
          className={`col-span-full text-center text-h1 font-medium text-ink lg:col-span-8 lg:text-left xl:col-span-9 ${leftOnPhones ? "to-phone:text-left" : ""}`}
        >
          {title.map((line) => (
            <span key={line} data-hero-line className="block whitespace-nowrap">
              {figmaText(line)}
            </span>
          ))}
        </h1>
        <div
          data-hero-lead
          className={`col-span-full flex flex-col items-center gap-24 text-center lg:col-span-4 lg:col-start-9 lg:items-start lg:text-left xl:col-span-3 xl:col-start-10 ${leftOnPhones ? "to-phone:items-start to-phone:text-left" : ""}`}
          style={{ marginTop: st(46, 5, 20, 16) }}
        >
          <p
            className={`w-(--lead-w) text-body-l md:w-(--lead-w-md) lg:w-auto ${leadInk ? "text-ink" : "text-muted"}`}
            style={
              {
                "--lead-w": cols(3),
                "--lead-w-md": cols(6),
              } as React.CSSProperties
            }
          >
            {lead}
          </p>
          {link && <TextLink href={link.href}>{link.label}</TextLink>}
        </div>
      </div>

    </section>
  );
};
