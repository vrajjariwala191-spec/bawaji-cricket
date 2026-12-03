# Optimization history

What the optimization pipeline changed in this project, why, what it measured, and what must not be undone. Read this before touching performance-, motion- or loading-related code (AGENTS.md rule 19).

## Current state — `optimize/pass-1` (2026-11-12)

Hosted on a temporary Vercel copy (`opt-leeward`), 3 runs each:

| | baseline (`main`) | after (pass 1) |
|---|---|---|
| Lighthouse phone | 90 / 92 / 89 · LCP 2.66 s · TBT 163 ms | 84 / 89 / 89 · LCP 3.12 s · TBT 164 ms (no load-path change; the poster) |
| Lighthouse desktop | 88 / 97 / 96 · LCP 0.76 s | 94 / 97 / 97 · LCP 0.82 s |
| A11y / BP / SEO | 100 | 100 |
| Scroll, phone | smooth (cold 1.05–2.15 % dropped; pinned process 3–6 %) | **ideal** (max 33.6 ms, 0.57 %) |
| Scroll, desktop | ideal | ideal |

## Invariants — do not undo

- **The partners row never reads layout in its ticker** (`src/views/home/partners.tsx`). The loop period is measured on `ResizeObserver`, and the ticker runs only while the row intersects. Reading `track.scrollWidth` after the previous frame's `gsap.set(x)` forced a style + layout on **every frame of the page** (749 ms over one phone scroll of the pinned block at 4× CPU).
- **The process scrub bar and handle are written to `style` directly** (`src/views/home/process.tsx`, `setProgress` / `setBarShare`). `gsap.set` converts a `calc()` width / left to px by inserting a probe element, a forced layout per scroll frame. Don't route these back through GSAP.

- **The stage photos are decoded ahead** (`process.tsx`, the `warmed` images get `decode()`), not only fetched. The squares' first raster of a stage's photo was a 51–58 ms frame at a stage change on a phone.

## Owner decisions

- 2026-11-12: leeward joined the pipeline before it is published; optimize as usual.
- Not changed, by design: the process squares (Diana, 2026-11-02 / 11-07). The hero poster's quality is kept (re-encoding cost visible grass detail).

## History by pass

### Pass 1 — 2026-11-12, `optimize/pass-1`

| change | blamed by | before → after |
|---|---|---|
| Partners row: cached period, runs only on screen | 4× CPU trace, forced `UpdateLayoutTree` grouped by stack | local phone scroll janky (1.3–3.35 %) → ideal (median 0.97 %) |
| Process bar: direct style writes | same trace (CSSPlugin unit conversion, ~300 ms) | in the row above |
| Stage photos decoded ahead | hosted scroll: 51–58 ms `gpu / raster` frame at a stage change, 2/3 runs | hosted phone smooth → **ideal 3/3** (max 33.7 ms, ≤ 0.5 %) |

### Content change — 2026-12-03 (J & S rebrand, not an optimization pass)

| change | blamed by | before → after |
|---|---|---|
| Footer: the stock `footer-loop.mp4` film removed; the footer is a still J & S photo (`/ground/footer.webp`, 1920×1152, 91 KB) | content: the wind-turbine film didn't fit the client | **not measured**. One lazy video fewer; re-run `qa:lh` / `qa:scroll` before the next pass |
| Photos: the stock `public/bawaji/gallery/*` swapped for J & S photos in `public/ground/` (webp q78, same sizes as the slots they replace, 45–179 KB) | content | **not measured** |

## Tried and reverted / didn't help

- Square layers (`will-change: opacity`), `contain: strict`, hiding the tiles, dropping the square backgrounds: no effect in the frame A/B. Only removing the squares helped, because it also removed layout work from the forced recalcs above.
- Re-encoding the hero poster (q60–80 from the clip's first frame): −19 to −46 % bytes, but SSIM 0.94–0.95 against the current poster. Not shipped.

## Open items / leads

- The unused `public/assets/owners-hero/hero-loop.mp4` (5.1 MB) and `parks-hero/hero-loop.mp4` (2.4 MB) are not loaded by any page. They are repo weight only.

## How to measure

From the optimization pipeline (`optimization-pipeline/`):

```sh
node tools/measure.mjs leeward --only scroll --devices mobile --runs 3     # real-Chrome phone scroll
node tools/frame-ab.mjs <url> --device mobile --scroll 2600:6600 --variant 'x=<css>'   # which layer costs frames
node tools/profile.mjs leeward                                              # who is in the long task
```
