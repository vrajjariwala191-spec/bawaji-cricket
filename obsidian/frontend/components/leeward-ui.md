---
tags: [frontend, components, stable]
updated: 2026-11-09
---

# Leeward UI components

The Leeward kit (Figma `WINXFW2nTM7zYwd5dGgm1T`, UI kit 1440 `7877:5343`) as
React components in `src/components/ui/`. Values come from the four reference
frames (1440 / 1024 / 768 / 390) as per-frame tokens or `fl()`, each frame scaled over its range (ADR-0033, ADR-0035). Motion through [[animation-system]] → GSAP (ADR-0031).

| Component | File | Figma | Notes |
|-----------|------|-------|-------|
| `Logo` | `logo.tsx` | Leeward / Logo 6645:3792 | Pinwheel + wordmark as outlined paths (Geologica in Figma — no extra font), `currentColor` |
| `ArrowIcon` | `arrow-icon.tsx` | Arrow vector | 16 × 16, stroke `currentColor` |
| `Pinwheel`, `MarkSquare` | `pinwheel.tsx` | Mark 7860:5482 | Mark squares: `ink` / `glass` / `page` tones, 72 module; the mark stands still (Diana, 2026-11-02) |
| `SectionLabel` | `section-label.tsx` | Label · module | 8 px square + Body S |
| `TextLink` | `text-link.tsx` | Link · … | Hover: arrow +2 px up-right (200), moss rule draws in (300) |
| `PlateButton` | `plate-button.tsx` | Button · Plate + module 7670:5423 | 52 high, 4 gap; hover: plate + cell → moss (200), the arrow stays centred (Diana) and change places by transform alone (300, reduced motion stays put); active scale .98 (100); `arrow={false}` = plate only (390 header); `stretch` = the plate fills its column |
| `SiteHeader`, `HeaderShell` | `site-header.tsx`, `header-shell.tsx` | Hero header · 768 8018:5725 · 390 8018:5671 | Fixed; lies on the hero's photo, past the hero hides on scroll down and shows solid on scroll up (300); 84/84/72/64 high; nav at 1440/1024 (current page muted; on hover the hovered link is ink and the others muted); 768 CTA + menu button; 390 `LogoSquare` + plate CTA + menu button |
| `SiteMenu` | `site-menu.tsx` | Menu 768 8072:5807 · 390 8072:5780 | Look A3 (Diana): portal under body, scroll lock, Esc, Tab stays inside, focus in/out, `inert` closed. Dark modules land in rings from the button (25 ms a ring) while its bars become a turning rotor, then a cross; items rise (300, stagger 40); closing runs back 20 % faster. Only the part under the top bar scrolls. Whole photos; on phones the text stands under the photo, in ink; from 600 on it with a dark gradient only under the title; number and arrow in ink; 390 CTA full width; a press turns page-coloured modules over the tile (40 ms each). Photos load when the menu is asked for. Reduced motion: fade 200 |
| `LogoMark`, `LogoSquare` | `logo.tsx` | Logo · square 8072:34 | The mark alone; the ink 52 square at 390 |
| `SiteFooter` | `site-footer.tsx` | 07 Footer 7860:5612 · 8005:5794 · 8010:5804 · 8014:5862 | Glass card (deep 55 %), email form (focus line 200), live wind tile (2 × 1 modules), film crop per frame over a lazy poster (loads and plays only on screen; motion off keeps the poster) + parallax 15 %; 390 flows by content; `id="contact"` |
| `FilmLoop` | `film-loop.tsx` | — | A muted film that runs only on screen: two copies swapped on the last frame, one playing at a time (two at once hold the page at 30 fps, measured; a film whose end doesn't meet its start gets the crossfade baked into the file and `loopFrom` for where a new lap starts), `once` holds the last frame, `lazy` loads on first sight, poster with motion off. Hero and footer |
| `PageHero` | `page-hero.tsx` | 01 Hero (each page) | 100svh; the photo's box is never shorter than the frame at that width (low window: crops at the bottom, sky stays under the text; a film keeps its shape on the scaled frame, top-anchored); photo per frame (`PerBp<HeroPhoto>`, crop or cover) or a film (`film`: src, `rect` in the photo's box; `src` is its poster — through `FilmLoop`, after the preloader), scrim at 1440/1024, H1 + lead side by side ≥ 1024, centred below; waits for the preloader |
| `HeroTiles`, `FactTile`, `OPEN_HERO_TILES`, `buildRise` | `hero-tiles.tsx` | Tiles · dissolve | `buildRise`: the page-coloured modules PageHero raises on scroll, created on the client. One strip per frame (`k`/`r` as Figma names the tiles), `grid-cols-tiles-N`: leading offset (30 / 20) + N modules + the rest |
| `ModuleLink` | `module-link.tsx` | — | Header and footer menu links: on hover a 2 px line gathers from 14 modules in a fixed shuffle (130), `bg-current`, so dark in the header and white in the footer; CSS only |
| `RollText` | `roll-text.tsx` | — | Label rolls on its `group`'s hover (word up, copy in from below, 300); used by PlateButton, TextLink and the FAQ questions (the button is the `group`) |
| `RollingNumber` | `rolling-number.tsx` | — | Digits on 0–9 reels; only changed digits roll |
| `LiveOutputValue` | `live-output-value.tsx` | 2,418 MW | Counts up (1200) on load or in view, then rolls |
| `LiveDot` | `live-dot.tsx` | Live dot | 8 px signal; pulses continuously while on screen, still with motion off |

Page sections live next to their views (`src/views/<page>/`). Shared site-wide
pieces in `src/components/common/`: `Cursor` and `PageTransition` ([[components/common]]).

## Utilities (`globals.css`)

`glass-light`, `glass-dark`, `glass-dark-tint` (a glass tile inside a glass
card — nested backdrop-filters see only the parent's content in Chrome),
`glass-card` (footer card, deep 55 %), `grid-cols-tiles-N`, `.bp-show` / `.bp-crop`, `text-fade-on-dark` (Display word dissolving over its descenders, inside the photo), `trail-h1` / `trail-h2` (see below).

## Figma ↔ Chrome text

- Chrome counts letter-spacing after a text's last glyph; Figma doesn't. Where a
  text box's width positions its neighbours (centred lines, inline photos),
  add `trail-h1` / `trail-h2`.
- Figma tracks a ligature ("fi", "fl", "ff", "ffi", "ffl") once; Chrome drops
  ligatures under letter-spacing and tracks each letter — 2 px short per "fi"
  in an H2. Pass tracked headings through `figmaText()` ([[utils]]).
- Where Chrome wraps a paragraph differently from Figma, the copy carries
  Figma's breaks as `\n` with `whitespace-pre-line`.

## Related

[[design-system]] · [[animation-system]] · [[hooks]] · [[utils]]
