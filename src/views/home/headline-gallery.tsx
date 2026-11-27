"use client";

import { useEffect, useRef } from "react";

/**
 * Headline Gallery section — Bawaji Cricket Ground Edition.
 *
 * Full-screen hero section on a cobalt field: condensed headline
 * "A [cricket photo] WORLD-CLASS / CRICKET [cricket photo] / GROUND"
 * with tilted polaroids, aside paragraph with animated "↳ OUR SERVICES" link,
 * and wide panoramic banner carousel with cricket ground action under floodlights.
 */
export const HeadlineGallery = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = rootRef.current;
    if (!section) return;

    // Load Sofia Sans fonts if not present
    const fontId = "sofia-sans-fonts";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Sofia+Sans+Extra+Condensed:wght@900&family=Sofia+Sans:wght@400;700&display=swap";
      document.head.appendChild(link);
    }

    // --- Script execution for Headline Gallery ---
    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PRESETS: Record<string, [number, number]> = {
      default: [170, 26],
      gentle: [120, 14],
      wobbly: [180, 12],
      stiff: [210, 20],
      slow: [280, 60],
      molasses: [280, 120],
    };

    function spring({
      from = 0,
      to = from,
      preset = "default",
      tension,
      friction,
      onUpdate,
      onRest,
    }: {
      from?: number;
      to?: number;
      preset?: string;
      tension?: number;
      friction?: number;
      onUpdate?: (v: number) => void;
      onRest?: () => void;
    } = {}) {
      const [t0, f0] = PRESETS[preset] || PRESETS.default;
      const k = tension ?? t0;
      const c = friction ?? f0;
      let x = from;
      let v = 0;
      let target = to;
      let raf = 0;
      let last = 0;

      const step = (now: number) => {
        const dt = Math.min((now - (last || now)) / 1000 || 1 / 60, 1 / 20);
        last = now;
        const n = Math.max(1, Math.ceil(dt * 240));
        const h = dt / n;
        for (let i = 0; i < n; i++) {
          v += (-k * (x - target) - c * v) * h;
          x += v * h;
        }
        if (Math.abs(v) < 1e-3 && Math.abs(x - target) < 1e-4) {
          x = target;
          v = 0;
          onUpdate?.(x);
          raf = 0;
          last = 0;
          onRest?.();
          return;
        }
        onUpdate?.(x);
        raf = requestAnimationFrame(step);
      };

      const api = {
        to(t: number) {
          target = t;
          if (REDUCED) return api.jump(t);
          if (!raf) {
            last = 0;
            raf = requestAnimationFrame(step);
          }
          return api;
        },
        jump(t: number) {
          cancelAnimationFrame(raf);
          raf = 0;
          x = target = t;
          v = 0;
          onUpdate?.(x);
          return api;
        },
        get value() {
          return x;
        },
        stop() {
          cancelAnimationFrame(raf);
        },
      };

      onUpdate?.(x);
      if (to !== from) api.to(to);
      return api;
    }

    const words = Array.from(section.querySelectorAll<HTMLElement>(".hg__word"));
    const slots = Array.from(section.querySelectorAll<HTMLElement>(".hg__slot"));
    const photos = slots.map((s) => s.querySelector<HTMLElement>(".hg__photo")!);
    const band = section.querySelector<HTMLElement>(".hg__band")!;
    const bandMedia = section.querySelector<HTMLElement>(".hg__band-media")!;
    const slides = Array.from(band.querySelectorAll<HTMLElement>(".hg__slide"));
    const slideImgs = slides.map((s) => s.querySelector<HTMLImageElement>("img")!);
    const captionBox = band.querySelector<HTMLElement>(".hg__captions")!;
    const captions = Array.from(band.querySelectorAll<HTMLElement>(".hg__caption"));
    const segs = Array.from(band.querySelectorAll<HTMLButtonElement>(".hg__seg"));
    const fills = segs.map((b) => b.querySelector<HTMLElement>(".hg__seg-fill")!);

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const done = (p: number) => Math.abs(p - 1) < 1e-4;
    const show = (el: HTMLElement, on: boolean) => {
      el.style.visibility = on ? "visible" : "hidden";
    };

    let cur = 0;
    let ariaFor = -1;
    const setProgress = (active: number, frac: number) => {
      fills.forEach((f, j) => {
        f.style.transform = `scaleX(${j < active ? 1 : j === active ? clamp(frac, 0, 1).toFixed(4) : 0})`;
      });
      if (ariaFor !== active) {
        ariaFor = active;
        segs.forEach((b, j) =>
          b.setAttribute("aria-current", j === active ? "true" : "false")
        );
      }
    };

    if (REDUCED) {
      segs.forEach((b, i) =>
        b.addEventListener("click", () => {
          cur = i;
          slides.forEach((s, j) => show(s, j === i));
          captions.forEach((c, j) => show(c, j === i));
          setProgress(i, 1);
        })
      );
      return;
    }

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");

    // Link flow
    const link = section.querySelector<HTMLAnchorElement>(".hg__link");
    if (link) {
      const NS = "http://www.w3.org/2000/svg";
      const arrowBox = link.querySelector<HTMLElement>(".hg__arrow")!;
      const text = link.querySelector<HTMLElement>(".hg__text")!;
      const stem = link.querySelector<SVGElement>(".hg__stem")!;
      const head = link.querySelector<SVGElement>(".hg__head")!;
      const flow = document.createElementNS(NS, "svg");
      flow.setAttribute("class", "hg__flow");
      flow.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(NS, "path");
      Object.entries({
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "1.5",
        "stroke-linecap": "round",
        "stroke-linejoin": "miter",
      }).forEach(([k, v]) => path.setAttribute(k, v));
      flow.append(path);
      link.append(flow);
      link.classList.add("is-flow");
      stem.style.visibility = "hidden";
      head.style.transformOrigin = "6.9px 9.5px";

      let L = 0,
        A = 0,
        U = 0,
        p = 0;
      const draw = () => {
        const start = p * (L - U),
          len = A + p * (U - A);
        path.style.strokeDasharray = `${len.toFixed(2)} ${(L + 20).toFixed(2)}`;
        path.style.strokeDashoffset = (-start).toFixed(2);
        const q = clamp(p / 0.3, 0, 1);
        head.style.opacity = (1 - q).toFixed(3);
        head.style.transform = q ? `scale(${(1 - 0.5 * q).toFixed(3)})` : "";
      };
      const measure = () => {
        const lr = link.getBoundingClientRect(),
          ar = arrowBox.getBoundingClientRect(),
          tr = text.getBoundingClientRect();
        if (lr.width === 0) return;
        const k = ar.width / 8;
        const x0 = ar.left - lr.left + 1.5 * k,
          y0 = ar.top - lr.top + 1 * k;
        const y1 = ar.top - lr.top + 9.5 * k,
          x1 = ar.left - lr.left + 6.5 * k;
        const fs = parseFloat(getComputedStyle(text).fontSize);
        const uL = tr.left - lr.left,
          uR = tr.right - lr.left - 0.06 * fs;
        const y2 = tr.bottom - lr.top - 1 * (fs / 14) - 0.5;
        const bend = Math.max(2, (uL - x1) / 2);
        const d = `M${x0} ${y0}V${y1}H${x1}C${x1 + bend} ${y1} ${uL - bend} ${y2} ${uL} ${y2}H${uR}`;
        flow.setAttribute("width", `${lr.width}`);
        flow.setAttribute("height", `${lr.height}`);
        flow.setAttribute("viewBox", `0 0 ${lr.width} ${lr.height}`);
        path.setAttribute("d", d);
        L = path.getTotalLength();
        A = y1 - y0 + (x1 - x0);
        U = uR - uL;
        draw();
      };

      const flowS = spring({
        from: 0,
        tension: 120,
        friction: 22,
        onUpdate: (v) => {
          p = clamp(v, 0, 1);
          draw();
        },
      });

      let hov = false,
        foc = false;
      const sync = () => flowS.to(hov || foc ? 1 : 0);
      link.addEventListener("pointerenter", (e) => {
        if (canHover.matches && e.pointerType === "mouse") {
          hov = true;
          sync();
        }
      });
      link.addEventListener("pointerleave", () => {
        hov = false;
        sync();
      });
      link.addEventListener("focus", () => {
        if (link.matches(":focus-visible")) {
          foc = true;
          sync();
        }
      });
      link.addEventListener("blur", () => {
        foc = false;
        sync();
      });
      measure();
      document.fonts?.ready.then(measure);
    }

    const lineSprings = words.map((el) =>
      spring({
        from: 0,
        preset: "default",
        onUpdate: (p) => {
          el.style.opacity = done(p) ? "" : clamp(p, 0, 1).toFixed(3);
          el.style.transform = done(p)
            ? ""
            : `translate3d(0, ${((1 - p) * 2.5).toFixed(3)}rem, 0)`;
        },
      })
    );

    const decks = photos.map((el, idx) => {
      const d: {
        el: HTMLElement;
        slot: HTMLElement;
        tilt: number;
        e: number;
        h: number;
        sway: number;
        layers: HTMLElement[];
        cur: number;
        t: number;
        hover: boolean;
        focus: boolean;
        render: () => void;
        enter: ReturnType<typeof spring>;
        hoverS: ReturnType<typeof spring>;
        swing: ReturnType<typeof spring>;
      } = {
        el,
        slot: slots[idx],
        tilt: parseFloat(el.dataset.tilt || "0") || 0,
        e: 0,
        h: 0,
        sway: 0,
        layers: Array.from(el.querySelectorAll<HTMLElement>(".hg__layer")),
        cur: 0,
        t: -idx * 600,
        hover: false,
        focus: false,
        render: () => {},
        enter: null as unknown as ReturnType<typeof spring>,
        hoverS: null as unknown as ReturnType<typeof spring>,
        swing: null as unknown as ReturnType<typeof spring>,
      };

      d.render = () => {
        if (done(d.e) && d.h === 0 && d.sway === 0) {
          el.style.transform = "";
          el.style.opacity = "";
          return;
        }
        const rot = d.tilt * d.e * (1 - d.h) + d.sway;
        const scale = (0.6 + (1 - 0.6) * d.e) * (1 + (1.06 - 1) * d.h);
        el.style.opacity = clamp(d.e * 1.5, 0, 1).toFixed(3);
        el.style.transform = `rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      };

      d.enter = spring({
        from: 0,
        preset: "wobbly",
        onUpdate: (v) => {
          d.e = v;
          d.render();
        },
        onRest: () => {
          if (d.e === 1) entrySettled();
        },
      });

      d.hoverS = spring({
        from: 0,
        preset: "stiff",
        onUpdate: (v) => {
          d.h = v;
          d.render();
        },
      });

      d.swing = spring({
        from: 0,
        preset: "gentle",
        onUpdate: (v) => {
          d.sway = v;
          d.render();
        },
      });

      const sync = () => d.hoverS.to(d.hover || d.focus ? 1 : 0);
      d.slot.addEventListener("pointerenter", (e) => {
        if (canHover.matches && e.pointerType === "mouse") {
          d.hover = true;
          sync();
        }
      });
      d.slot.addEventListener("pointerleave", () => {
        d.hover = false;
        sync();
      });
      d.slot.addEventListener("focus", () => {
        d.focus = true;
        sync();
      });
      d.slot.addEventListener("blur", () => {
        d.focus = false;
        sync();
      });
      return d;
    });

    const advanceDeck = (d: (typeof decks)[0]) => {
      const prev = d.layers[d.cur];
      d.cur = (d.cur + 1) % d.layers.length;
      const img = d.layers[d.cur];
      d.layers.forEach((l) => {
        if (l !== prev && l !== img) {
          show(l, false);
          l.style.zIndex = "";
        }
      });
      prev.style.zIndex = "1";
      img.style.zIndex = "2";
      show(img, true);
      img.style.clipPath = "inset(100% 0 0 0)";
      d.slot.setAttribute("aria-label", img.dataset.alt || "");
      spring({
        from: 0,
        to: 1,
        tension: 114,
        friction: 26.7,
        onUpdate: (p) => {
          img.style.clipPath = done(p)
            ? ""
            : `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`;
        },
        onRest: () => {
          if (d.layers[d.cur] === img) {
            show(prev, false);
            prev.style.zIndex = "";
          }
        },
      });
      spring({
        from: 1.1,
        to: 1,
        tension: 42,
        friction: 16.2,
        onUpdate: (s) => {
          img.style.transform = s === 1 ? "" : `scale(${s.toFixed(4)})`;
        },
      });
    };

    const capWords = captions.map((cap) => {
      const text = cap.textContent?.trim() || "";
      cap.textContent = "";
      return text.split(/\s+/).map((w, i, arr) => {
        const m = document.createElement("span");
        m.className = "w";
        const s = document.createElement("span");
        s.className = "wi";
        s.textContent = w;
        m.append(s);
        cap.append(m);
        if (i < arr.length - 1) cap.append(" ");
        return s;
      });
    });

    const capEntry = capWords[0].map((el) =>
      spring({
        from: 0,
        preset: "default",
        onUpdate: (p) => {
          el.style.opacity = done(p) ? "" : clamp(p, 0, 1).toFixed(3);
          el.style.transform = done(p)
            ? ""
            : `translate3d(0, ${((1 - p) * 0.6).toFixed(3)}em, 0)`;
        },
      })
    );

    const swapWords = (
      list: HTMLElement[],
      from: number,
      to: number,
      onRest?: () => void
    ) =>
      list.forEach((el, i) =>
        setTimeout(
          () =>
            spring({
              from: 0,
              to: 1,
              preset: "default",
              onUpdate: (p) => {
                const y = from + (to - from) * p;
                el.style.transform =
                  y === 0 ? "" : `translate3d(0, ${y.toFixed(2)}%, 0)`;
              },
              onRest: i === list.length - 1 ? onRest : undefined,
            }),
          i * 40
        )
      );

    const slider = { t: 0, zoom: false, hover: false, focus: false };
    setProgress(0, 0);

    const zoomOf = (t: number) =>
      1.08 + (1 - 1.08) * clamp(t / 7000, 0, 1);

    const goTo = (next: number) => {
      if (next === cur) return;
      showCaption();
      captionBox.classList.add("is-masked");
      capEntry.forEach((s) => s.jump(1));
      const prev = cur,
        ps = slides[prev],
        ns = slides[next];
      slides.forEach((s, j) => {
        if (j !== prev && j !== next) {
          show(s, false);
          s.style.zIndex = "";
          s.style.clipPath = "";
        }
      });
      ps.style.zIndex = "1";
      show(ps, true);
      ns.style.zIndex = "2";
      show(ns, true);
      ns.style.clipPath = "inset(100% 0 0 0)";
      slideImgs[next].style.transform = "scale(1.08)";
      spring({
        from: 0,
        to: 1,
        tension: 114,
        friction: 26.7,
        onUpdate: (p) => {
          ns.style.clipPath = done(p)
            ? ""
            : `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`;
        },
        onRest: () => {
          if (cur === next) {
            show(ps, false);
            ps.style.zIndex = "";
          }
        },
      });

      captions.forEach((c, j) => {
        if (j !== prev && j !== next) show(c, false);
      });
      capWords[next].forEach((w) => {
        w.style.opacity = "";
        w.style.transform = "translate3d(0, 120%, 0)";
      });
      show(captions[next], true);
      swapWords(capWords[prev], 0, -120, () => {
        if (cur !== prev) show(captions[prev], false);
      });
      swapWords(capWords[next], 120, 0);
      cur = next;
      slider.t = 0;
      slider.zoom = true;
      setProgress(cur, 0);
    };

    segs.forEach((b, i) =>
      b.addEventListener("click", () => {
        goTo(i);
        slider.t = 0;
        setProgress(cur, 0);
      })
    );
    band.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") slider.hover = true;
    });
    band.addEventListener("pointerleave", () => {
      slider.hover = false;
    });
    band.addEventListener("focusin", () => {
      slider.focus = true;
    });
    band.addEventListener("focusout", (e) => {
      if (!band.contains(e.relatedTarget as Node)) slider.focus = false;
    });

    let loopsReady = false,
      onScreen = false,
      raf = 0,
      last = 0;
    const running = () => loopsReady && onScreen && !document.hidden;
    const tick = (now: number) => {
      const dt = Math.min(now - (last || now), 100);
      last = now;
      decks.forEach((d) => {
        if (d.hover || d.focus) return;
        d.t += dt;
        if (d.t >= 4000) {
          d.t -= 4000;
          advanceDeck(d);
        }
      });
      if (!slider.hover && !slider.focus) {
        slider.t += dt;
        if (slider.t >= 7000) goTo((cur + 1) % slides.length);
      }
      setProgress(cur, slider.t / 7000);
      if (slider.zoom)
        slideImgs[cur].style.transform = `scale(${zoomOf(slider.t).toFixed(4)})`;
      raf = running() ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (running() && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    let settledCount = 0;
    function entrySettled() {
      if (++settledCount === decks.length) {
        loopsReady = true;
        wake();
      }
    }
    document.addEventListener("visibilitychange", wake);

    let revealed = false,
      captionShown = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      const tops = words.map((w) =>
        Math.round(w.getBoundingClientRect().top / 24)
      );
      const lines = [...new Set(tops)].sort((a, b) => a - b);
      words.forEach((w, i) =>
        setTimeout(
          () => lineSprings[i].to(1),
          lines.indexOf(tops[i]) * 80
        )
      );
      decks.forEach((d) => setTimeout(() => d.enter.to(1), 240));
    };

    function showCaption() {
      if (captionShown) return;
      captionShown = true;
      capEntry.forEach((s, i) => setTimeout(() => s.to(1), i * 40));
    }

    const ioSection = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          onScreen = e.isIntersecting;
          if (e.isIntersecting && e.intersectionRatio >= 0.25 - 0.001) reveal();
          wake();
        }),
      { threshold: [0, 0.25] }
    );
    ioSection.observe(section);

    const ioElements = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting || e.intersectionRatio < 0.9 - 0.001) return;
          if (e.target === captionBox) showCaption();
          else reveal();
        }),
      { threshold: 0.9 }
    );
    [...words, ...slots, captionBox].forEach((el) => ioElements.observe(el));

    const ioBand = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.4 - 0.001) {
            showCaption();
            ioBand.disconnect();
          }
        }),
      { threshold: 0.4 }
    );
    ioBand.observe(band);

    const fitBand = () => {
      const W = band.clientWidth,
        H = band.clientHeight,
        extra = (H * 8) / 100,
        H2 = H + extra;
      slideImgs.forEach((img) => {
        const iw = img.naturalWidth || 1584,
          ih = img.naturalHeight || 672;
        const s = Math.max(W / iw, H2 / ih),
          sF = Math.max(W / iw, H / ih);
        const overflow = ih * s - H2,
          cropF = (ih * sF - H) / 2;
        const f =
          overflow > 0.5 ? clamp((cropF * s / sF - extra) / overflow, 0, 1) : 0.5;
        img.style.objectPosition = `50% ${(f * 100).toFixed(2)}%`;
      });
    };

    const parallax = () => {
      const r = band.getBoundingClientRect();
      const p =
        r.bottom <= window.innerHeight + 1
          ? 1
          : clamp((window.innerHeight - r.top) / r.height, 0, 1);
      bandMedia.style.transform =
        p >= 1 ? "" : `translate3d(0, ${((1 - p) * 8 * r.height / 100).toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      requestAnimationFrame(() => parallax());
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", fitBand);
    slideImgs.forEach((img) => {
      if (!img.complete) img.addEventListener("load", fitBand);
    });
    fitBand();
    parallax();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", fitBand);
      ioSection.disconnect();
      ioElements.disconnect();
      ioBand.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <style>{`
        .hg {
          --field: #2B3BFF;
          --cream: #FFF4E6;
          --cream-muted: rgba(255, 244, 230, .82);
          --caption: #FFFFFF;
          --scrim: rgba(11, 10, 8, .32);
          --text-display: 7.75rem;
          --text-body: 1.0625rem;
          --text-label: .875rem;
          --text-caption: 1.75rem;
          --leading-display: .86;
          --tracking-display: -0.01em;
          --leading-body: 1.5;
          --leading-label: 1.4;
          --tracking-label: .06em;
          --leading-caption: 1;
          --tracking-caption: .01em;
          --section-padding-y: 7.5rem;
          --grid-margin: 2.5rem;
          --content-max: 85rem;
          --content-gap: 4rem;
          --row-overlap: -1.75rem;
          --lead-gap: 2rem;
          --brand-pull: -1.5rem;
          --row2-indent: 5rem;
          --row3-indent: 10rem;
          --row2-min: 11.25rem;
          --aside-right: 7.5rem;
          --aside-w: 20.3125rem;
          --lede-max: 20.3125rem;
          --aside-pad-top: 2.5rem;
          --band-h: 25rem;
          --caption-w: 37.5rem;
          --frame: .25rem;
          --radius-photo: .125rem;
          --radius-band: .25rem;
          --track: .35;
          --seg-w: 2.5rem;
          --seg-gap: .5rem;
          --seg-bottom: 1.5rem;
          --seg-hit: .6875rem;
          --hover-ease: cubic-bezier(.2, .7, .2, 1);
          --underline-time: .45s;
          --seg-grow: 2;
          --track-hover: .7;
          --arrow-gap: .4375rem;
          --dinner-w: 11rem; --dinner-h: 8rem; --dinner-tilt: -6deg;
          --dinner-box-w: 11.776rem; --dinner-box-h: 9.106rem;
          --hotel-w: 10.5rem; --hotel-h: 7.75rem; --hotel-tilt: 7deg;
          --hotel-box-w: 11.3662rem; --hotel-box-h: 8.9719rem;
          background: var(--field);
          color: var(--cream);
          font-family: "Sofia Sans", system-ui, sans-serif;
          font-weight: 400;
          overflow: clip;
          -webkit-font-smoothing: antialiased;
          min-height: 100vh;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          border-radius: var(--radius-card-lg, 2rem);
        }
        @media (max-width: 1439px) {
          .hg {
            --text-display: 6rem; --text-body: 1rem; --text-caption: 1.5rem;
            --section-padding-y: 6rem; --grid-margin: 1.25rem;
            --row2-indent: 4rem; --row2-min: 10.75rem; --aside-right: 2.5rem;
            --band-h: 21.25rem; --caption-w: 32.5rem;
            --dinner-w: 8.5rem; --dinner-h: 6.25rem; --dinner-box-w: 9.1067rem; --dinner-box-h: 7.1043rem;
            --hotel-w: 8.5rem; --hotel-h: 6.25rem; --hotel-box-w: 9.1983rem; --hotel-box-h: 7.2393rem;
          }
        }
        @media (max-width: 1023px) {
          .hg {
            --text-display: 5.25rem;
            --section-padding-y: 5rem; --content-gap: 2.5rem; --row-overlap: -1.375rem;
            --row2-indent: 2.5rem; --row3-indent: 6rem; --row2-min: 0; --aside-pad-top: 1.5rem; --lede-max: 45.5rem;
            --band-h: 18.75rem; --caption-w: 30rem; --seg-w: 2rem; --seg-bottom: 1.25rem;
            --dinner-w: 8.25rem; --dinner-h: 6rem; --dinner-box-w: 8.832rem; --dinner-box-h: 6.8295rem;
            --hotel-w: 8.25rem; --hotel-h: 6rem; --hotel-box-w: 8.9197rem; --hotel-box-h: 6.9607rem;
          }
        }
        @media (max-width: 767px) {
          .hg {
            --text-display: 4rem; --text-caption: 1.375rem;
            --section-padding-y: 4rem; --row-overlap: -.875rem; --lead-gap: 1.25rem; --brand-pull: -.5rem;
            --row2-indent: 1.5rem; --row3-indent: 3rem;
            --band-h: 13.75rem; --caption-w: 18.75rem; --seg-w: 1.5rem; --seg-gap: .375rem; --seg-bottom: 1rem;
            --dinner-w: 6rem; --dinner-h: 4.375rem; --dinner-box-w: 6.4244rem; --dinner-box-h: 4.9782rem;
            --hotel-w: 6rem; --hotel-h: 4.375rem; --hotel-box-w: 6.4885rem; --hotel-box-h: 5.0736rem;
          }
        }
        .hg *, .hg *::before, .hg *::after { box-sizing: border-box; }
        .hg h2, .hg p { margin: 0; }
        .hg__stage { padding: var(--section-padding-y) var(--grid-margin); width: 100%; }
        .hg__wrap { max-width: var(--content-max); margin: 0 auto; display: flex; flex-direction: column; gap: var(--content-gap); width: 100%; }
        @media (min-width: 1024px) {
          .hg { --section-padding-y: 2.5rem; --content-gap: clamp(2rem, 5.5svh, 4rem); }
          .hg__stage { flex: 1 0 auto; display: flex; flex-direction: column; }
          .hg__wrap { flex: 1 0 auto; width: 100%; justify-content: center; }
          .hg__band { flex: 1 1 0; height: auto; min-height: 15rem; max-height: var(--band-h); }
        }
        .hg__top { position: relative; }
        .hg__headline { display: flex; flex-direction: column; font-family: "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif; font-weight: 900;
          font-size: var(--text-display); line-height: var(--leading-display); letter-spacing: var(--tracking-display); }
        .hg__row { display: flex; align-items: center; width: 100%; }
        .hg__row + .hg__row { margin-top: var(--row-overlap); }
        .hg__row--1 { justify-content: space-between; }
        .hg__row--2 { padding-left: var(--row2-indent); min-height: var(--row2-min); }
        .hg__row--3 { padding-left: var(--row3-indent); }
        .hg__lead { display: flex; align-items: center; flex: none; }
        .hg__lead--1 { gap: var(--lead-gap); }
        .hg__word { display: block; flex: none; white-space: nowrap; }
        .hg__word--brand { margin-right: var(--brand-pull); }
        .hg__br { display: none; }
        .hg__slot { position: relative; display: block; flex: none; }
        .hg__slot--dinner { width: var(--dinner-box-w); height: var(--dinner-box-h); }
        .hg__slot--hotel { width: var(--hotel-box-w); height: var(--hotel-box-h); }
        .hg__photo { position: absolute; inset: 0; margin: auto; display: block; border-radius: var(--radius-photo); overflow: hidden; }
        .hg__slot--dinner .hg__photo { width: var(--dinner-w); height: var(--dinner-h); transform: rotate(var(--dinner-tilt)); }
        .hg__slot--hotel .hg__photo { width: var(--hotel-w); height: var(--hotel-h); transform: rotate(var(--hotel-tilt)); }
        .hg__layer { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
        .hg__layer + .hg__layer { visibility: hidden; }
        .hg__photo::after { content: ""; position: absolute; inset: 0; z-index: 3; border: var(--frame) solid var(--cream); border-radius: inherit; pointer-events: none; }
        .hg__slot:focus-visible { outline: 2px solid var(--cream); outline-offset: 4px; border-radius: 2px; }
        .hg__aside { position: absolute; right: var(--aside-right); top: calc(var(--dinner-box-h) + var(--row-overlap));
          width: var(--aside-w); padding-top: var(--aside-pad-top); display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; }
        .hg__lede { font-size: var(--text-body); line-height: var(--leading-body); color: var(--cream-muted); max-width: var(--lede-max); }
        .hg__link { position: relative; display: inline-flex; align-items: center; gap: var(--arrow-gap);
          font-weight: 700; font-size: var(--text-label); line-height: var(--leading-label); letter-spacing: var(--tracking-label);
          color: var(--cream); text-decoration: none; white-space: nowrap; border-radius: 2px; }
        .hg__link::before { content: ""; position: absolute; inset: calc((2.75rem - 1lh) / -2) -.5rem; }
        .hg__link:focus-visible { outline: 2px solid var(--cream); outline-offset: 4px; }
        .hg__arrow { position: relative; flex: none; width: .5rem; height: .75rem; margin-top: .0625rem; }
        .hg__arrow svg { position: absolute; inset: 0; display: block; width: 100%; height: 100%; overflow: visible; }
        .hg__text { position: relative; display: inline-block; }
        .hg__flow { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
        .hg__text::after { content: ""; position: absolute; left: 0; right: var(--tracking-label); bottom: .0625rem; height: 1px; background: var(--cream);
          transform: scaleX(0); transform-origin: right center; transition: transform var(--underline-time) var(--hover-ease); }
        .hg__link.is-flow .hg__text::after { display: none; }
        @media (hover: hover) and (pointer: fine) {
          .hg__link:not(.is-flow):hover .hg__text::after { transform: scaleX(1); transform-origin: left center; }
          .hg__link:not(.is-flow):hover .hg__arrow { opacity: 0; }
        }
        .hg__link:not(.is-flow):focus-visible .hg__text::after { transform: scaleX(1); transform-origin: left center; }
        .hg__link:not(.is-flow):focus-visible .hg__arrow { opacity: 0; }
        .hg__band { position: relative; height: var(--band-h); border-radius: var(--radius-band); overflow: hidden;
          display: flex; align-items: center; justify-content: center; }
        .hg__band-media { position: absolute; z-index: 0; left: 0; right: 0; top: -8%; height: 108%; }
        .hg__slide { position: absolute; inset: 0; overflow: hidden; }
        .hg__slide + .hg__slide { visibility: hidden; }
        .hg__slide img { display: block; width: 100%; height: 100%; object-fit: cover; }
        .hg__band::after { content: ""; position: absolute; inset: 0; background: var(--scrim); pointer-events: none; }
        .hg__captions { position: relative; z-index: 1; display: grid; width: var(--caption-w); max-width: calc(100% - 2rem);
          font-family: "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif; font-weight: 900; text-align: center;
          font-size: var(--text-caption); line-height: var(--leading-caption); letter-spacing: var(--tracking-caption); color: var(--caption); }
        .hg__caption { grid-area: 1 / 1; align-self: center; text-wrap: pretty; }
        .hg__caption + .hg__caption { visibility: hidden; }
        .hg__caption .w, .hg__caption .wi { display: inline-block; }
        .hg__captions.is-masked .w { clip-path: inset(-.1em -.3em -.2em -.3em); }
        .hg__progress { position: absolute; z-index: 2; left: 0; right: 0; bottom: calc(var(--seg-bottom) - var(--seg-hit));
          display: flex; justify-content: center; gap: var(--seg-gap); }
        .hg__seg { position: relative; display: block; width: var(--seg-w); margin: 0; padding: var(--seg-hit) 0; border: 0; background: none; cursor: pointer; }
        .hg__seg-line { position: relative; display: block; height: .125rem; transition: transform .3s var(--hover-ease); }
        .hg__seg-line::before, .hg__seg-fill { content: ""; position: absolute; inset: 0; border-radius: 1px; background: var(--cream); }
        .hg__seg-line::before { opacity: var(--track); transition: opacity .25s var(--hover-ease); }
        .hg__seg-fill { transform-origin: left center; transform: scaleX(0); }
        @media (hover: hover) and (pointer: fine) {
          .hg__progress:hover .hg__seg-line::before { opacity: var(--track-hover); }
          .hg__seg:hover .hg__seg-line { transform: scaleY(var(--seg-grow)); }
        }
        .hg__progress:focus-within .hg__seg-line::before { opacity: var(--track-hover); }
        .hg__seg:focus-visible .hg__seg-line { transform: scaleY(var(--seg-grow)); }
        @media (prefers-reduced-motion: reduce) {
          .hg__text::after, .hg__seg-line, .hg__seg-line::before { transition: none; }
          .hg__seg:hover .hg__seg-line, .hg__seg:focus-visible .hg__seg-line { transform: none; }
        }
        .hg__seg:first-child .hg__seg-fill { transform: scaleX(1); }
        .hg__seg:focus-visible { outline: 2px solid var(--cream); outline-offset: 2px; border-radius: 2px; }
        .hg__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
        @media (max-width: 1023px) {
          .hg__row--1 { flex-wrap: wrap; }
          .hg__word--wom { flex: 0 0 100%; text-align: right; margin-top: var(--row-overlap); }
          .hg__top { display: flex; flex-direction: column; gap: var(--content-gap); }
          .hg__aside { position: static; width: auto; }
        }
        @media (max-width: 767px) {
          .hg__br { display: inline; }
        }
      `}</style>

      <section ref={rootRef} className="hg" aria-labelledby="hg-heading">
        <div className="hg__stage">
          <div className="hg__wrap">
            <div className="hg__top">
              <h2
                className="hg__headline"
                id="hg-heading"
                aria-label="A world-class cricket ground"
              >
                <span className="hg__row hg__row--1">
                  <span className="hg__lead hg__lead--1">
                    <span className="hg__word">A</span>
                    <span
                      className="hg__slot hg__slot--dinner"
                      tabIndex={0}
                      role="img"
                      aria-label="Match underway at Bawaji Cricket Ground"
                    >
                      <span className="hg__photo" data-tilt="-6">
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/bawaji-01.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Match underway at Bawaji Cricket Ground"
                        />
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/cricket-03.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Batsman playing a drive shot on cricket turf"
                        />
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/cricket-05.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Intense cricket match bowling action"
                        />
                      </span>
                    </span>
                  </span>
                  <span className="hg__word hg__word--wom">
                    WORLD-
                    <br className="hg__br" />
                    CLASS
                  </span>
                </span>
                <span className="hg__row hg__row--2">
                  <span className="hg__lead">
                    <span className="hg__word hg__word--brand">CRICKET</span>
                    <span
                      className="hg__slot hg__slot--hotel"
                      tabIndex={0}
                      role="img"
                      aria-label="Night cricket match under floodlights at Bawaji"
                    >
                      <span className="hg__photo" data-tilt="7">
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/bawaji-02.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Night cricket match under floodlights at Bawaji"
                        />
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/cricket-02.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Floodlit cricket stadium during evening tournament"
                        />
                        <img
                          className="hg__layer"
                          src="/bawaji/gallery/cricket-04.webp"
                          width={720}
                          height={538}
                          alt=""
                          data-alt="Match cricket ball on tournament pitch"
                        />
                      </span>
                    </span>
                  </span>
                </span>
                <span className="hg__row hg__row--3">
                  <span className="hg__word">GROUND</span>
                </span>
              </h2>

              <div className="hg__aside">
                <p className="hg__lede">
                  Cricket is not just a sport, it&apos;s joy of life. Bawaji Cricket Ground offers 7 dedicated floodlit grounds near Tapovan Farms in Surat for unforgettable day and night matches.
                </p>
                <a
                  className="hg__link"
                  href="/services"
                  aria-label="Our services"
                >
                  <span className="hg__arrow" aria-hidden="true">
                    <svg
                      viewBox="0 0 8 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      aria-hidden="true"
                    >
                      <path className="hg__stem" d="M1.5 1V9.5H6.5" />
                      <path
                        className="hg__head"
                        d="M5 7.6L6.9 9.5L5 11.4"
                        strokeLinecap="butt"
                      />
                    </svg>
                  </span>
                  <span className="hg__text">OUR SERVICES</span>
                </a>
              </div>
            </div>

            <div
              className="hg__band"
              role="region"
              aria-roledescription="carousel"
              aria-label="Bawaji Cricket Grounds"
            >
              <div className="hg__band-media">
                <div
                  className="hg__slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label="1 of 3"
                >
                  <img
                    src="/bawaji/gallery/banner-01.webp"
                    width={1584}
                    height={672}
                    alt="Panoramic view of Bawaji Cricket Grounds with multiple pitches at Bhatpore"
                  />
                </div>
                <div
                  className="hg__slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label="2 of 3"
                >
                  <img
                    src="/bawaji/gallery/banner-02.webp"
                    width={1584}
                    height={672}
                    alt="Night cricket tournament under high-intensity floodlights"
                  />
                </div>
                <div
                  className="hg__slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label="3 of 3"
                >
                  <img
                    src="/bawaji/gallery/banner-03.webp"
                    width={1584}
                    height={672}
                    alt="Championship cricket match and outfield at Bawaji Cricket Ground"
                  />
                </div>
              </div>
              <div className="hg__captions" aria-hidden="true">
                <p className="hg__caption">
                  7 DEDICATED CRICKET GROUNDS AT ONE LOCATION IN BHATPORE, SURAT.
                </p>
                <p className="hg__caption">
                  HIGH-INTENSITY FLOODLIGHTS FOR ELECTRIFYING NIGHT CRICKET MATCHES.
                </p>
                <p className="hg__caption">
                  HOSTING CORPORATE LEAGUES, CLUB CUPS AND TOURNAMENTS WITH CRICHEROES SCORING.
                </p>
              </div>
              <ol className="hg__sr">
                <li>
                  Slide 1 of 3: 7 dedicated cricket grounds at one location in Bhatpore, Surat.
                </li>
                <li>
                  Slide 2 of 3: High-intensity floodlights for electrifying night cricket matches.
                </li>
                <li>
                  Slide 3 of 3: Hosting corporate leagues, club cups and tournaments with CricHeroes scoring.
                </li>
              </ol>
              <div
                className="hg__progress"
                role="group"
                aria-label="Choose a slide"
              >
                <button
                  className="hg__seg"
                  type="button"
                  aria-label="Show slide 1 of 3"
                  aria-current="true"
                >
                  <span className="hg__seg-line">
                    <span className="hg__seg-fill" />
                  </span>
                </button>
                <button
                  className="hg__seg"
                  type="button"
                  aria-label="Show slide 2 of 3"
                  aria-current="false"
                >
                  <span className="hg__seg-line">
                    <span className="hg__seg-fill" />
                  </span>
                </button>
                <button
                  className="hg__seg"
                  type="button"
                  aria-label="Show slide 3 of 3"
                  aria-current="false"
                >
                  <span className="hg__seg-line">
                    <span className="hg__seg-fill" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
