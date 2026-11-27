"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import Image from "next/image";
import { useRef, useState } from "react";

import { ArrowIcon } from "@/components/ui/arrow-icon";
import { FilmLoop } from "@/components/ui/film-loop";
import { LiveDot } from "@/components/ui/live-dot";
import { Logo } from "@/components/ui/logo";
import { ModuleLink } from "@/components/ui/module-link";
import type { siteFooter } from "@/data/mocks/site";
import { useGsap } from "@/hooks/use-gsap";
import { BPS, fl, st, modules, type PerBp } from "@/lib/breakpoints";
import { apiFetch } from "@/lib/api-client";
import { gsap } from "@/lib/gsap";
import { useLiveWind } from "@/lib/live-wind";

export interface SiteFooterProps {
  content: typeof siteFooter;
  /** The footer's Figma block on this page (Home 7860:5612, …). */
  figma: string;
}

/** Handoff: the photo under the glass moves 15 % slower than the page. */
const PARALLAX = 0.15;

/**
 * The film (1920 × 1152) is Figma's 1440 frame of the photo. Per frame, % of the footer: left, top,
 * width, height, from Figma's crops (8005:5795 · 8010:5805 · 8014:5863). Those show sky above what
 * the film has, so it starts at the top and reaches their bottom edge, round their centre.
 */
const CROP: PerBp<readonly [number, number, number, number]> = {
  xl: [0, 0, 100, 100],
  lg: [-23.77, 0, 126.3, 103.6],
  md: [-66.35, 0, 173.6, 110.5],
  base: [-247.82, 0, 456.9, 120.55],
};
/** The Figma frame per breakpoint: the crop is measured on it. */
const FRAME: PerBp<{ w: number; h: number }> = {
  xl: { w: 1440, h: 860 },
  lg: { w: 1024, h: 749 },
  md: { w: 768, h: 724 },
  base: { w: 390, h: 887 },
};
const FILM_ASPECT = 1920 / 1152;
/**
 * The frame scaled to cover this footer, the film in its own shape: anchored to
 * the bottom, where the turbines and the field are, so extra width only takes sky.
 */
const cropVars = Object.fromEntries(
  BPS.flatMap((bp) => {
    const [l, , w, h] = CROP[bp];
    const frame = FRAME[bp];
    const d = `max(var(--vw-full), var(--footer-h) * ${frame.w / frame.h})`;
    const height = `${d} * ${w / 100 / FILM_ASPECT}`;
    const cut = `${d} * ${(frame.h / frame.w) * ((h - 100) / 100)}`;
    return [
      [`--crop-l-${bp}`, `calc((var(--vw-full) - ${d}) / 2 + ${d} * ${l / 100})`],
      [`--crop-t-${bp}`, `calc(100% - ${height} + ${cut})`],
      [`--crop-w-${bp}`, `calc(${d} * ${w / 100})`],
      [`--crop-h-${bp}`, `calc(${height})`],
      [`--fit-${bp}`, "fill"],
    ];
  }),
) as React.CSSProperties;

/** Column k of the page grid, inside the card (its border is 1). */
const atColumn = (k: number) => `calc(var(--module) * ${k} - var(--spacing))`;

