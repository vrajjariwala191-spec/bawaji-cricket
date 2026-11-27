// 📖 Docs: obsidian/frontend/components/leeward-ui.md → PageHero

import { BPS, fl, st, type PerBp } from "@/lib/breakpoints";

export interface HeroPhoto {
  /** The image — with `film`, its poster (the film's first frame). */
  src: string;
  /** Figma's fill crop, in % of that frame's hero: left, top, width, height. Omitted → object-cover. */
  crop?: readonly [number, number, number, number];
  /** The file's width / height — how wide a covering fill renders on a tall screen. */
  aspect: number;
  /** A film in place of the Figma photo, laid where the photo was. */
  film?: HeroFilm;
  /** This frame has no shade over the photo. */
  noShade?: boolean;
}

export interface HeroFilm {
  src: string;
  /** Plays once and holds its last frame instead of looping. */
  once?: boolean;
  /** Where a new lap starts, for a film whose tail crossfades into it inside the file. */
  loopFrom?: number;
  /** The horizon's height in the film, as a share from the top. */
  horizon?: number;
}

/**
 * The photo's box: the hero, but never shorter than its frame at this width. The
 * text is set from the top, so in a low window the photo crops at the bottom and
 * the sky stays under the text, as in Figma (it used to re-centre, field under the H1).
 */
export const PHOTO_H = `max(100svh, ${fl(900, 768, 900, 760)})`;

/** The Figma frame per breakpoint: a film's crop is measured on it. */
const HERO_FRAME: PerBp<{ w: number; h: number }> = {
  xl: { w: 1440, h: 900 },
  lg: { w: 1024, h: 768 },
  md: { w: 768, h: 900 },
  base: { w: 390, h: 760 },
};

/** How far down the horizon has to stay, below the H1, lead and link. */
const HORIZON_MIN = st(340, 300, 300, 300);

/** One layer per distinct photo file, cropped per breakpoint as its frame. */
export const photoLayers = (photo: PerBp<HeroPhoto>) => {
  const srcs = [...new Set(BPS.map((bp) => photo[bp].src))];
  return srcs.map((src) => {
    const bps = BPS.filter((bp) => photo[bp].src === src);
    const crop: Record<string, string> = {};
    BPS.forEach((bp) => {
      const { crop: box, aspect, film } = photo[bp];
      Object.assign(crop, { [`--fit-${bp}`]: box ? "fill" : "cover" });
      if (box && film) {
        // The frame scaled to cover this window, with the film at Figma's place
        // in it and in its own shape, so the sky stays under the text at any size.
        const frame = HERO_FRAME[bp];
        const d = `max(var(--vw-full), var(--photo-h) * ${frame.w / frame.h})`;
        const [l, t, w] = box;
        Object.assign(crop, {
          [`--crop-l-${bp}`]: `calc((var(--vw-full) - ${d}) / 2 + ${d} * ${l / 100})`,
          // On a window wider than the frame the extra height is shared top and bottom, as long as the horizon stays under the text.
          [`--crop-t-${bp}`]: `calc(${d} * ${(frame.h / frame.w) * (t / 100)} + max((100% - ${d} * ${frame.h / frame.w}) / 2, min(0px, ${HORIZON_MIN} - ${d} * ${(w / 100 / aspect) * (film.horizon ?? 0)})))`,
          [`--crop-w-${bp}`]: `calc(${d} * ${w / 100})`,
          [`--crop-h-${bp}`]: `calc(${d} * ${w / 100 / aspect})`,
        });
        return;
      }
      const [l, t, w, h] = box ?? [0, 0, 100, 100];
      Object.assign(crop, {
        [`--crop-l-${bp}`]: `${l}%`,
        [`--crop-t-${bp}`]: `${t}%`,
        [`--crop-w-${bp}`]: `${w}%`,
        [`--crop-h-${bp}`]: `${h}%`,
      });
    });
    return { src, film: photo[bps[0]].film, bps, crop };
  });
};

