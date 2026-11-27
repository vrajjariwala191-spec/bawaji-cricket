"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md → "Site menu" · obsidian/frontend/mobile-menus.md

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";

import { ArrowIcon } from "@/components/ui/arrow-icon";
import { LiveDot } from "@/components/ui/live-dot";
import { Logo, LogoSquare } from "@/components/ui/logo";
import { Pinwheel } from "@/components/ui/pinwheel";
import { PlateButton } from "@/components/ui/plate-button";
import type { NavItem } from "@/components/ui/site-header";
import { useMotionOff } from "@/hooks/use-motion-off";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { st } from "@/lib/breakpoints";
import { duration, EASE_ENTER, gsap, registerGsap } from "@/lib/gsap";
import { useLiveWind } from "@/lib/live-wind";

export interface SiteMenuContent {
  openLabel: string;
  closeLabel: string;
  tiles: readonly {
    number: string;
    label: string;
    caption: string;
    href: string;
    photo: string;
  }[];
  cta: NavItem;
  email: string;
  address: string;
  socials: readonly NavItem[];
  liveLabel: string;
}

export interface SiteMenuProps {
  content: SiteMenuContent;
  /** 768: the header CTA stays in the menu's top bar. */
  cta: NavItem;
}

/** Rings of modules leave the button's corner: ms between two rings. */
const RING_MS = 25;
/** The rotor's turn while the rings land, and how far it runs. */
const ROTOR_MS = 350;
const ROTOR_TURN = 540;
/** Closing runs about 20 % faster than opening. */
const CLOSE_K = 0.8;
/** A press turns these modules of page colour over a tile, one each 40 ms. */
const TURN_STEP = 0.04;
/** Their photos are ready well before anyone asks for the menu. */
const WARM_AFTER_MS = 1500;
const TURN_CELLS = {
  base: [[1, 0], [2, 0]],
  md: [[1, 0], [2, 0], [1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
};

interface Cell {
  key: string;
  x: number;
  y: number;
  ring: number;
}

interface Wave {
  cells: Cell[];
  size: number;
  last: number;
}

const NO_WAVE: Wave = { cells: [], size: 0, last: 0 };

/** Modules over the screen, by ring round the top right corner, where the button is. */
const buildWave = (size: number): Wave => {
  const cols = Math.ceil(window.innerWidth / size);
  const rows = Math.ceil(window.innerHeight / size);
  const cells: Cell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) cells.push({ key: `${x}-${y}`, x, y, ring: Math.max(cols - 1 - x, y) });
  }
  return { cells, size, last: Math.max(...cells.map((cell) => cell.ring)) };
};

const noop = () => () => {};

/** Figma "Header · menu button": ink 52, two 18 × 2 bars at 17 / 21 and 17 / 29. */
const MenuBars = () => (
  <>
    <span aria-hidden="true" className="absolute left-17 top-21 h-2 w-18 bg-on-dark" />
    <span aria-hidden="true" className="absolute left-17 top-29 h-2 w-18 bg-on-dark" />
  </>
);

/**
 * The menu at 768 / 390 (8072:5807 · 8072:5780): full screen on the page colour.
 * Link tiles with their page's hero photo, then (390) the CTA, email and address;
 * socials and the dark "Wind at our parks" tile sit at the bottom. Only the part
 * under the top bar scrolls, so nothing passes under the close button.
 * Opening (Diana's pick, A3): dark modules land in rings from the button while
 * its bars become a turning rotor and then a cross; the items rise (300, stagger
 * 40) as the modules go: about 0.3 s to the menu (Diana). Closing runs it back, 20 % faster. A press on a tile
 * turns modules of page colour over its photo as the page transition comes.
 */
