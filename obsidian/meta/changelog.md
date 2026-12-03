---
tags: [meta, changelog]
updated: 2026-12-03
---

# Changelog

Chronological log of notable changes to **this project**. Newest first.
Human-curated — not a mirror of `git log`.

Log a change here when it would surprise someone returning in six months: a new
dependency, a new route or section, a convention bent, a bug whose cause is worth
remembering. Routine commits do not need an entry.

For *why* the conventions are what they are, see [[decisions-log]].

---

## 2026-12-03 — Real J & S photos

- Photos now come from `public/ground/` (J & S's Google Maps photos, uploaded by their contributors: **ask J & S's permission before launch**). `public/bawaji/` is gone; the service icons moved to `public/ground/icons/`.
- Footer: a still J & S photo, no film (`site-footer.tsx` no longer renders `FilmLoop`). `public/open-graph.png` is a J & S share card, not the Leeward one.

## 2026-12-03 — Rebrand: Bawaji → J & S Cricket Ground, Icchapore

- All copy, metadata (`src/lib/site.ts`, page titles), logo wordmark and alt text now name **J & S Cricket Ground** (Hazira Rd, opp. Chamunda Temple, Icchapore, Surat).
- Claims made accurate to the Google listing: one open ground, day matches until 7 PM, 4.4★ from 254 Google reviews. The 7-grounds, floodlight/night-cricket and "4.9 · #1" claims are gone.
- Contact details live in one file, `src/data/mocks/contact.ts`. **Phone, WhatsApp and email are placeholders** until the client supplies them.
- The footer lead says the photos are illustrative stock images. The image folder is still `public/bawaji/` (paths only, not shown to visitors).

## 2026-11-09 — The Kelder grid (ADR-0035)

- **Scaling:** the root font-size scales each frame over its range, as Kelder: 1440 up to 1920 (held at 21.333 px after), 1024 at ≤ 1024, 768 at ≤ 768, 390 at ≤ 560. It was a fixed 16 px with type blended between frames and spacing stepped. `grid.config.ts` = Kelder's steps.
- **Ranges:** ≤ 560 / 561–768 / 769–1024 / 1025 up (were 599 / 1023 / 1279). `md:` / `lg:` / `xl:` are `@custom-variant`s on `width > 560 / 768 / 1024px`; Kelder's `to-laptop:` / `to-tablet:` / `to-phone:` added and used where `max-md:` / `max-lg:` / `max-xl:` were. Every JS query (`PageHero` sizes, Land or sea `useBp`, `useGsap` `tall`, `duration()`) and `sizes` attribute moved with them; each `sizes` keeps its old value at the four frames.
- **Tokens:** one set of weights, `0.0625rem` for the range's frame — `fl()` and `st()` now give that frame's Figma value, scaled. Past 1920 blocks hold at 90rem (= 1920 px on the held root).
- **Removed in-between fixes** (`md:max-[767px]:…` in Live output, footer and Land or sea, `xl:max-[1439px]:…`, `max-[359px]:…`, `min-[24.375rem]:…`, the 600–767 stage-word shrink, `at-ref` / `at-390` and the balance-between-frames headings) — a frame's breaks now hold over its range.
- **Hover / cursor:** `(hover: hover) and (min-width: 1025px)`, the cursor also `(pointer: fine)`, followed live; its sizes scale with the root; a leaked scroll listener removed.
- **Checked** (production builds, headless Chrome): 82 of 83 reference screenshots (1440 / 1024 / 768 / 390, 4 pages) identical to the old build, the 83rd is the stage word at 768 now exactly 112 px; line breaks of every text element at 19 widths match their frame's; frames at 18 widths with the height scaled to the frame, resampled onto it — no structural difference (live MW value and films aside); 26 widths × 5 pages sweep: no sideways scroll, nothing off-screen, no split words; hover gate; Windows 15 px scrollbar; motion-on scroll at 9 sizes; `widths-check` — every new hanging/overlap note is the same at its reference frame (Figma's own breaks; the overlaps are hidden step texts). On wide-but-low windows (1536×730, 1920×900) the Steps field shrinks more to keep the block on one screen (its low-window rule); the button stays clear of the list. Not fixed, already in the old build: `/wind-parks#parks-map` doesn't scroll to the map on load.

## 2026-11-07

- Fixed: past 1920 (a 4K screen at 2560 / 3840) the pinned blocks (Land or sea, Process, Steps) stuck to the left edge instead of standing centred. GSAP wraps a pinned section in `.pin-spacer`, so `main > section` (max-width 120rem, margin-inline auto) stopped reaching it. `globals.css` now centres `main > .pin-spacer` that holds such a section (`!important` beats the margin GSAP writes inline). Checked at 1440, 2560 and 3840: left edge at (width − 1920) / 2 before, during and after the pin.

- Hero on scroll: each page-coloured module now fades in and out (300 ms, `EASE_ENTER`, `RISE_FADE_MS` in `page-hero.tsx`) instead of switching opacity at once, so the fill reads smoother. A rebuild on resize still sets modules instantly. Scroll smoothness not re-measured on a production build.

- Process (Home): smoother stage switch. Each square fades in (400 ms) instead of popping, under a softer page-coloured tile (0.5, clears over 600 ms, was 0.85 / 400); squares land over 900 ms (was 700). The stage word slides and fades in 600 ms, the copy cross-fades in 500 ms (both were 400). Constants at the top of `process.tsx`. Not re-measured with `qa:scroll`.

## 2026-11-03

