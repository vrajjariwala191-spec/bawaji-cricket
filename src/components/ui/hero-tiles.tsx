// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import { BPS, COLS, st, showAt, type Bp, type PerBp } from "@/lib/breakpoints";

export interface HeroTile {
  /** Module index, 0-based, as Figma names the tiles ("Tile · k4 r1"). */
  k: number;
  /** Row, 0-based from the top of the tile strip. */
  r: number;
  /** Width and height in modules. */
  w?: number;
  h?: number;
  kind: "page" | "glass" | "live";
  content?: React.ReactNode;
}

export type HeroTileSets = PerBp<readonly HeroTile[]>;

export interface HeroTilesProps {
  tiles: HeroTileSets;
}

const KIND = {
  page: "bg-page",
  glass: "glass-light",
  live: "glass-dark overflow-clip border border-glass-edge",
} as const;

/** Each breakpoint's strip is its own composition in Figma. */
const GRID_COLS: PerBp<string> = {
  base: "grid-cols-tiles-4",
  md: "grid-cols-tiles-8",
  lg: "grid-cols-tiles-12",
  xl: "grid-cols-tiles-12",
};

const Strip = ({ bp, tiles }: { bp: Bp; tiles: readonly HeroTile[] }) => {
  const n = COLS[bp];
  const rows = Math.max(...tiles.map((t) => t.r + (t.h ?? 1)));
  return (
    <div
      data-tile-strip={bp}
      className={`bp-show absolute bottom-0 left-(--edge) w-(--vw) ${GRID_COLS[bp]}`}
      style={{
        ...showAt([bp], "grid"),
        gridTemplateRows: `repeat(${rows}, var(--module))`,
      }}
    >
      {tiles.map((tile) => {
        const w = tile.w ?? 1;
        return (
          <div
            key={`${tile.r}-${tile.k}-${tile.kind}`}
            // The bottom row first: the entrance counts rows from the bottom.
            data-tile-row={rows - tile.r}
            data-tile-kind={tile.kind}
            className={`relative ${KIND[tile.kind]}`}
            style={{
              gridRow: `${tile.r + 1} / span ${tile.h ?? 1}`,
              // Line 1 is the leading offset: k0 spans into it, the last module
              // into the trailing remainder, so both edge tiles reach the edge.
              gridColumnStart: tile.k === 0 ? 1 : tile.k + 2,
              gridColumnEnd: tile.k + w === n ? -1 : tile.k + w + 2,
            }}
          >
            {tile.kind === "glass" && (
              <span
                data-tile-light
                aria-hidden="true"
                className="absolute inset-0 bg-page opacity-0"
              />
            )}
            {tile.content}
          </div>
        );
      })}
    </div>
  );
};

export interface RiseCell {
  el: HTMLElement;
  /** The hero's scroll progress at which this module appears. */
  at: number;
  on: boolean;
}

/** How far a module's turn can fall behind its row, in rows. */
const RISE_SCATTER = 1.6;
/** Of the hero's way off the screen. */
const HELD_AT = 0.3;
const scatter = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const MIN_MODULE = 16;

/**
 * Fills `layer` with page-coloured modules on the strip's grid, bottom row
 * first, for the hero to dissolve into the page on scroll (Diana, 2026-11-02).
 * Built here, not rendered: motion off and the robot form never need them.
 */
export const buildRise = (layer: HTMLElement, strip: HTMLElement): RiseCell[] => {
  const bp = strip.dataset.tileStrip as Bp;
  const n = COLS[bp];
  const size = parseFloat(getComputedStyle(strip).gridTemplateRows);
  // No real module yet (a window with no width): rows would run into the millions. A refresh rebuilds.
  if (!(size >= MIN_MODULE)) {
    layer.replaceChildren();
    return [];
  }
  const rows = Math.ceil((layer.parentElement?.offsetHeight ?? 0) / size);
  layer.replaceChildren();
  layer.className = `absolute bottom-0 left-(--edge) grid w-(--vw) ${GRID_COLS[bp]}`;
  layer.style.gridTemplateRows = `repeat(${rows}, var(--module))`;
  const cells: RiseCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < n; k++) {
      const el = document.createElement("span");
      // Over its neighbours and past the foot: fractional modules and scales would leave hairlines.
      el.className = "-m-2 bg-page opacity-0";
      el.style.gridRow = String(rows - r);
      el.style.gridColumnStart = String(k === 0 ? 1 : k + 2);
      el.style.gridColumnEnd = String(k === n - 1 ? -1 : k + 3);
      layer.append(el);
      cells.push({ el, at: (r + scatter(k * 13 + r * 7) * RISE_SCATTER) / (rows + RISE_SCATTER), on: false });
    }
  }
  // Past 1920 the content stays frozen but the modules go on to the screen's edges.
  const beyond = Math.ceil(((layer.parentElement?.offsetWidth ?? 0) - layer.offsetWidth) / 2 / size);
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < beyond; i++) {
      (["right", "left"] as const).forEach((side, s) => {
        const el = document.createElement("span");
        el.className = "absolute bg-page opacity-0";
        el.style[side] = `calc(100% + var(--module) * ${i} - var(--spacing) * 2)`;
        el.style.bottom = `calc(var(--module) * ${r} - var(--spacing) * 2)`;
        el.style.width = el.style.height = "calc(var(--module) + var(--spacing) * 4)";
        layer.append(el);
        cells.push({ el, at: (r + scatter((n + i + s * beyond) * 13 + r * 7) * RISE_SCATTER) / (rows + RISE_SCATTER), on: false });
      });
    }
  }
  const held = Array.from(strip.querySelectorAll<HTMLElement>("[data-tile-row]"))
    .filter((tile) => Array.from(tile.children).some((child) => !child.hasAttribute("data-tile-light")))
    .map((tile) => tile.getBoundingClientRect());
  // A tile with content is covered last, so its figures can be read until the hero has folded.
  cells.forEach((cell) => {
    const box = cell.el.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    if (held.some((t) => x > t.left && x < t.right && y > t.top && y < t.bottom)) cell.at = Math.max(cell.at, HELD_AT);
  });
  return cells;
};