export const SiteMenu = ({ content, cta }: SiteMenuProps) => {
  const [open, setOpen] = useState(false);
  const [wave, setWave] = useState<Wave>(NO_WAVE);
  // The photos load when the menu is asked for, not with every page.
  const [warm, setWarm] = useState(false);
  // The portal needs document.body: client only, without a mount effect.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const id = useId();
  const pathname = usePathname();
  const motionOff = useMotionOff();
  const live = useLiveWind();
  useScrollLock(open);

  useEffect(() => {
    registerGsap();
    const timer = setTimeout(() => setWarm(true), WARM_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const part = (name: string) => closeRef.current?.querySelector<HTMLElement>(`[data-${name}]`) ?? null;
  const bar = (n: number) => closeRef.current?.querySelector<HTMLElement>(`[data-bar="${n}"]`) ?? null;
  const moveBars = (tl: gsap.core.Timeline, at: number, shift: number, turn: number, k = 1) =>
    tl
      .to(bar(1), { y: shift, rotation: turn, opacity: 1, duration: duration(300) * k, ease: EASE_ENTER }, at)
      .to(bar(2), { y: -shift, rotation: -turn, opacity: 1, duration: duration(300) * k, ease: EASE_ENTER }, at);

  const show = () => {
    if (busy.current || open) return;
    if (motionOff) {
      setOpen(true);
      gsap.fromTo(panelRef.current, { opacity: 0 }, { opacity: 1, duration: duration(200) });
      return;
    }
    busy.current = true;
    setWave(buildWave(probeRef.current?.offsetWidth ?? 92));
  };

  // The curtain has rendered: the rings land, the rotor turns.
  useEffect(() => {
    if (!wave.cells.length || open) return;
    const squares = Array.from(curtainRef.current?.children ?? []);
    const step = RING_MS / 1000;
    const tl = gsap.timeline();
    wave.cells.forEach((cell, i) => tl.set(squares[i], { opacity: 1 }, cell.ring * step));
    tl.to([bar(1), bar(2)], { opacity: 0, duration: 0.1 }, 0);
    tl.set(part("rotor"), { opacity: 1 }, 0);
    tl.fromTo(part("rotor"), { rotation: 0 }, { rotation: ROTOR_TURN, duration: duration(ROTOR_MS), ease: "power2.in" }, 0);
    tl.to(part("rotor"), { opacity: 0, duration: duration(300) }, duration(ROTOR_MS));
    moveBars(tl, duration(ROTOR_MS), 4, 45);
    tl.call(() => setOpen(true), undefined, wave.last * step + 0.05);
    return () => {
      tl.progress(1).kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per wave
  }, [wave]);

  // The panel is up under the modules: they go, the items come.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    if (motionOff) return;
    const squares = Array.from(curtainRef.current?.children ?? []);
    const items = panelRef.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [];
    gsap.set(panelRef.current, { opacity: 1 });
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
      },
    });
    tl.to(squares, { opacity: 0, duration: 0.15, stagger: { amount: 0.12, from: "random" } }, 0);
    tl.fromTo(items, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: duration(300), ease: EASE_ENTER, stagger: 0.04 }, 0);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on opening
  }, [open]);

  /** Everything back at rest at once: the page has changed under the menu. */
  const reset = useCallback(() => {
    gsap.set(panelRef.current, { opacity: 0 });
    gsap.set(panelRef.current?.querySelectorAll("[data-turn]") ?? [], { clearProps: "transform" });
    busy.current = false;
    setOpen(false);
    setWave(NO_WAVE);
  }, []);

  const hide = useCallback(() => {
    if (busy.current || !open) return;
    if (motionOff) {
      gsap.to(panelRef.current, {
        opacity: 0,
        duration: duration(200),
        onComplete: () => {
          setOpen(false);
          toggleRef.current?.focus();
        },
      });
      return;
    }
    busy.current = true;
    const squares = Array.from(curtainRef.current?.children ?? []);
    const step = (RING_MS * CLOSE_K) / 1000;
    const tl = gsap.timeline({
      onComplete: () => {
        setWave(NO_WAVE);
        busy.current = false;
        toggleRef.current?.focus();
      },
    });
    tl.to(squares, { opacity: 1, duration: 0.14 }, 0);
    tl.call(
      () => {
        gsap.set(panelRef.current, { opacity: 0 });
        setOpen(false);
      },
      undefined,
      0.16,
    );
    // Back to the button, the furthest ring first.
    wave.cells.forEach((cell, i) => tl.set(squares[i], { opacity: 0 }, 0.18 + (wave.last - cell.ring) * step));
    gsap.set(part("rotor"), { rotation: ROTOR_TURN });
    tl.to([bar(1), bar(2)], { opacity: 0, duration: 0.1 }, 0);
    tl.to(part("rotor"), { opacity: 1, duration: 0.1 }, 0);
    tl.to(part("rotor"), { rotation: 180, duration: duration(ROTOR_MS) * CLOSE_K, ease: "power2.out" }, 0);
    tl.to(part("rotor"), { opacity: 0, duration: 0.1 }, duration(ROTOR_MS) * CLOSE_K);
    moveBars(tl, duration(ROTOR_MS) * CLOSE_K, 0, 0, CLOSE_K);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `moveBars` only reads refs
  }, [motionOff, open, wave]);

  // Esc closes; Tab stays in the menu.
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
      if (event.key !== "Tab" || !panelRef.current || !closeRef.current) return;
      const stops = [closeRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a,button")];
      const i = stops.indexOf(document.activeElement as HTMLElement);
      const next = stops[(i + (event.shiftKey ? -1 : 1) + stops.length) % stops.length];
      event.preventDefault();
      next.focus();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, hide]);

  // The new page has opened under the page transition's squares.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    reset();
  }, [pathname, reset]);

  const onLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!open) return;
    const link = event.currentTarget;
    const url = new URL(link.href, window.location.href);
    if (url.pathname !== window.location.pathname) {
      // The page transition is on its way; the menu stays under it until the page changes.
      if (!motionOff) {
        gsap.to(link.querySelectorAll("[data-turn]"), { rotationY: 0, duration: duration(200), ease: "power2.out", stagger: TURN_STEP });
      }
      return;
    }
    if (url.hash) reset();
    else hide();
  };

  const covering = wave.cells.length > 0 || open;

  const panel = (
    <>
      <span ref={probeRef} aria-hidden="true" className="pointer-events-none fixed size-(--module) opacity-0" />
      <div
        id={id}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        data-site-menu
        className={`fixed inset-x-0 top-0 z-30 flex h-dvh flex-col bg-menu-surface pb-[env(safe-area-inset-bottom)] text-menu-foreground opacity-0 lg:hidden ${open ? "" : "pointer-events-none invisible"}`}
      >
        <div className="flex h-header shrink-0 items-center justify-between px-margin">
          <Link href="/" aria-label="Bawaji Cricket Ground — home" onClick={onLink} data-cursor-plain className="text-ink">
            <Logo className="hidden h-32 w-137 md:block" />
            <span className="md:hidden">
              <LogoSquare />
            </span>
          </Link>
          <div className="flex items-center gap-12">
            <PlateButton href={cta.href} className="hidden md:flex">
              {cta.label}
            </PlateButton>
            {/* The close button stands here, over everything. */}
            <span aria-hidden="true" className="size-52" />
          </div>
        </div>

        {/* Only this part scrolls: the close button keeps its band above it. Lenis is stopped and would swallow its wheel. */}
        <div data-lenis-prevent className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [&>*]:shrink-0">
          <nav aria-label="Menu" className="px-margin" style={{ paddingTop: st(32, 32, 32, 24) }}>
            <ul className="grid grid-cols-1 gap-16 md:grid-cols-2 md:gap-gutter">
              {content.tiles.map((tile) => {
                // 390: a clean photo with the text under it, in ink · 768: five modules, four columns, the text on the photo.
                const tileClass =
                  "relative flex flex-col overflow-clip md:h-[min(calc(var(--module)*5),55svh)] md:justify-end md:p-20 md:text-on-dark";
                const tileBody = (
                  <>
                      <span className="relative block h-[min(calc(var(--module)*1.5),14.5svh)] shrink-0 md:absolute md:inset-0 md:h-auto">
                        <Image
                          src={tile.photo}
                          alt=""
                          fill
                          loading={warm ? "eager" : "lazy"}
                          sizes="(max-width: 560px) 100vw, 50vw"
                          className="object-cover"
                        />
                        {/* Only under the title: the photo stays clean above it. */}
                        <span aria-hidden="true" className="absolute inset-0 hidden [background-image:var(--menu-shade)] md:block" />
                      </span>
                      {(["base", "md"] as const).map((bp) =>
                        TURN_CELLS[bp].map(([c, r]) => (
                          <span
                            key={`${bp}-${c}-${r}`}
                            data-turn
                            aria-hidden="true"
                            // Edge-on until pressed: at rest the photo is whole.
                            className={`absolute size-(--module) bg-page [transform:rotateY(90deg)] ${bp === "base" ? "md:hidden" : "hidden md:block"}`}
                            style={{ left: `calc(var(--module) * ${c})`, top: `calc(var(--module) * ${r})` }}
                          />
                        )),
                      )}
                      {/* On the sky: ink. */}
                      <span className="absolute left-20 top-16 text-body-s text-ink">{tile.number}</span>
                      {tile.href && <ArrowIcon className="absolute right-20 top-16 size-16 text-ink" />}
                      <span className="relative mt-12 text-h2 font-medium text-ink md:mt-0 md:text-on-dark">{tile.label}</span>
                      <span className="relative mt-4 text-body-m text-muted md:mt-8 md:text-on-dark-soft">{tile.caption}</span>
                  </>
                );
                return (
                  <li key={tile.label} data-item>
                    {tile.href ? (
                      <Link href={tile.href} onClick={onLink} data-cursor="View" className={tileClass}>
                        {tileBody}
                      </Link>
                    ) : (
                      <div className={tileClass}>{tileBody}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div data-item className="mt-16 md:hidden">
              <PlateButton href={content.cta.href} onClick={onLink} className="w-full" stretch>
                {content.cta.label}
              </PlateButton>
            </div>
          </nav>

          <div data-item className="mt-24 px-margin">
            <a href={`mailto:${content.email}`} className="block min-h-44 py-8 text-title-m font-medium text-ink">
              {content.email}
            </a>
            <p className="text-body-m text-muted">{content.address}</p>
          </div>

          <div data-item className="relative mt-auto flex min-h-(--module) items-end pt-32">
            <ul className="flex flex-col px-margin pb-24 text-body-m text-ink md:flex-row md:gap-20">
              {content.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} className="flex min-h-44 items-center">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
            {/* "Tile · live (corner)": two modules wide, one high, flush to the corner. */}
            <div className="absolute bottom-0 right-0 h-[max(var(--module),calc(var(--spacing)*83))] w-[max(calc(var(--module)*2),calc(var(--spacing)*167))] bg-deep px-16">
              <p className="mt-12 flex items-center gap-8 text-body-s text-on-dark-soft">
                <LiveDot />
                {content.liveLabel}
              </p>
              <p className="absolute bottom-12 text-title-l font-medium text-on-dark">
                {live.direction} {live.speed.toFixed(1)} m/s
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* The rings: dark modules over everything but the button. */}
      <div ref={curtainRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden lg:hidden">
        {wave.cells.map((cell) => (
          <span
            key={cell.key}
            className="absolute bg-deep opacity-0"
            // A pixel over the neighbours, so fractional modules leave no hairlines.
            style={{ left: wave.size * cell.x, top: wave.size * cell.y, width: wave.size + 1, height: wave.size + 1 }}
          />
        ))}
      </div>

      {covering && (
        <div className="fixed right-(--space-margin) top-0 z-50 flex h-header items-center lg:hidden">
          <button
            ref={closeRef}
            type="button"
            aria-label={content.closeLabel}
            onClick={() => hide()}
            className="relative size-52 rounded-control bg-ink"
          >
            <span
              data-bar="1"
              aria-hidden="true"
              className="absolute left-17 top-21 h-2 w-18 bg-on-dark"
              style={motionOff ? { transform: "translateY(4px) rotate(45deg)" } : undefined}
            />
            <span
              data-bar="2"
              aria-hidden="true"
              className="absolute left-17 top-29 h-2 w-18 bg-on-dark"
              style={motionOff ? { transform: "translateY(-4px) rotate(-45deg)" } : undefined}
            />
            <span data-rotor aria-hidden="true" // The hub is the turning point and the button's middle.
              className="absolute left-12 top-14 size-24 origin-[57.6%_51.3%] text-on-dark opacity-0">
              <Pinwheel />
            </span>
          </button>
        </div>
      )}
    </>
  );

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        aria-label={content.openLabel}
        aria-expanded={open}
        aria-controls={id}
        onClick={show}
        className="relative size-52 rounded-control bg-ink lg:hidden"
      >
        <MenuBars />
      </button>
      {mounted && createPortal(panel, document.body)}
    </>
  );
};