- Final scroll check on the production build, mains power, `--first-scroll`: `/`, `/wind-parks`, `/landowners` all ideal on PC and phone, cold and warm; no frame over 50 ms, worst 34.4 ms, dropped at most 0.52 %. Real iPhone and Safari not checked.

- Right now (Wind parks): a `dl` group holds only `dt` and `dd`, so the rules moved out of the list's flow: the first above the `dl`, the others inside each `dd` on the group's bottom edge. Lighthouse Accessibility on that page went from 92-93 to 100 on PC and phone; rule positions measured at all four frames (a rule every fact height + 1 px).

- Land or sea under 1024 (Diana's pick): two blocks one after the other, a clean 3:2 photo with its text under it, no seam or gradient. Departs from Figma's 768 and 390 frames. 1024 and up unchanged. `/land-lab` is gone.

- Land or sea at 600-767: Figma's forced line ends are really off (an inline `display` beat the class) and the text is anchored to the box's foot, so it wraps by itself and is not cut.

- Section headings wrap under 600 instead of leaving the content box at 320-340 (Process, Wind parks map).

- Wind parks hero: under 600 the text stands left (`leftOnPhones`), in the sky clear of the rotor (Diana; departs from Figma's 390).

- Menu: the wheel could not scroll it where its content outgrew the screen (Lenis, stopped, still took the event); the scrolling part is now `data-lenis-prevent`. Photo heights follow the screen too, so it fits without scrolling from 390 x 844 and on tablets. Worth keeping for every scrolling overlay.

- Menu on phones (Diana): no gradient; the text stands under a clean photo, in ink. From 600 it stays on the photo. The Wind parks tile uses the offshore photo from Land or sea, which keeps its turbines whole in a wide crop.
- Steps and Field planner: on phones the CTA is as wide as the content (Diana).

- Text animation (Diana's picks): headings open through squares by a clip (`revealHeading`, `src/lib/text-reveal.ts`), body copy rises 16 px and fades in, 600 ms, each once as it comes on screen (`TextReveal` in the layout). After a page transition they wait until the new page opens. `/text-lab` is gone.

- Menu opens faster (Diana): 25 ms a ring, rotor 350, items 300 / stagger 40, content up about 0.3 s after the click instead of 0.5-0.6; photos warm 1.5 s after load. Steps: the crop cells are a memoised `FieldCells`, so a step no longer re-renders them in all four layers.

- No empty space round pinned blocks (Diana): Process pins whole at every width and its box grows to fill the screen, within `--box-cap` of its width; Land or sea grows to 16:9; Steps, which cannot grow, stays in the flow on tall and portrait screens (`tall` in `useGsap`) and the scroll walks its steps. Hero crops at 1024 / 768 / 390 re-read from Figma for Home and Landowners too.

- Wind parks hero: film crops re-read from Figma at 1024 and 390, where they had gone stale, so the lead no longer lies on the turbine. No shade at any width, as in Figma. `noShade` now works per breakpoint.

- Pins get `refreshPriority: 1` and a `ScrollTrigger.refresh()` once made (Process, Steps, Land or sea): they were created after the triggers below them (their setups re-run when Lenis or the breakpoint arrives), so everything below counted the page without the pin's length. The footer's parallax had finished 1,000 px before the footer came on screen. Process also builds its squares' animation ahead, with their paint.

- Process: fixed the hitch at each stage change (a 42-50 ms frame, LoAF 54-59 ms, nearly all render, at progress .25 / .5 / .75, every pass). All 72 squares were repainted in that frame; the next stage is now painted ahead, 8 squares a frame, and the set of squares is read ahead. PC cold 1.03 % dropped, max 50 ms -> 0.71 %, max 33 ms; phone 0.41 %, both ideal. Production, 3 runs, 1440 x 900 at 2x; the 1440 and 3440 attribution passes show no such frame.

- Hero: the rising modules now lie over the tiles and cover them too, the ones with content last (`HELD_AT`), at every width. The figures and the glass tiles used to stay on the page after the hero had folded (Diana).

- Page transition: Diana chose page-coloured modules rising row by row (she tried the next hero's photo through squares first and saw the page's content arrive). The new page's first-screen images decode and its entrance settles behind them before they go on upwards. `/transition-lab` and `src/lib/square-wave.ts` are gone.

- Process: pins whole, heading included (Diana); in a low window the heading is what goes off the top. Past 1920 the box grows, up to 16:9, so the block fills a tall screen. Photos and squares now sit on a frame of Figma's shape that covers the box: from 1441 to 1920 the photos used to stretch sideways, by 35 % at 1920. `will-change` on the box did not help the scroll and was taken back.

- Footer: past 1920 the glass card stays the 1920 one, centred; it used to stretch across the screen with its content spread apart.

- Hero: past 1920 the rising modules go on to the screen's edges, not only across the frozen 1920 (`buildRise`). The hero's last pixel row is clipped (`clip-path`): at a fractional scale (DevTools' Fit to window, 0.43) the seam of its layers read as a line over most of the width. Not the photo: the line stayed with the photo and the strip hidden. The rising modules overlap 2 px on every side and past the foot, so no stripes show between rows or under the side columns at such a scale.

- Fixed a page hang: DevTools' device mode can report `clientWidth` 1 while a page starts, which made `--vw` 1 px, the module near 0 and `buildRise` loop over millions of rows. The width script now ignores such a value, and `buildRise` skips until a real module exists.

- Pinwheel in the open map marker and the menu rotor: centred on the hub, where the blades meet, not on the blades' bounds, which read as off-centre; the rotor also turns round the hub. Hedemark Fields card photo framed so the whole turbine shows (`photoPosition`, all widths; departs from Figma's crop, Diana).

- Footer form: the submit button uses the kit's `ArrowIcon` (Diana). Questions: the open answer's first line is no longer shaved, its `-mt-8` moved from the text to the clipping box.

- `PlateButton`: the arrow no longer nudges on hover, it stays in the middle of its cell (Diana). The solid header's line is a shadow, not a border: a border took 1 px from the box and set the buttons on y = 15.5.

- Process: Diana chose variant A, the box shrinks to fit a low window (`BOX_H_FIT`, already in place). `Cursor`: off screen until the first pointer move, and placed on that move; it used to show in the page's top left corner, labelled if a block scrolled under it.

- Menu: Diana chose A3, now in `SiteMenu`; `/menu-lab`, its route entry and looks B and C are gone. Photos whole at rest, and the close button keeps a band above the scrolling part. The flat green shade is gone (Diana): white text on the sky measured 1.1:1, so a dark gradient sits only under the title (`--menu-shade`) and the number and arrow are ink. The 390 CTA is as wide as the photos (`PlateButton stretch`).

- Parks map: cells stay 18 on a 20 step at any width, spare room goes to the sea and the wind field repeats there (`--u` = one design px, shrinks only under `fit`, the farthest offshore marker: 600–657 and 1280–1297). A card that would leave the box opens to the left. Under 390 a flipped name that lands on a neighbour's drops one row of cells. Fixed a regression: the label-flip effect removed each name's inline `left`, so every name sat at the map's left edge; the 24 / 255 pixel diff stayed near 1 % and did not catch it.

- Scroll on the production build after the adaptives (`qa:scroll --first-scroll`, PC + phone, cold + warm, 3 runs): home, Wind parks and Landowners all ideal. Not covered: a real phone, Safari. Steps cells still scale at in-between widths: the handoff's fixed step needs plots growing by whole cells, and the walk path, outline and tags are drawn per frame.

- `FilmLoop`: the live crossfade (`blend`) is gone. Two films playing at once held the page at 30 fps for the whole 0.8 s (scroll test: Wind parks, PC, warm, 5.7 % dropped, 3/3; not resolution: same at 1920; not `backdrop-filter` or `will-change`). The Wind parks film now carries the crossfade in the file (last 19 frames mix into frames 0–18, baked with AVFoundation: Swift, no ffmpeg on this machine) and `loopFrom: 19 / 24` starts each new lap: 0 slow frames at the seam.

- Home hero: at 600–767 the live value (`2,418 MW`) has the facts' size, Title L, so it fits its two-module tile without a size of its own. `figma-blocks.json`: the `home-what` state no longer assumes `[data-photo-crisp]`.

- Adaptive handoff, ranges and ceiling: see ADR-0034. Fixes at in-between widths: footer (lead stays out of the Menu column, form shrinks, live tile keeps a minimum size, bottom row), Steps titles wrap, Land or sea text wraps at 600–767, map names flip if a narrow map would clip them, Process word shrinks at 600–767.
- Hero: `min-h-svh`, tiles on the bottom, at least 40 between the text and the top tile; shade and scrim keep their share of the height. A film on a window wider than its frame shares the extra height top and bottom as long as the horizon stays under the text (`HeroFilm.horizon`, `HORIZON_MIN`). Wind parks lead in ink (`leadInk`).
- Header: on the photo over the hero; past it hides scrolling down, returns scrolling up (300), page colour and a line (`data-solid`). Replaces hiding at the footer.
- Footer film: the CSS grade is gone, the handoff says to report a colour difference, not to filter it. `FilmLoop` stays on the poster with data saver.
- `/menu-lab` (temporary, noindex): looks A / B / C and animations 1 / 2 / 3 in any pair. Delete it, and the route entry, once Diana has chosen.
- `figma-diff.mjs`: doesn't wait for ever on network idle (films, lazy images) and decodes the block's images before the shot.

## 2026-11-02

- `FilmLoop` (`film-loop.tsx`): `<video loop>` stutters at the seam, so a looping film is two copies and the second takes over on the last frame. Home hero and footer meet exactly (end-to-start ≈ one frame step); Wind parks doesn't (2.65 against 0.4), so it blends 0.8 s; the Landowners film plays once and holds. It runs only on screen, poster with motion off.
- Films keep their shape: the crop is measured on the Figma frame, scaled to cover the window (`HERO_FRAME`, `FRAME` in the footer), not stretched to the box. `FILM_LIFT` is gone, it pushed the horizon into the H1 in a low window: top-anchored, the text stays on the sky. Footer films anchor to the bottom, and get `brightness(1.05) contrast(0.9)` to meet Figma's graded photo (mean 3.0 → 2.0 / 255).
- Process: only the box and its timeline pin, the heading scrolls away, so the box is Figma's 690 from a window 863 tall (615 at 788).
- What we do: each photo has its own filter now. Baked with a smooth degree-4 colour fit (sparse samples blotched in a colour cube; Land or sea's land photo too); the sea tile is Figma's own export over it. 768 footer shade: `--footer-shade-eased` (8010:5806). 768 Wind parks crop follows Figma's new fill (8010:5849).
- Land or sea: Figma's new shade, `#0e1c15` eased in 11 stops (`SEAM_SHADE`; a gradient variable on `:root` can't read a `--seam-ease` set lower down), 339 / 283 / 249 / 261 tall.
- Films on all three heroes and the footer (Diana's loops, each made from Figma's 1440 frame, so it fills 1440 as `[0, 0, 100, 100]`). 1024 keeps Figma's crop where the film reaches; elsewhere the frame shows more of the photo than the film has, so the film fills the height round Figma's centre. The footer film is `preload="none"` over a lazy poster and plays only while on screen; the preloader skips `preload="none"` videos. `HeroFilm.sky` is gone. The Landowners film is 5.1 MB, the others 0.7–1.9: worth re-encoding.
- Photos replaced from Figma at every width, now WebP. **Figma's image-fill filters (contrast, temperature, highlights…) are baked into the files**, CSS can't reproduce them: a 33³ colour cube learned per filter set from Figma's own exports against the originals, 1–3 / 255 off on the blocks. Replacing a photo means repeating that, or exporting it from Figma with the filter on. `what-sea` has no filter.
- Process: above 1024 the whole block pins and fits one screen under the header (`--box-h`, same as Steps and Land or sea); the photo keeps its shape and a low window trims it, a third off the top. The crop is per stage, 768+ and 390 (`crop` in the mock, `photoWindowCropped`).
- Process transition: squares over the whole box, each landing as a page-coloured tile that clears to the next stage. Two stages look alike on the sky and the field, so squares of the next photo alone barely read; the raw files are also warmed before the block arrives, or the first pass showed empty squares. Figma's 11 "arriving" squares stay as `data-rest` for the pixel diffs.
- Wind parks hero: no shade at 1440 (`noShade`), as Figma. Footer bottom row: © first (the items with an explicit row were placed before it).
- Header nav: the hovered link turns ink and the others muted, the current page included (it stayed muted under the cursor and looked inactive).
- Land or sea: while pinned the shade is capped at 60 % of the shortened box, or it darkens the whole photo.
- Preloader: on every full page load now, not once a session (Diana asked twice where it was: a reload in the same tab never showed it). The session flag only lets QA scripts skip it.
- Land or sea: the whole section pins and fits the screen under the header, heading included; the box gives way below 760 tall.
- Parks map: the card waits 300 ms before closing, so the cursor can cross the bare map to its link (a diagonal left the marker through its bottom edge and closed the card at once). No cursor line on markers; the open marker's pinwheel is centred by its blades' bounds.
- Home film in a low window: lifted by 78 % of the crop (`FILM_LIFT`, capped by `FILM_LIFT_MAX`), so the turbines stay above the tiles while the text stays on the sky; 0 at the reference frames.
- `LiveDot` pulses continuously while on screen, everywhere it is used (home output tile, footer, menu), instead of one blink per wind update (Diana).
- Hero on scroll (Diana chose it from 3 variants; all three pages, every width): page-coloured modules rise row by row in a scatter and the hero dissolves into the page. `buildRise` in `hero-tiles.tsx` creates them on the client, under the text and the tiles; tiles with content keep the photo behind them. Motion off and the robot form rest as in Figma.
- The cursor no longer turns into a line under the header logo (`data-cursor-plain`).
- FAQ hover (Diana chose D1): the question rolls like the button labels, via `RollText`, on the row button only; the old darkening rule is gone.
- Fixed: the live dot (footer, home output tile) vanished after the first wind update and the dashed spots in Steps 02 after their blink: a yoyo with an odd number of plays ended at opacity 0.
- Steps fits one screen from 1024 up: pinned under the header instead of the screen centre (the heading sat under the nav), and in a low window the field shrinks to the room left, keeping its proportions. Figma sizes hold at 1440×900.
- Land or sea above 1024 with motion on (Diana chose "the window grows" from 6 variants, replacing her half-scroll): the section pins for one screen and the sea opens over the land in a stepped window of modules from column 8.5 while the land zooms 1.12; "On land." fades, "At sea." comes in past the middle. Hover flips on the cells are gone. At 1024 and below and for reduced motion / the robot form: the Figma composition, text visible at once, cells flip on scroll (not with reduced motion).
- Parks map names: a page-coloured plate under each name (variant B1).
- Steps: the active title rolls as button labels do, the old row closes as the new opens (text stays in the DOM; variant C5). Field hover: a soft ripple of moss from the pointer replaces the sway (variant E5, strength 0.3 against the demo's 0.55).
- Parks map: Ravnsholt gets a card too (8 turbines, 24 MW, concept values on a reused photo, as the other parks without Figma data).
- What we do photo reveal (Diana chose it from 10 variants): the crisp clip from the
  middle is gone. One photo, under a veil of modules (6 × 3, circle 3 × 3) in the
  page colour at .7, which reads exactly as the photo at .3. The modules drop out in
  random order over 600 and come back on scroll up. Reduced motion and the robot form: no veil.
- PlateButton hover: plate and arrow cell change places (300, with the label's
  roll), by transform only, so the button's box doesn't change. Bigger than the
  usual hover nudge; kept in CSS beside RollText, reduced motion doesn't move.
- Process stage word: the last letter's right edge was cut ("Survey", 9 px at 1440).
  `background-clip: text` paints only inside the box, and the display tracking
  (-.05em) pulls the box in over the last glyph; `text-fade-on-dark` gives it back as padding.
- Neighbours: the marks in the squares stand still again (Diana); the 2026-10-30
  turn is gone. The rotors in the illustration still turn with the live wind.
- Home hero: the film is now `hero.mp4` (2560 × 1440, 6.6 s, 4.4 MB), replacing the
  played-once webm. It loops and pauses while the hero is off screen. Poster (1920)
  and sky strip are remade from its first frame; `rect` is 0, 9.7, 100, 100.1.
- Steps and FAQ rows: `data-cursor-plain`. A row grows as it opens, so the cursor's line under
  its old box crossed the text. Hero shade stops at the frame's top in a low window.
- Menu links (header, footer): `ModuleLink`, Diana's pick; the line gathers from modules.
- Heroes: text stays on the sky in a low window. The photo no longer re-centres in
  100svh; it is anchored to the frame's height at that width and crops at the bottom.
- Preloader: no "under 600 ms shows nothing"; with a film as the hero's LCP every load
  counted as fast, so it never showed. It also waits for the film (3 s at most).
- Parks map: markers were invisible. `transition-all` smoothed GSAP's `from(scale: 0)`, and
  a re-run read 0 as the rest state. Entrance now only staggers the frame on screen
  (3.5 s → 0.4 s), names come with their markers. All seven parks open a card (concept
  values, Hedemark's from Figma); near an edge the card flips left and moves up to stay in the map.
- Cursor: the line under a link takes the link's text colour, not ink: it was dark
  on the footer's dark glass, white text over a black rule.

## 2026-10-30

- Metadata wired: `siteConfig` filled from the site's copy (Leeward ·
  "Wind parks on land and at sea" · description from the hero and Landowners
  leads · keywords · alt · page-colour theme · email and Aarhus address);
  brand kit generated from the logo square (`src/assets/brand/mark.svg` →
  icon.svg, favicon.ico, 16/32, apple 180, android 36–192, 512 + maskable,
  `open-graph.png` 1200×630 of the hero); manifest lists the 512s; JSON-LD
  logo → `/icon-512.png`; `.env` no longer sets `example.com`.
- Cursor: lerp .2 → .5 (it trailed), `quickSetter` writes, none at rest,
  placed under the pointer on the first move.
- Home hero: a film (`/assets/home-hero/hero.webm`, 1920 × 1094, 6.6 s)
  in place of the photo — played once after the preloader, stops on its last
  frame; the poster is its first frame (`hero-poster.webp`, preloaded at high
  priority). Laid exactly where the Figma photo was at all four references
  (edge shift 0 / 0 px): `HeroPhoto.film.rect` places the scene in the
  photo's box (0, 10.1, 100, 99.7 % — measured on the frames); the ~10 % of
  sky the film lacks is its own top row stretched (`hero-sky.webp`, no seam).
  At 768 / 390 the photo's covering box is rebuilt in CSS (`max(100%, a·svh)`).
  The photo (`hero-photo.png`, 7.6 MB) is deleted.
- Buttons and text links: the label rolls like a drum on hover (`RollText`:
  the word goes up, its copy comes in from below, 300) — PlateButton, TextLink.
- Neighbours: the marks in the squares turn with the live wind, one turn in
  10 s at the nominal wind (slower than the rotors, 6 s); rotors and marks follow
  `windFactor` as the wind updates.
- Footer send button: `data-cursor-plain` — no cursor underline on the square.

## 2026-10-29 (Diana's review)

- Header is **fixed** while the page scrolls and slides out (400) when the
  footer reaches it, back on scroll up (`components/ui/header-shell.tsx`, reads
  the footer's real position on scroll — a ScrollTrigger start was stale above
  the Steps pin).
- Process: each stage holds a quarter of the pin; the handle reaches a stage's
  tick as it starts, so word, text and active label always match the handle.
  Stage word: the descenders dissolve inside the photo instead of being cut —
  `text-fade-on-dark` now fades over the 0.21em tail and lifts the word by
  what that needs (a deliberate departure from the Figma frame).
- What we do: no hover (the 1.3× / .4 effect and the "View" cursor removed).
- Field planner: vertical grid rules run edge to edge (Figma stopped them 13 short).
- Neighbours: rotors turn round their hubs (`svgOrigin`) — they swung off the towers.
- Preloader squares: a same-colour 1 px ring closes hairline seams.

## 2026-10-29 (adaptives)

**Leeward adaptives: 1024 / 768 / 390, menu, preloader** (ADR-0033). Fluid
tokens between the four frames, a fluid module grid, the hero at 100svh.

- New: `src/lib/breakpoints.ts` (`fl`, `cols`, `modules`, `showAt`),
  `src/lib/square-wave.ts` (the diagonal wave, shared by the page transition and
  the menu), `src/lib/preloader.ts` + `components/common/preloader.tsx`,
  `components/ui/site-menu.tsx` (768 / 390 full-screen menu).
- Header: three compositions (1440/1024 nav · 768 CTA + menu · 390 logo square,
  plate CTA "See our parks"); the current page's link is muted.
- Figma changed since the 1440 build: hero "Scrim · top" (1440 / 1024), footer
  glass deep 55 % and shade to 85 %, live-tile label on-dark — all applied.
- Focus (keyboard): 2 px moss outline, 4 off; PlateButton active scale .98 (100).
- Blocks: What we do (rows split per frame), Process (`photoWindowFluid`, squares
  hidden at rest at 390, inactive labels `muted`, shade to 75 %), Field planner
  (map scales with its box), Neighbours (768 / 390 scroller + indicator), Partners
  (logo boxes per frame), Parks map (one map per frame, `wind-dashes-adaptive.ts`,
  card under the map at 390, tap at ≤ 1024), Land or sea (390 vertical, flips per
  frame), Right now, Steps (one field layer per frame, pins by its bottom on
  phones), Questions.
- Fluid weights are Tier 1 (`--raw-w390` … `--raw-w1440`, `--raw-fl-p`).
- No hanging words between frames: headings that Figma itself leaves on one word
  at 390 / 768 (Neighbours h3s, Steps h2) are balanced at every other width
  (`max-lg:text-balance at-ref:text-wrap`; Steps' break only `at-390`). Variants
  `at-ref` / `at-390` in globals.css — block form: the shorthand with a comma
  in the media list breaks the CSS parse.
- QA: `figma-diff.mjs` takes the frame viewport heights (1440×900, 1024×768,
  768×900, 390×760); new `widths-check.mjs` (13 in-between widths: overflow,
  overlaps, hanging words, tile gaps, squeezed controls), `contrast-check.mjs`,
  `probe.mjs`, `preloader-check.mjs`.

## 2026-10-29

**Leeward, 1440: Home, Wind parks, Landowners built from Figma
`WINXFW2nTM7zYwd5dGgm1T`** (handoff `leeward-handoff.md`). Adaptives (1024 /
768 / 390) are a later task. Every block and every state frame is checked
against its Figma screenshot with `tools/qa/figma-check.mjs` — all within
1 px (`DESIGN-MAP.md`).

- **Motion is GSAP + ScrollTrigger** (ADR-0031): new dependency `gsap@3.15`,
  `src/lib/gsap.ts`, `useGsap`. Pins: Process (4 screens), Steps (3).
- **1440 base, 1 px spacing unit, self-hosted Archivo** (ADR-0032).
- New routes `/wind-parks`, `/landowners` (+ robot forms, proxy map).
- `/api/contact` takes an email-only lead (`source: "desk-study"`).
- `tools/qa/figma-diff.mjs`, `figma-shift.mjs`, `figma-crop.py`,
  `figma-check.mjs` + `figma-blocks.json`: Figma-vs-page pixel checks.
- Figma vs Chrome text, both fixed in code: Chrome counts tracking after the
  last glyph (`trail-h1` / `trail-h2` on centred lines), and drops the "fi"
  ligature under letter-spacing (`figmaText()`).

## 2026-10-14

**Lint is a real check again (ADR-0030).** Eight rules switched off in
`eslint.config.mjs` hid 63 problems (14 `any`, unused code, unexplained
`@ts-expect-error`, a `@ts-nocheck`, setState in effects). All fixed — the
animation engine with sign-off, types only (plus `Handle` honouring `tag`) —
and the rules restored; `yarn lint --max-warnings 0` passes on the starter
and on every Payload kit. `verify.sh` flags the engine diff until committed.

**SEO, part 2: content at scale, local, languages, and growth after launch.**

- **Payload kits `blog` and `collection`** (`scaffold.sh blog|collection`, both
  bringing `templates/cms-shared`). Blog: posts / topics / authors,
  `/blog/{,<slug>,topic/<slug>,author/<slug>,feed.xml}`, `BlogPosting` +
  `Person` + breadcrumb, `revisedAt` as the only `lastmod`, old slugs → 308,
  thin topics `noindex`. Collection: one template for many pages (locations,
  services…), a quality bar (own words + facts) deciding indexing with the
  reason in the admin, `Service` / `LocalBusiness` / `FAQPage` by kind,
  group links. Verified against a seeded Postgres (Payload 3.89, Next 16.3.7):
  types / lint / build clean, every route ● SSG, Lighthouse A11y / BP / SEO
  100. References: `payload-cms/references/{blog,collection-pages}.md`;
  decision D17; `/cms` phases 4b / 4c.
- **Local SEO** — skill `local-seo`; `siteConfig.organization` gains
  `openingHours`, `geo`, `areaServed`, `priceRange`, `hasMap`;
  `getLocalBusinessStructuredData()` per location. Bare-starter output unchanged.
- **hreflang (opt-in)** — skill `i18n-seo`; `ROUTES[].alternates`,
  `src/utils/seo/hreflang.ts` (an invalid code fails the build),
  `generateMetadata({ languages, alternateLocales })`, sitemap alternates;
  `qa:seo` FAILs non-reciprocal / invalid / relative hreflang and WARNs on a
  missing self-reference or x-default, `<html lang>` mismatch, a
  cross-language canonical.
- **`/seo-grow`** — skill + command + `yarn seo:grow`
  (`tools/qa/gsc-grow.mjs`): a Search Console export → the site's own CTR
  curve, striking distance, low CTR, zero-click, decliners, cannibalisation.
- `qa:seo`: `/llms.txt` must list every *registry* page; CMS collection pages
  may be a curated subset (it is a map, not a dump).


**SEO: one route registry, `/llms.txt`, explicit AI-crawler policy, page
schema, and a crawler that checks values.** After a gap analysis against
coreyhaines31/marketingskills (its `seo-audit`, `ai-seo`, `schema` skills):

- `src/lib/routes.ts` (`ROUTES`) lists every public page; `sitemap.xml`,
  the new `/llms.txt` (`src/app/llms.txt/route.ts`, prerendered) and the
  breadcrumb JSON-LD read it. `verify.sh` FAILs on a `page.tsx` without an
  entry. The sitemap no longer stamps `lastModified: new Date()` — `<lastmod>`
  only from a route's real `updated` date (new WARN in `verify.sh`).
- `robots.ts` writes a named group per AI crawler, grouped by purpose
  (`search` / `userFetch` / `training`) and switched by
  `siteConfig.aiCrawlers` (defaults: all allowed — same behaviour as before,
  now stated).
- `siteConfig.organization` (founding date, contact, address, `sameAs`) feeds
  the Organization JSON-LD and `/llms.txt`; `siteConfig.verification` from the
  new env vars `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION`.
- `structured-data.ts` gained typed builders (Breadcrumb, Article/BlogPosting,
  Service, FAQPage, Person, LocalBusiness via `type`) and `jsonLdGraph()`;
  `<JsonLd>` (`src/components/common/json-ld.tsx`) renders them with `<`
  escaped. `/privacy-policy` carries a breadcrumb.
- `yarn qa:seo` (`tools/qa/seo-crawl.mjs`) crawls the served HTML as people and
  as Googlebot: titles, descriptions, canonicals, h1, JSON-LD, broken links,
  orphans, depth, sitemap/llms.txt agreement, robot-form parity. In `/ship`.
- Skills corrected: `schema-markup` no longer sells FAQ rich results (Google
  stopped showing them 7 May 2026; HowTo 2023; sitelinks search box 2024);
  `aeo-visibility` covers user-triggered fetchers, CDN/WAF blocks, measuring
  citation *rates* over repeated runs and Google's own AI-features stance;
  `seo-audit` adds the new-page findability checklist and the post-launch
  striking-distance / CTR pass; the auditor treats fetched pages as untrusted.

## 2026-10-10

**Consent UI is branded per project.** The cookie banner and preferences modal
now style only through `--consent-*` tokens (surface, text, action, action text,
two radii) that default to the neutral theme; every project re-points them at
its palette and matches its type and buttons as part of the first build
([[components/common|common]] → *Brand the consent UI*, step in [[new-page]],
check in `qa-verify`). The banner copy is cut to two lines: "We use cookies to
keep the site working. See our cookie policy."

## 2026-10-07

**CMS admin flow — `/cms`, three skills, copy-ready kits.** The Payload admin
built for a production site (every string editable, SEO per page with a link
preview, the site's look, consented analytics, an editor's guide with
screenshots) is now the starter's default way to add a CMS. New:
`obsidian/workflows/cms-admin.md`; skills `payload-admin` and
`payload-analytics`; `payload-cms` rewritten around decisions D1–D16 with
`references/` (content model, Supabase wiring, SEO global, legal rich text) and
`templates/` kits (`core`, `admin`, `analytics`, `guide`, `legal`) copied by
`scaffold.sh`; `tools/qa/admin-shots.mjs` (`yarn qa:shots`). Changed:
`generateMetadata` gains `absoluteTitle` / `ogImageSize` / `noIndex` / `locale`
and `getSiteStructuredData` takes overrides (both default to `siteConfig`);
`verify.sh` skips Payload's generated types and admin routes; rule `payload.md`
and [[cms-payload]] rewritten. Reasoning: [[decisions-log]] ADR-0027.

## Baseline — built from `next16-claude-starter` v0.1.0

What the starter ships, so the first project entry has something to diff against:

| Area | What is there |
|------|---------------|
| Framework | Next.js 16 App Router · React 19 · TypeScript · Yarn · Node ≥ 20.19 |
| Styling | Tailwind v4, CSS-only config, three-tier design tokens ([[design-system]]) |
| Motion | Vendored spring engine + `spring-text-engine`, shared rAF ticker, reduced-motion ([[animation-system]]) |
| Layout | Adaptive scaling grid — root font-size tracks the viewport ([[design-system]]) |
| Scroll | Lenis smooth scroll + Zustand scroll store ([[smooth-scroll]]) |
| Server | `app/api` route handlers, zod-validated env, `{ data }`/`{ error }` envelope ([[api-architecture]]) |
| SEO | Metadata generator, `robots.ts`, `sitemap.ts`, JSON-LD ([[seo-metadata]]) |
| Agent harness | 8 commands, 7 path-scoped rules, 11 skills, 4 subagents, `verify.sh` ([[agent-harness]]) |
| Not included | CMS, database, auth, payments, i18n, tests — added per project ([[backend/README]]) |

The home view (`src/views/home.tsx`, route `/`) ships empty on purpose — start
there ([[new-page]]).

<!-- Log this project's changes below, newest first, under a `## YYYY-MM-DD` heading. -->

## 2026-10-06 — The starter inherits lessons from many production sites

What 50+ production sites built from this starter taught — measured, optimised
and reviewed on real phones — is now part of the starter. Reasoning:
[[decisions-log]] ADR-0026.

- **New `knowledge/` section.** [[fix-catalog]] — every fix that moved a measured
  number, by area (LCP/load, hydration/TBT, CLS, scroll, 3D/WebGL, fonts/media,
  accessibility, SEO/robots/metadata, phones/iOS), each with symptom, cause, fix,
  before → after and *rule* (≥ 3 sites) or *observed* (1–2) status; it ends with
  the starter defaults that must not be undone. [[pitfalls]] — measurement,
  tooling, code and design-to-code traps. [[knowledge/README]] — how to use them
  and the evidence rules for adding to them; [[templates/fix-entry]].
- **New workflows.** [[testing-pipeline]] — build → `next start` → Lighthouse ×3
  PC + mobile (people + robot form) → scroll test PC + mobile (cold + warm) →
  mobile/iOS probes → axe sweep → real host → real device, with the bars:
  Performance ≥ 90 on PC and mobile, A11y/BP/SEO 100, scroll ideal (no frame
  > 50 ms). [[mobile-device-qa]] — the companion to the new `mobile-device-qa`
  skill (`/mobile`): Safari's toolbar resize, 120 Hz and dt, no phone frame caps,
  WebGL context loss, menus (dvh + safe area + dark mode), touch, gyroscope,
  loader and first scroll, stills, WebKit, the device walk.
- **Workflows updated** to the evolved practice and linked to the knowledge:
  [[optimize-load]] (the bars, the levers in the order they pay),
  [[optimize-performance]] (the scroll test's cause column → fix table),
  [[optimize-3d-scene]] (§3 prewarm against real targets; §5 **no fixed phone
  cap** + desktop 60 fps draw cap — replaces the 30/45 fps budgets; §13 never stop
  a visible canvas, context recovery; the starter's new scene helpers),
  [[qa-verification]] (layers 3 and 4: the `tools/qa/` checks and a real phone),
  [[seo-aeo]] (robot form, origin, empty `loading.tsx`, SEO 100 hiding real
  defects), [[ship]] (the new budget and post-deploy checks), [[new-page]]
  (build-it-fast defaults), [[ai-agent-guide]] and [[agent-harness]] (the new
  skill, command and `tools/qa/` scripts).

## 2026-09-30 — Dependency refresh: Next 16.3.7, React 19.3

Bumped to pick up upstream Turbopack fixes in the 16.3.x patch line.

- `next` + `eslint-config-next` 16.3.1 → 16.3.7
- `react` / `react-dom` 19.2.8 → 19.3.0 (and `@types/react*` → 19.3.0)
- `zod` 4.4.3 → 4.6.5 · `@types/node` → 24.19.0
- Still held back (see [[tech-stack]] § Deliberately held back): ESLint 10,
  TypeScript 7, `@types/node` 26.
- Installs must run on the `.nvmrc` Node (24.16.0); Yarn rejects Node < 20.19
  via `engines`.

## 2026-09-18 — `optimize-load`: Lighthouse as a measured workflow

- **New skill `optimize-load`** + `/load` command + [[optimize-load]]. Audits all
  four Lighthouse categories across **laptop, tablet and mobile**, medians of 3+
  runs, then fixes what the audit blames and re-measures. Hard rule 13 now routes
  by *which half* is slow — load → `optimize-load`, scroll jank after load →
  `optimize-performance` — because Lighthouse never scrolls and cannot see the
  second.
- **`references/runner.md`** carries the Lighthouse Node-API runner (three form
  factors, medians, per-audit failures by weight), a `PerformanceObserver` CLS
  probe — Lighthouse routinely reports shifts with **no node attached** — and the
  WCAG contrast arithmetic.
- **`references/fixes.md`** carries the fixes by weight (TBT 30 · LCP 25 · CLS 25),
  the LCP phase-breakdown table that names which fix applies, the measured
  contrast floors (**0.55 black on light, 0.46 white on black**), and the
  width-reservation pattern for figures that count up.
- **Findings worth carrying between projects**, all recorded: a single run is an
  anecdote (LCP swung 2.7→4.6s on an unchanged build); axe samples animated pages
  mid-reveal and reports artifacts; CLS sums distance, not frames, so speeding an
  animation up does nothing; and a CLS of 0 may just mean the trace ended early.
- **Ownership tidied so the skills cannot drift** — `seo-audit` §5 and
  [[seo-aeo]] now delegate Core Web Vitals to `optimize-load` instead of
  restating them (they were still advising a single Lighthouse run on one
  profile).
- **The ship gate now routes through it** — [[ship]] and the `ship-check` skill
  ask for all four categories ≥ 90 on all three profiles, medians of 3+, and name
  `optimize-performance` as the second pass Lighthouse cannot do.
- **No new dependency** — both scripts install into a scratch directory.
- See [[decisions-log]] ADR-0025 for why this is a second skill rather than an
  extension of the first.


## 2026-09-17 — performance becomes a measured workflow

- **New skill `optimize-performance`** + `/perf` command + [[optimize-performance]].
  Performance work now runs a loop — build, measure in real Chrome, attribute,
  fix one thing, re-measure — instead of applying a checklist. Hard rule 13 in
  `AGENTS.md` routes any "it's slow / janky / stutters" request into it; the old
  3D rule moved to 14.
- **The diagnostic it adds:** scroll the whole page twice and compare cold
  against warm. A page that stutters on the *first* pass and is smooth after is
  not slow — it is fetching and decoding lazy media inside the frames a reveal
  animation is running in. Lighthouse cannot see this (it never scrolls), and
  neither can you by hand, because you have already warmed the page.
- **References:** `references/measuring.md` carries the scroll bench (real wheel
  events over CDP, `requestAnimationFrame` deltas, long tasks, resource timing)
  and how to read it; `references/fixes.md` carries the fixes, most-likely first,
  including a `warmMedia` implementation with the four traps that make a naive
  version silently do nothing.
- **No new dependency** — the bench uses `playwright-core` installed in a scratch
  directory, not in the project.
- See [[decisions-log]] ADR-0024 for why this is a loop rather than a checklist.


## 2026-09-08

**`optimize-3d-scene` skill — resize no longer switched off on touch.** §13 of
the skill (and `patterns.md` §5 / §14) told agents to attach *no* `resize`
listener on the mobile tier, to dodge the iOS URL bar. That also removed the
only path that could react to a breakpoint drag, a rotation or DevTools
emulation being turned off, so a scene loaded as a phone kept its phone
framebuffer, frame budget, parked pointer and hidden desktop passes on a desktop
viewport and rendered skewed. The skill now listens on every tier, ignores
height-only changes on a coarse pointer, and re-reads the tier on a width
change or a pointer-media-query flip, with a `retune()` that re-applies DPR,
budget, visibility, draw range and pointer binding without compiling a program.
§2 and §11 of `SKILL.md` and the [[optimize-3d-scene]] workflow note were
updated to match; §14 gained a tier-switch round-trip check. Reasoning in
[[decisions-log]] ADR-0023. Measured on the project that surfaced it: phone
390×844 / 3 draws ↔ desktop 2160×1350 / 4 draws, program count unchanged.
- 2026-11-12 — optimization pass 1: no forced layouts per frame from the partners row and the process bar (phone scroll janky → ideal locally). See `optimization-history.md`.
