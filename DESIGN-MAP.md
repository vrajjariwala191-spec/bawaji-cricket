# Leeward — design map

**Figma file key:** `WINXFW2nTM7zYwd5dGgm1T` (page "Templates | Diana", section "Concept 20: Wind Energy - Leeward")
**Handoff:** `leeward-handoff.md` (frames, states, motion, spacing tables)
**Frames built:** 1440 · 1024 · 768 · 390 (adaptives — ADR-0033). Reference viewports: 1440×900, 1024×768, 768×900, 390×760 (the hero is 100svh).

| Page | 1440 frame | Route | View |
|------|-----------|-------|------|
| Home | `7860:5331` | `/` | `src/views/home` |
| Wind parks | `7941:5435` | `/wind-parks` | `src/views/wind-parks` |
| Landowners | `7942:5452` | `/landowners` | `src/views/landowners` |

Every section carries `data-figma="<1440 node>"`; `tools/qa/figma-blocks.json` lists each check's node per width (`nodes`). The checks below re-run with
`node tools/qa/figma-check.mjs` against a running server; refs are Figma
`get_screenshot` at 1× saved as `.qa/figma/<name>-1440.png`. State checks put
the component into the Figma state frame's state through a test hook.

| Check | Route | Block node | State |
|-------|-------|-----------|-------|
| `home-hero` | `/` | `7890:5341` |  |
| `home-what` | `/` | `7876:5343` | Figma shows line 3 still pale (scroll mid-state) |
| `home-process` | `/` | `7860:5427` | page frame: Build, Run arriving, bar 843 |
| `home-process-survey` | `/` | `7860:5427` | state 8047:5691 |
| `home-process-permit` | `/` | `7860:5427` | state 8047:5738 |
| `home-process-run` | `/` | `7860:5427` | state 8047:5785 |
| `home-planner` | `/` | `7860:5385` |  |
| `home-planner-40` | `/` | `7860:5385` | state 8047:5832 |
| `home-neighbours` | `/` | `7860:5473` |  |
| `home-partners` | `/` | `7860:5542` | Figma shows Tessel & Co. hovered (100 %) |
| `home-footer` | `/` | `7860:5612` | parallax off (reduced motion) |
| `home-footer-focus` | `/` | `7860:5612` | state 8047:6460 — email focused with name@farm.dk |
| `parks-hero` | `/wind-parks` | `7941:5437` |  |
| `parks-map` | `/wind-parks` | `7941:5750` | page frame: Hedemark Fields hovered |
| `parks-map-idle` | `/wind-parks` | `7941:5750` | state 8047:5884, no hover |
| `parks-land-sea` | `/wind-parks` | `7941:5810` |  |
| `parks-right-now` | `/wind-parks` | `7941:5823` |  |
| `parks-footer` | `/wind-parks` | `7941:5709` |  |
| `owners-hero` | `/landowners` | `7942:5454` |  |
| `owners-steps` | `/landowners` | `7942:5767` | page frame: 03 A lease |
| `owners-steps-1` | `/landowners` | `7942:5767` | state 8047:6086 |
| `owners-steps-2` | `/landowners` | `7942:5767` | state 8047:6194 |
| `owners-steps-4` | `/landowners` | `7942:5767` | state 8047:6304 |
| `owners-questions` | `/landowners` | `7942:5827` |  |
| `owners-questions-2` | `/landowners` | `7942:5827` | state 8047:6417 |
| `owners-footer` | `/landowners` | `7942:5726` |  |


## Adaptive conventions (ADR-0033, ADR-0035 — the Kelder grid)

- **Breakpoints (as Kelder):** ≤ 560 → 390 · 561–768 → 768 (`md:`) · 769–1024 → 1024
  (`lg:`) · 1025 up → 1440 (`xl:`). Kelder's `to-laptop:` / `to-tablet:` / `to-phone:`
  end a range. Layout switches (columns → stack, which tiles exist) happen only there.
- **Scaling:** the root font-size scales each frame over its range (`100vw × 16 / base`;
  1440 up to 1920, held after). 1 design px = `0.0625rem`, so the four frames are
  pixel-exact at their widths and every width between is the nearer frame, scaled.
  Nothing is fixed for a width between frames.
- **Per-frame values:** every size/spacing that differs between frames is
  `fl(xl, lg, md, base)` from `src/lib/breakpoints.ts` (inline `style`), or a named
  token from the handoff table (`mt-section`, `h-header`, `px-margin`,
  `pt-head-content`, `mt-label-title`, `mt-title-text`, `p-card`, `mt-pre-footer`,
  …) — the range frame's value. The type scale (`text-h1` … `text-body-s`) works the
  same way. Never a px value "by eye"; a value equal on all four frames stays a
  plain class (`gap-24`).
- **Grid:** `px-margin`, `gap-x-gutter`, `grid-cols-4 md:grid-cols-8 lg:grid-cols-12`.
  `--col` / `--module` (column + gutter) follow the width: `cols(n)`, `modules(n)` in
  `breakpoints.ts`, or `w-(--module)`, `h-[calc(var(--module)*2)]`. Squares are
  modules, flush; edge squares span the margin to the screen edge.
- **Per-breakpoint layers:** `.bp-show` + `showAt([...bps])` shows a layer only at
  some frames (hero tile strips); `.bp-crop` + `--crop-*` / `--fit-*` vars crop a
  photo per frame (Figma's crop stretches the fill to the box; uncropped = cover).
- **Line breaks:** a frame's breaks (Figma's own, hanging word included) hold over its
  whole range — the range is that frame scaled, so it wraps the same.
- **Hover** (`hover:` / `group-hover:`) only applies above 1024 on hover devices —
  `(hover: hover) and (min-width: 1025px)`, as Kelder; the custom cursor also needs
  `(pointer: fine)`. `useGsap`'s `touch` follows the device.
- **QA:** `node tools/qa/figma-check.mjs --width <w> [names]` diffs blocks against
  `.qa/figma/<name>-<w>.png` (get_screenshot at 1×, maxDimension = the block's long
  edge); `figma-shift.mjs` measures region offsets; `probe.mjs` dumps boxes.
  Blocks are listed in `tools/qa/figma-blocks.json` with `nodes` per width.