/** 07 Footer — Figma 7860:5612 (email focus 8047:6460); the same on every page. */
export const SiteFooter = ({ content, figma }: SiteFooterProps) => {
  const ref = useRef<HTMLElement>(null);
  const wind = useLiveWind();
  const [email, setEmail] = useState("");
  const { bottom } = content;

  useGsap(ref, ({ reduced }) => {
    const photo = ref.current?.querySelector("[data-photo]");
    if (!photo || reduced) return;
    gsap.fromTo(
      photo,
      { yPercent: -PARALLAX * 100 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: true,
        },
      },
    );
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await apiFetch("/api/contact", {
      method: "POST",
      body: JSON.stringify({ email, source: "desk-study" }),
    });
    setEmail("");
  };

  return (
    <footer
      ref={ref}
      id="contact"
      data-figma={figma}
      // 390: the card and the bottom rows flow (their text sets the height) · 768+: fixed frames.
      className="relative mt-pre-footer flex w-full flex-col overflow-clip pt-footer-edge md:block md:h-(--footer-h) md:pt-0"
      style={{
        "--footer-h": fl(860, 749, 724, 887),
        // The card and the bottom row stay as at 1920, centred; the film runs edge to edge.
        "--space-margin": `calc(${st(40, 20, 20, 20)} + var(--edge))`,
      } as React.CSSProperties}
    >
      <div aria-hidden="true" data-photo className="absolute inset-0">
        <div className="bp-crop absolute" style={cropVars}>
          <Image src={content.photo} alt="" fill sizes="(max-width: 560px) 460vw, (max-width: 768px) 175vw, 130vw" />
          {/* Clear until it has a frame, over the poster. Motion off stays on the poster. */}
          <FilmLoop src={content.film} lazy />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-200 bg-linear-to-b from-photo-shade-clear to-footer-shade md:to-tablet:[background-image:var(--footer-shade-eased)]"
      />

      {/* Card · glass: deep 55 %, inset by the margin, padded 40 / 32 / 32 / 24 inside its 1 px edge. */}
      <div
        // Past 1920 the card stays the 1920 one, centred; only the photo goes on to the edges.
        className="glass-card relative mx-footer-edge flex flex-col overflow-clip border border-glass-edge p-[calc(var(--space-card)-var(--spacing))] md:absolute md:inset-x-[calc(var(--space-footer-edge)+var(--edge))] md:top-footer-edge md:mx-0 md:h-(--card-h-md) lg:h-(--card-h)"
        style={
          {
            "--card-h": fl(452, 429, 444, 627),
            // 768: the columns sit level with the lead — card padding, logo, H2 (two lines) and the gaps.
            "--cols-top-md": `calc(var(--space-card) - var(--spacing) + var(--spacing) * 32 + ${fl(56, 48, 40, 32)} + var(--type-h2-line) * 2 + ${fl(20, 20, 32, 16)})`,
            // 768: the columns' bottom, 24, then the live tile (one module) — so the tile never
            // meets the links, whatever the text's height.
            "--card-h-md": `calc(var(--cols-top-md) + var(--type-body-s-line) + ${fl(16, 16, 11, 11)} + var(--type-body-m-line) * 3 + ${fl(4, 4, 2, 2)} * 2 + var(--spacing) * 24 + var(--live-h) + var(--spacing))`,
            // The live tile is one module high, but never too low for its two lines (under 390 and 768).
            "--live-h": `max(var(--module), var(--spacing) * 83)`,
          } as React.CSSProperties
        }
      >
        <Logo className="shrink-0 text-on-dark" />
        <h2
          className="max-w-full text-h2 font-medium text-balance text-on-dark"
          style={{
            marginTop: st(56, 48, 40, 32),
            width: fl(785, 566, 664, 302),
          }}
        >
          {content.title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>
        <p
          // The 768 frame: never into the Menu column.
          className="max-w-full text-body-l text-on-dark-soft md:to-tablet:max-w-[calc(var(--module)*4-var(--space-card)-var(--gutter))]"
          style={{
            marginTop: st(20, 20, 32, 16),
            width: fl(555, 398, 322, 302),
          }}
        >
          {content.lead}
        </p>
        {/* 1440 / 1024 / 768: the form sits on the card's bottom padding. */}
        <form onSubmit={submit} className="mt-24 flex gap-4 md:mt-auto">
          <label
            className="group relative h-56 min-w-0 overflow-clip rounded-control"
            style={{ width: fl(376, 255, 262, 242) }}
          >
            <span className="sr-only">{content.emailPlaceholder}</span>
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-control bg-on-dark opacity-12"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={content.emailPlaceholder}
              autoComplete="email"
              className="relative size-full bg-transparent px-16 text-body-m text-on-dark outline-none placeholder:text-on-dark-soft"
            />
            {/* Focus: a thin light line rises in at the bottom (200). */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-1 bg-on-dark opacity-0 transition-opacity duration-[var(--duration-hover)] ease-enter group-focus-within:opacity-60"
            />
          </label>
          <button
            type="submit"
            aria-label={content.submitLabel}
            // A square module, not a text link: the cursor stays a square, no underline.
            data-cursor-plain
            className="flex size-56 shrink-0 items-center justify-center rounded-control bg-page text-ink"
          >
            <ArrowIcon className="size-16" />
          </button>
        </form>

        {/* Navigation columns */}
        <div
          className="mt-40 grid grid-cols-2 md:absolute md:inset-x-0 md:top-(--cols-top-md) md:my-0 md:block lg:top-(--cols-top-lg)"
          style={
            {
              // 1024 / 1440: Figma's top. (768 is level with the lead: --cols-top-md on the card.)
              "--cols-top-lg": fl(135, 119, 119, 119),
            } as React.CSSProperties
          }
        >
          {content.columns.map((column, i) => (
            <nav
              key={column.title}
              aria-label={column.title}
              className="md:absolute md:top-0 md:left-(--at-md) lg:left-(--at-lg)"
              style={
                {
                  "--at-md": atColumn(i === 0 ? 4 : 6),
                  "--at-lg": atColumn(i === 0 ? 8 : 10),
                } as React.CSSProperties
              }
            >
              <p className="text-body-s text-on-dark-soft">{column.title}</p>
              <ul
                className="flex flex-col text-body-m whitespace-nowrap text-on-dark"
                style={{ marginTop: st(16, 16, 11, 11), gap: st(4, 4, 2, 2) }}
              >
                {column.links.map((link) => (
                  <li key={link.label}>
                    <ModuleLink href={link.href}>{link.label}</ModuleLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      {/* 1440 / 1024: columns 1 · 5 · 9 · 11 · 768: 1 · 3 · 5, the email to the right edge · 390: two rows, right column flush right. */}
      {/* 390: 166 under the card (8014:5885). */}
      <div className="relative mx-margin mt-166 mb-footer-bottom grid md:absolute md:inset-x-margin md:bottom-footer-bottom md:mx-0 md:my-0 grid-cols-2 gap-x-gutter gap-y-8 text-body-s whitespace-nowrap text-on-dark md:grid-cols-8 lg:grid-cols-12">
        <p className="md:col-span-2 md:row-start-1 lg:col-span-4">{bottom.copyright}</p>
        <p className="row-start-2 md:col-span-2 md:row-start-1 lg:col-span-4">
          {bottom.address}
        </p>
        <a
          href={`mailto:${bottom.email}`}
          className="col-start-2 row-start-1 justify-self-end md:col-span-2 md:col-start-7 lg:col-start-11 lg:justify-self-start"
        >
          {bottom.email}
        </a>
      </div>
    </footer>
  );
};