/**
 * "Tiles · dissolve": rows of modules along the bottom of a hero, flush to
 * each other and to the screen edges — a composition per breakpoint.
 */
export const HeroTiles = ({ tiles }: HeroTilesProps) => (
  <>
    {BPS.map((bp) => (
      <Strip key={bp} bp={bp} tiles={tiles[bp]} />
    ))}
    {/* Past 1920 the row of modules goes on to the edges, same size, more of them. */}
    {["left-0 bg-right-bottom", "right-0 bg-left-bottom"].map((side) => (
      <span
        key={side}
        aria-hidden="true"
        className={`absolute bottom-0 hidden h-[calc(var(--module)*2)] w-(--edge) bg-[conic-gradient(var(--page)_25%,transparent_0_50%,var(--page)_0_75%,transparent_0)] bg-size-[calc(var(--module)*2)_calc(var(--module)*2)] min-[120.0625rem]:block ${side}`}
      />
    ))}
  </>
);

/** The hero tiles — Home's geometry without the facts and the live tile
 *  (1440 7941:5445 · 1024 8005:5847 · 768 8010:5856 · 390 8014:5916;
 *  Landowners uses the same set). */
export const OPEN_HERO_TILES: HeroTileSets = {
  xl: [
    { k: 1, r: 0, kind: "page" },
    { k: 4, r: 0, kind: "glass" },
    { k: 8, r: 0, kind: "glass" },
    { k: 11, r: 0, kind: "glass" },
    { k: 0, r: 1, kind: "page" },
    { k: 1, r: 1, kind: "glass" },
    { k: 3, r: 1, kind: "glass" },
    { k: 4, r: 1, kind: "page" },
    { k: 5, r: 1, kind: "page" },
    { k: 7, r: 1, kind: "glass" },
    { k: 8, r: 1, kind: "page" },
    { k: 9, r: 1, kind: "glass" },
    { k: 11, r: 1, kind: "page" },
  ],
  lg: [
    { k: 1, r: 0, kind: "page" },
    { k: 4, r: 0, kind: "glass" },
    { k: 8, r: 0, kind: "glass" },
    { k: 11, r: 0, kind: "glass" },
    { k: 0, r: 1, kind: "page" },
    { k: 1, r: 1, kind: "glass" },
    { k: 3, r: 1, kind: "glass" },
    { k: 4, r: 1, kind: "page" },
    { k: 5, r: 1, kind: "page" },
    { k: 7, r: 1, kind: "glass" },
    { k: 8, r: 1, kind: "page" },
    { k: 9, r: 1, kind: "glass" },
    { k: 11, r: 1, kind: "page" },
  ],
  md: [
    { k: 0, r: 0, w: 2, kind: "page" },
    { k: 4, r: 0, kind: "page" },
    { k: 2, r: 1, w: 2, kind: "page" },
    { k: 4, r: 1, w: 2, kind: "glass" },
    { k: 6, r: 1, w: 2, kind: "page" },
  ],
  base: [
    { k: 1, r: 0, kind: "glass" },
    { k: 3, r: 0, kind: "page" },
    { k: 0, r: 1, kind: "page" },
    { k: 1, r: 1, kind: "page" },
    { k: 2, r: 1, kind: "glass" },
    { k: 3, r: 1, kind: "page" },
  ],
};

export interface FactTileProps {
  label: string;
  value: string;
}

/**
 * A fact inside a page tile: Body S label on top, Title L value at the
 * bottom. In from the sides 16 (1440 / 1024) or 20 (768 / 390); 16 top and
 * bottom, 12 at 1024 where the module is 84. At 1440 the label wraps at 83,
 * as Figma sets it.
 */
export const FactTile = ({ label, value }: FactTileProps) => (
  <div
    className="flex h-full flex-col justify-between"
    style={{
      paddingBlock: st(16, 12, 16, 16),
      paddingInline: st(16, 16, 20, 20),
    }}
  >
    <span className="text-body-s text-muted xl:w-83">{label}</span>
    <span className="text-title-l font-medium text-ink">{value}</span>
  </div>
);
