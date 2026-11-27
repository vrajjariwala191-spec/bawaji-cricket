"use client";

import React, { useEffect, useRef } from "react";

export const PuzzleWallServices = () => {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const rootEl = containerRef.current;
    if (!rootEl) return;

    /* ============================================================
       CONFIG — every tunable value.
    ============================================================ */
    const CONFIG = {
      colors: {
        cream: "#f3f5ef",
        ink: "#13241b",
        tomato: "#e2412b",
        cobalt: "#1e3a2b",
        lime: "#c6f24e",
        pink: "#ff8fc8",
        white: "#ffffff",
      },
      staggerMs: 140,
      flyY: 80,
      flyTilt: 8,
      flyScale: 1.04,
      knobFlex: 3,
      hoverLift: 6,
      hoverTilt: 1.5,
      loopMs: 4000,
      loopLift: 9,
      orbitMs: 7000,
      orbitX: 26,
      orbitY: 16,
      dashMs: 1600,
      content: {
        title: "Everything you need for championship cricket.",
        lead: "Bawaji Cricket Ground brings you Surat's premier floodlit night cricket, 7 tournament turf grounds, and complete match logistics.",
        rating: "⭐ 4.9 · Surat's #1 Cricket Destination",
        cta: { label: "Book on WhatsApp", href: "https://wa.me/917698879775" },
        wallLabel: "Bawaji Cricket Services and Facilities",
        progress: "{n} of 6 services placed · scroll to finish",
        note: "7 dedicated tournament cricket grounds in Bhatpore, Surat",
        hint: "Your match fits here",
        share: { label: "Book on WhatsApp", sub: "Instant slot confirmation", href: "https://wa.me/917698879775" },
        pieces: [
          {
            key: "ines",
            col: 0,
            row: 0,
            edges: [0, 1, 1, 0],
            photo: "/bawaji/gallery/banner-02.webp",
            img: { x: 0, y: -20, size: 466 },
            under: "#1e3a2b",
            chip: "Night Cricket · Floodlit Ground",
            alt: "Bawaji Cricket Ground night match under floodlights",
          },
          {
            key: "corvo",
            col: 1,
            row: 0,
            edges: [0, -1, -1, -1],
            fill: "tomato",
            text: "white",
            quote: "Equipped with high-intensity floodlight towers for optimal ball tracking after sunset. Built for premier night cricket tournaments.",
            name: "Best Night Cricket in Surat",
            role: "500+ Lux LED Floodlights · 70m Boundary",
          },
          {
            key: "tomas",
            col: 2,
            row: 0,
            edges: [0, 0, 1, 1],
            photo: "/bawaji/gallery/bawaji-02.webp",
            img: { x: -30, y: -20, size: 466 },
            under: "#1e3a2b",
            chip: "7 Pitches · Bhatpore Complex",
            alt: "Multiple tournament cricket pitches at Bawaji Grounds",
          },
          {
            key: "reyna",
            col: 0,
            row: 1,
            edges: [-1, -1, 0, 0],
            fill: "cobalt",
            text: "white",
            quote: "Access to multiple well-maintained cricket pitches within one complex. Ideal for simultaneous league matches and corporate outings.",
            name: "One Location, 7 Grounds",
            role: "Red & Black Soil Turf Wickets",
          },
          {
            key: "dara",
            col: 1,
            row: 1,
            edges: [1, 1, 0, 1],
            fill: "lime",
            text: "ink",
            quote: "Complete tournament hosting: digital live scoring, panel umpires, leather balls, and pitch preparation between matches.",
            name: "Tournament Hosting & Support",
            role: "Turnkey Umpiring & Scoring Support",
          },
        ],
        slot: { col: 2, row: 1, edges: [-1, 0, 0, -1] },
        columns: {
          one: { keys: ["ines", "corvo", "tomas", "reyna", "dara", "slot"], knobs: [0.68, 0.32, 0.68, 0.32, 0.68] },
          two: [
            { keys: ["ines", "corvo", "dara"], knobs: [0.66, 0.34] },
            { keys: ["tomas", "reyna", "slot"], knobs: [0.34, 0.66] },
          ],
        },
      },
    };

    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE = window.matchMedia("(hover: hover) and (pointer: fine)");
    const PRESETS = { default: [170, 26], stiff: [210, 20], gentle: [120, 14], wobbly: [180, 12] };

    function spring({ from = 0, to = from, preset = "default", onUpdate, onRest }: any = {}) {
      const [k, c] = PRESETS[preset as keyof typeof PRESETS] || PRESETS.default;
      let x = from, v = 0, target = to, raf = 0, last = 0;
      const step = (now: number) => {
        const dt = Math.min((now - (last || now)) / 1000 || 1 / 60, 1 / 20);
        last = now;
        const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
        for (let i = 0; i < n; i++) {
          v += (-k * (x - target) - c * v) * h;
          x += v * h;
        }
        if (Math.abs(v) < 1e-3 && Math.abs(x - target) < 1e-4) {
          x = target; v = 0; onUpdate?.(x); raf = 0; last = 0; onRest?.(); return;
        }
        onUpdate?.(x);
        raf = requestAnimationFrame(step);
      };
      const api = {
        to(t: number) { target = t; if (REDUCED) return api.jump(t); if (!raf) { last = 0; raf = requestAnimationFrame(step); } return api; },
        jump(t: number) { cancelAnimationFrame(raf); raf = 0; x = target = t; v = 0; onUpdate?.(x); return api; },
        get value() { return x; },
      };
      onUpdate?.(x);
      if (to !== from) api.to(to);
      return api;
    }

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const esc = (s: string) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c));
    const SVGNS = "http://www.w3.org/2000/svg";
    const svgEl = (tag: string, attrs: Record<string, string> = {}) => {
      const e = document.createElementNS(SVGNS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    };

    const $ = (s: string) => rootEl.querySelector(s) as HTMLElement;
    const C = CONFIG.content;

    /* JIGSAW GEOMETRY */
    const KNOB = [
      [-16.1, 0, -13.8, 6.9, -20.7, 18.4],
      [-29.9, 34.5, -16.1, 46, 0, 46],
      [16.1, 46, 29.9, 34.5, 20.7, 18.4],
      [13.8, 6.9, 16.1, 0, 34.5, 0],
    ];
    const KNOB_B_HALF = [[18, 0], [18.27, 2.69], [19.05, 5.11], [20.26, 7.27], [21.8, 9.25], [23.6, 11.05], [25.55, 12.75], [27.6, 14.38], [29.64, 15.99], [31.6, 17.61], [33.39, 19.27], [34.92, 21.04], [36.14, 22.95], [36.92, 25.04], [37.2, 27.35], [36.11, 29.63], [33.07, 31.54], [28.42, 33.11], [22.45, 34.33], [15.5, 35.2], [7.91, 35.73], [0, 35.91]];
    const KNOB_B = KNOB_B_HALF.map(([u, d]) => [-u, d]).concat(KNOB_B_HALF.slice().reverse().slice(1));
    const TPL: Record<string, { depth: number; emit: (P: (u: number, d: number) => string) => string }> = {
      A: { depth: 46, emit: P => ` L${P(-34.5, 0)}` + KNOB.map(c => ` C${P(c[0], c[1])} ${P(c[2], c[3])} ${P(c[4], c[5])}`).join("") },
      B: { depth: 35.91, emit: P => KNOB_B.map(([u, d]) => ` L${P(u, d)}`).join("") },
    };

    function shapePath(w: number, h: number, edges: any[], r = 0, ox = 0, oy = 0) {
      const f = (n: number) => (Math.round(n * 100) / 100).toString();
      const K = 0.5523;
      const sides = [
        { a: [r, 0], b: [w - r, 0], t: [1, 0], n: [0, -1], at: (q: number) => [q * w, 0], dir: 1 },
        { a: [w, r], b: [w, h - r], t: [0, 1], n: [1, 0], at: (q: number) => [w, q * h], dir: 1 },
        { a: [w - r, h], b: [r, h], t: [-1, 0], n: [0, 1], at: (q: number) => [q * w, h], dir: -1 },
        { a: [0, h - r], b: [0, r], t: [0, -1], n: [-1, 0], at: (q: number) => [0, q * h], dir: -1 },
      ];
      let d = `M${f(ox + r)} ${f(oy)}`;
      sides.forEach((S, i) => {
        const feats = (edges[i] || []).filter((e: any) => e.sg).sort((x: any, y: any) => (x.at - y.at) * S.dir);
        for (const e of feats) {
          const [mx, my] = S.at(e.at);
          const P = (u: number, dd: number) => {
            const uu = u * e.wf * e.k, d2 = dd * e.sg * e.df * e.k;
            return `${f(ox + mx + S.t[0] * uu + S.n[0] * d2)} ${f(oy + my + S.t[1] * uu + S.n[1] * d2)}`;
          };
          d += TPL[e.tpl].emit(P);
        }
        d += ` L${f(ox + S.b[0])} ${f(oy + S.b[1])}`;
        if (r > 0.01) {
          const N = sides[(i + 1) % 4];
          d += ` C${f(ox + S.b[0] + S.t[0] * r * K)} ${f(oy + S.b[1] + S.t[1] * r * K)} ${f(ox + N.a[0] - N.t[0] * r * K)} ${f(oy + N.a[1] - N.t[1] * r * K)} ${f(ox + N.a[0])} ${f(oy + N.a[1])}`;
        }
      });
      return d + " Z";
    }

    const featsOf = (spec: any[], flex = 0) =>
      spec.map(side =>
        side.map((e: any) => ({
          ...e,
          df: 1 + (flex * CONFIG.knobFlex) / TPL[e.tpl].depth,
          wf: 1 + flex * 0.06,
        }))
      );

    /* PHYSICS ENGINE */
    const Ch = (x: number, k = 170, c = 26) => ({ x, v: 0, t: x, k, c });
    function stepCh(q: any, dt: number) {
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      for (let i = 0; i < n; i++) {
        q.v += (-q.k * (q.x - q.t) - q.c * q.v) * h;
        q.x += q.v * h;
      }
      if (Math.abs(q.v) < 1e-3 && Math.abs(q.x - q.t) < 1e-3) {
        q.x = q.t; q.v = 0; return false;
      }
      return true;
    }
    const aim = (q: any, t: number, kc?: number[]) => {
      q.t = t;
      if (kc) { q.k = kc[0]; q.c = kc[1]; }
    };
    const active = new Set<any>();
    let raf = 0, last = 0;
    function wake(b: any) {
      if (REDUCED) {
        for (const k in b.c) { b.c[k].x = b.c[k].t; b.c[k].v = 0; }
        b.paint(); return;
      }
      active.add(b);
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    }
    function tick(now: number) {
      const dt = Math.min((now - (last || now)) / 1000 || 1 / 60, 1 / 20);
      last = now;
      for (const b of active) {
        b.pre?.(dt);
        let moving = false;
        for (const k in b.c) if (stepCh(b.c[k], dt)) moving = true;
        b.moving = moving;
        b.paint();
        if (!moving && !b.keep?.()) active.delete(b);
      }
      raf = active.size ? requestAnimationFrame(tick) : 0;
    }

    /* DOM SETUP */
    const h2El = $(".pw-title");
    const leadEl = $(".pw-lead");
    const ratingEl = $(".pw-rating");
    const cta = $(".pw-cta");
    const noteEl = $(".pw-note");
    const hintEl = $(".pw-hint");
    const progressEl = $(".pw-progress");
    const pz = $(".pw-pz");
    const ghostSvg = $(".pw-ghosts");

    h2El.textContent = C.title;
    leadEl.textContent = C.lead;
    ratingEl.textContent = C.rating;
    (cta as HTMLAnchorElement).href = C.cta.href;
    $(".pw-cta-label").textContent = C.cta.label;
    noteEl.textContent = C.note;
    hintEl.textContent = C.hint;
    const setProgress = (n: number) => { progressEl.textContent = C.progress.replace("{n}", String(n)); };

    pz.setAttribute("aria-label", C.wallLabel);

    /* BUILD PIECES */
    const pieces = C.pieces.map((p, i) => {
      const el = document.createElement(p.photo ? "div" : "figure");
      el.className = "pw-pc";
      el.dataset.k = p.key;
      el.setAttribute("role", "listitem");
      el.style.setProperty("--col", String(p.col));
      el.style.setProperty("--row", String(p.row));

      const svg = svgEl("svg", { class: "pw-pc-svg", "aria-hidden": "true" });
      const fill = svgEl("path", { class: "pw-fill" });
      const edge = svgEl("path", { class: "pw-edge" });
      let img: any = null, clip: any = null;

      if (p.photo) {
        fill.setAttribute("fill", p.under);
        const id = "pw-clip-" + p.key;
        const defs = svgEl("defs"); clip = svgEl("path");
        const cp = svgEl("clipPath", { id }); cp.appendChild(clip); defs.appendChild(cp);
        img = svgEl("image", { href: p.photo, preserveAspectRatio: "none", "clip-path": `url(#${id})` });
        svg.append(defs, fill, img, edge);
        el.setAttribute("aria-label", p.alt);
        el.innerHTML = `<span class="pw-chip">${esc(p.chip)}</span>`;
      } else {
        fill.setAttribute("fill", CONFIG.colors[p.fill as keyof typeof CONFIG.colors]);
        svg.append(fill, edge);
        el.style.setProperty("--tc", CONFIG.colors[p.text as keyof typeof CONFIG.colors]);
        el.innerHTML = `<div class="pw-q"><blockquote><p>${esc(p.quote || "")}</p></blockquote><figcaption><span class="pw-nm">${esc(p.name || "")}</span><span class="pw-rl">${esc(p.role || "")}</span></figcaption></div>`;
      }
      el.prepend(svg);
      pz.appendChild(el);
      const ghost = svgEl("path");
      ghostSvg.appendChild(ghost);
      return {
        i, def: p, el, svg, fill, edge, img, clip, ghost,
        state: "waiting", hover: false, sign: i % 2 ? 1 : -1,
        c: { tx: Ch(0), ty: Ch(0), rot: Ch(0), sc: Ch(1), lift: Ch(0), flex: Ch(0), op: Ch(1, 400, 40) },
        lastF: NaN, lastL: NaN, z: 1, paint: null as any, g: {} as any, inView: false, nudging: false, pulseT: 0, tapT: 0, nudgeT: 0,
      };
    });

    const slotGhost = svgEl("path", { class: "pw-slot-edge" });
    ghostSvg.appendChild(slotGhost);

    /* SHARE / BOOKING PIECE */
    const share = document.createElement("a");
    share.className = "pw-share";
    share.href = C.share.href;
    share.setAttribute("role", "listitem");
    share.setAttribute("aria-label", `${C.share.label} — ${C.share.sub}`);
    share.innerHTML = `<svg class="pw-share-svg" aria-hidden="true"><path class="pw-share-ring"/><path class="pw-share-body"/><path class="pw-share-edge"/></svg><span class="pw-share-lbl" aria-hidden="true"><span class="pw-sl">${esc(C.share.label)}</span><span class="pw-ss">${esc(C.share.sub)}</span></span>`;
    pz.appendChild(share);

    const shareSvg = share.querySelector(".pw-share-svg") as SVGElement;
    const shareBody = share.querySelector(".pw-share-body") as SVGElement;
    const shareRing = share.querySelector(".pw-share-ring") as SVGElement;
    const shareEdge = share.querySelector(".pw-share-edge") as SVGElement;
    const shareLbl = share.querySelector(".pw-share-lbl") as HTMLElement;

    const COLS = window.matchMedia("(max-width: 1023px)");
    const ONE = window.matchMedia("(max-width: 767px)");
    let s = 1, cw = 420, chh = 250;
    const G: any = { mode: "grid", slot: null, share: null };

    function shadow(L: number) {
      const y = (2 + 22 * L) * s, b = (4 + 36 * L) * s, a = 0.08 + 0.14 * L;
      return `drop-shadow(0 ${y.toFixed(2)}px ${b.toFixed(2)}px rgba(26, 20, 13, ${a.toFixed(3)}))`;
    }

    function piecePath(b: any) {
      const d = shapePath(b.g.w, b.g.h, featsOf(b.g.spec, b.c.flex.x));
      b.fill.setAttribute("d", d); b.edge.setAttribute("d", d);
      if (b.clip) b.clip.setAttribute("d", d);
    }

    function paintPiece(this: any) {
      const b = this, c = b.c;
      b.el.style.transform = `translate3d(${c.tx.x.toFixed(2)}px, ${c.ty.x.toFixed(2)}px, 0) rotate(${c.rot.x.toFixed(3)}deg) scale(${c.sc.x.toFixed(4)})`;
      b.el.style.opacity = clamp(c.op.x, 0, 1).toFixed(3);
      b.el.style.visibility = c.op.x > 0.002 ? "" : "hidden";
      const L = Math.max(0, c.lift.x);
      if (Math.abs(L - b.lastL) > 0.002 || isNaN(b.lastL)) { b.svg.style.filter = shadow(L); b.lastL = L; }
      if (Math.abs(c.flex.x - b.lastF) > 0.002 || isNaN(b.lastF)) { piecePath(b); b.lastF = c.flex.x; }
      const z = b.state === "flying" || b.hover || b.nudging || L > 0.01 ? 3 : 1;
      if (z !== b.z) { b.el.style.zIndex = z; b.z = z; }
    }
    pieces.forEach(b => { b.paint = paintPiece.bind(b); });

    const byKey = Object.fromEntries(pieces.map(b => [b.def.key, b]));

    function gridGeometry() {
      s = pz.clientWidth / 1260;
      cw = 420 * s; chh = 250 * s;
      const spec = (edges: number[]) => edges.map(sg => (sg ? [{ tpl: "A", at: 0.5, sg, k: s }] : []));
      pieces.forEach(b => { b.g = { x: b.def.col * cw, y: b.def.row * chh, w: cw, h: chh, spec: spec(b.def.edges) }; });
      G.slot = { x: C.slot.col * cw, y: C.slot.row * chh, w: cw, h: chh, spec: spec(C.slot.edges), hintTop: null };
      const a = (4 * Math.PI) / 180;
      G.share = {
        k: s,
        rot: -4,
        rest: {
          x: (1058 + 110 * Math.cos(a) + 48 * Math.sin(a)) * s,
          y: (388 - 110 * Math.sin(a) + 48 * Math.cos(a)) * s,
        },
        lblX: 64 * s,
      };
      pz.style.height = `${chh * 2}px`;
    }

    function columnGeometry() {
      s = 0.78;
      const one = ONE.matches, gap = 20;
      const W = pz.clientWidth, colW = one ? W : (W - gap) / 2;
      const L = CONFIG.content.columns;
      const cols = one ? [L.one] : L.two;
      const photoH = one ? 236 : 260, slotH = one ? 200 : 210;
      let bottom = 0;
      cols.forEach((col: any, ci: number) => {
        let y = 0, prevKnob: any = null;
        col.keys.forEach((key: string, i: number) => {
          const last = i === col.keys.length - 1;
          const knob = last ? null : col.knobs[i];
          const spec = [
            prevKnob == null ? [] : [{ tpl: "B", at: prevKnob, sg: -1, k: 1 }],
            [],
            knob == null ? [] : [{ tpl: "B", at: knob, sg: 1, k: 1 }],
            [],
          ];
          const x = ci * (colW + gap);
          let h: number;
          if (key === "slot") {
            h = slotH;
            G.slot = { x, y, w: colW, h, spec, knob: prevKnob, hintTop: one ? 56 : 60 };
          } else {
            const b = byKey[key];
            if (b.img) h = photoH;
            else {
              b.el.style.width = colW + "px";
              h = Math.round((52 + (b.el.querySelector(".pw-q") as HTMLElement).offsetHeight + 32) * 2) / 2;
            }
            b.g = { x, y, w: colW, h, spec };
          }
          y += h; prevKnob = knob;
        });
        bottom = Math.max(bottom, y);
      });
      const p0 = one ? [154.4, 101.1] : [158.4, 111.1], a = (4 * Math.PI) / 180, hw = 85.8, hh = 37.45;
      G.share = {
        k: 0.78,
        rot: 4,
        rest: {
          x: G.slot.x + p0[0] + hw * Math.cos(a) - hh * Math.sin(a),
          y: G.slot.y + p0[1] + hw * Math.sin(a) + hh * Math.cos(a),
        },
        lblX: 24,
      };
      pz.style.height = bottom + (one ? 38 : 0) + "px";
    }

    function layout() {
      G.mode = COLS.matches ? "column" : "grid";
      G.mode === "grid" ? gridGeometry() : columnGeometry();
      const W = pz.clientWidth, H = pz.clientHeight;
      ghostSvg.setAttribute("width", String(W)); ghostSvg.setAttribute("height", String(H));
      ghostSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const k = Math.max(1, s);
      const pads = (spec: any[]) => spec.map(side => Math.max(4, ...side.filter((e: any) => e.sg > 0).map((e: any) => (TPL[e.tpl].depth + 6) * e.k)));
      pieces.forEach(b => {
        const g = b.g;
        Object.assign(b.el.style, { left: g.x + "px", top: g.y + "px", width: g.w + "px", height: g.h + "px" });
        const [pt, pr, pb, pl] = pads(g.spec);
        const Wp = g.w + pl + pr, Hp = g.h + pt + pb;
        Object.assign(b.svg.style, { left: -pl + "px", top: -pt + "px" });
        b.svg.setAttribute("width", String(Wp)); b.svg.setAttribute("height", String(Hp));
        b.svg.setAttribute("viewBox", `${-pl} ${-pt} ${Wp} ${Hp}`);
        if (b.img && b.def.img) {
          if (G.mode === "grid") {
            const im = b.def.img;
            b.img.setAttribute("x", String(im.x * s)); b.img.setAttribute("y", String(im.y * s));
            b.img.setAttribute("width", String(im.size * s)); b.img.setAttribute("height", String(im.size * s));
          } else {
            b.img.setAttribute("x", "0"); b.img.setAttribute("y", String(-g.w * (ONE.matches ? 0.12 : 0.08)));
            b.img.setAttribute("width", String(g.w)); b.img.setAttribute("height", String(g.w));
          }
        }
        b.ghost.setAttribute("d", shapePath(g.w, g.h, featsOf(g.spec), 0, g.x, g.y));
        b.ghost.setAttribute("stroke-dasharray", `${8 * k} ${8 * k}`);
        b.lastF = NaN; b.lastL = NaN;
        if (b.state === "waiting") { b.c.ty.x = b.c.ty.t = CONFIG.flyY * s; }
        b.paint();
      });
      const sl = G.slot;
      slotGhost.setAttribute("d", shapePath(sl.w, sl.h, featsOf(sl.spec), 0, sl.x, sl.y));
      slotGhost.setAttribute("stroke-dasharray", `${8 * k} ${8 * k}`);
      Object.assign(
        hintEl.style,
        sl.hintTop == null
          ? { left: sl.x + "px", top: sl.y + "px", width: sl.w + "px", height: sl.h + "px" }
          : { left: sl.x + "px", top: sl.y + sl.hintTop + "px", width: sl.w + "px", height: "auto" }
      );
      runDashes();
      layoutShare();
    }

    /* ASSEMBLY MECHANICS */
    let placed = 0;
    const queue: any[] = [];
    let qTimer = 0, lastLaunch = -1e9;
    function request(b: any) {
      if (b.state !== "waiting") return;
      b.state = "queued"; queue.push(b); queue.sort((x, y) => x.i - y.i); pump();
    }
    function pump() {
      if (qTimer || !queue.length) return;
      const wait = Math.max(0, lastLaunch + CONFIG.staggerMs - performance.now());
      qTimer = window.setTimeout(() => {
        qTimer = 0; const b = queue.shift();
        if (b) { launch(b); lastLaunch = performance.now(); }
        pump();
      }, wait);
    }
    function hideForFlight(b: any) {
      const c = b.c;
      c.op.x = c.op.t = 0;
      c.ty.x = c.ty.t = CONFIG.flyY * s;
      c.rot.x = c.rot.t = b.sign * CONFIG.flyTilt * (0.75 + 0.25 * ((b.i * 7) % 4) / 3);
      c.sc.x = c.sc.t = CONFIG.flyScale;
      c.lift.x = c.lift.t = 1;
      b.paint();
    }
    function launch(b: any) {
      const c = b.c;
      b.state = "flying";
      aim(c.op, 1, [400, 40]);
      aim(c.ty, 0, [180, 20]);
      aim(c.rot, 0, [180, 12]);
      aim(c.sc, 1, [210, 22]);
      aim(c.lift, 0, [120, 20]);
      wake(b);
      setTimeout(() => land(b), 300);
    }
    function land(b: any) {
      b.state = "placed";
      b.ghost.style.opacity = 0;
      pulse(b);
      placed++;
      setProgress(placed);
      if (!loopT) runLoop();
    }
    function pulse(b: any, amt = 1) {
      aim(b.c.flex, amt, [180, 12]); wake(b);
      clearTimeout(b.pulseT);
      b.pulseT = window.setTimeout(() => { aim(b.c.flex, 0, [180, 12]); wake(b); }, 140);
    }

    function lift(b: any, on: boolean) {
      if (b.state !== "placed") return;
      const c = b.c;
      if (on) {
        aim(c.ty, -CONFIG.hoverLift * s, [120, 14]);
        aim(c.rot, b.sign * CONFIG.hoverTilt, [120, 14]);
        aim(c.lift, 0.5, [120, 18]);
        pulse(b);
      } else {
        aim(c.ty, 0, [180, 16]); aim(c.rot, 0, [180, 16]); aim(c.lift, 0, [160, 22]);
      }
      wake(b);
    }

    pieces.forEach(b => {
      b.el.addEventListener("pointerenter", ((e: PointerEvent) => {
        if (e.pointerType !== "mouse" || !FINE.matches || REDUCED) return;
        b.hover = true; endNudge(b); lift(b, true);
      }) as EventListener);
      b.el.addEventListener("pointerleave", () => {
        if (!b.hover) return;
        b.hover = false; lift(b, false);
      });
      b.el.addEventListener("click", () => {
        if (lastPointer === "mouse" || REDUCED) return;
        touched = true; stopLoop();
        clearTimeout(b.tapT); endNudge(b);
        lift(b, true);
        b.tapT = window.setTimeout(() => lift(b, false), 1200);
      });
    });

    /* THE PINK SHARE PIECE */
    const SH: any = {
      c: { cx: Ch(0), cy: Ch(0), rot: Ch(-4), m: Ch(0) },
      mode: "rest", phase: 0, px: 0, py: 0, lblW: 0, lblH: 0,
    };
    let rest = { x: 0, y: 0 }, slotC = { x: 0, y: 0 };

    function layoutShare() {
      rest = G.share.rest;
      slotC = { x: G.slot.x + G.slot.w / 2, y: G.slot.y + G.slot.h / 2 };
      Object.assign(shareSvg.style, { left: "-4px", top: "-4px" });
      SH.lblW = shareLbl.offsetWidth; SH.lblH = shareLbl.offsetHeight;
      SH.lastM = NaN;
      if (SH.mode === "rest" || SH.mode === "orbit") {
        const c = SH.c;
        c.cx.x = c.cx.t = rest.x; c.cy.x = c.cy.t = rest.y; c.cx.v = c.cy.v = 0;
        c.rot.x = c.rot.t = G.share.rot;
        if (SH.mode === "orbit" && G.mode !== "grid") SH.mode = "rest";
      }
      if (SH.mode === "snap") {
        const c = SH.c; c.cx.x = c.cx.t = slotC.x; c.cy.x = c.cy.t = slotC.y;
      }
      setShareMode(SH.mode, true);
      SH.paint();
    }

    SH.paint = function () {
      const c = SH.c, m = c.m.x, mm = clamp(m, 0, 1), k = G.share.k, sl = G.slot;
      const w = lerp(220 * k, sl.w, m), h = lerp(96 * k, sl.h, m);
      if (Math.abs(m - SH.lastM) > 0.0005 || isNaN(SH.lastM)) {
        let top: any[], left: any[];
        if (G.mode === "grid") {
          top = [{ tpl: "A", at: 0.5, sg: -1, k, df: lerp(12, 46, mm) / 46, wf: lerp(52 / 69, 1, mm) }];
          left = [{ tpl: "A", at: 0.5, sg: -1, k, df: mm, wf: 1 }];
        } else {
          top = [
            { tpl: "A", at: 0.5, sg: -1, k, df: ((1 - mm) * 12) / 46, wf: 52 / 69 },
            { tpl: "B", at: sl.knob, sg: -1, k: 1, df: mm, wf: 1 },
          ];
          left = [];
        }
        const d = shapePath(w, h, [top, [], [], left], lerp(16, 0, mm) * k);
        shareBody.setAttribute("d", d); shareRing.setAttribute("d", d); shareEdge.setAttribute("d", d);
        shareSvg.setAttribute("width", (w + 8).toFixed(2)); shareSvg.setAttribute("height", (h + 8).toFixed(2));
        shareSvg.setAttribute("viewBox", `-4 -4 ${(w + 8).toFixed(2)} ${(h + 8).toFixed(2)}`);
        shareEdge.style.strokeOpacity = String(mm);
        slotGhost.style.opacity = String(1 - mm);
        const L = 1 - mm;
        shareSvg.style.filter = `drop-shadow(0 ${((2 + 14 * L) * k).toFixed(2)}px ${((4 + 24 * L) * k).toFixed(2)}px rgba(26, 20, 13, ${(0.08 + 0.12 * L).toFixed(3)}))`;
        shareLbl.style.transform = `translate(${lerp(24 * k, G.share.lblX, mm).toFixed(2)}px, ${lerp(29 * k, (h - SH.lblH) / 2, mm).toFixed(2)}px)`;
        SH.lastM = m;
      }
      share.style.transformOrigin = `${(w / 2).toFixed(2)}px ${(h / 2).toFixed(2)}px`;
      share.style.transform = `translate3d(${(c.cx.x - w / 2).toFixed(2)}px, ${(c.cy.x - h / 2).toFixed(2)}px, 0) rotate(${c.rot.x.toFixed(3)}deg)`;
    };

    SH.pre = function (dt: number) {
      const c = SH.c;
      if (SH.mode === "orbit") {
        SH.phase += (dt * 2 * Math.PI) / (CONFIG.orbitMs / 1000);
        c.cx.t = rest.x + Math.cos(SH.phase) * CONFIG.orbitX * s;
        c.cy.t = rest.y + Math.sin(SH.phase) * CONFIG.orbitY * s;
        c.rot.t = G.share.rot + 2 * Math.sin(SH.phase);
      } else if (SH.mode === "follow") {
        c.rot.t = G.share.rot + clamp(c.cx.v / (100 * s), -6, 6);
      }
    };
    SH.keep = () => SH.mode === "orbit";

    function setShareMode(mode: string, force?: boolean) {
      if (mode === SH.mode && !force && mode !== "follow") return;
      const prev = SH.mode;
      SH.mode = mode;
      const c = SH.c;
      if (mode === "snap") {
        aim(c.cx, slotC.x, [210, 22]); aim(c.cy, slotC.y, [210, 22]); aim(c.rot, 0, [210, 22]); aim(c.m, 1, [210, 22]);
      } else if (mode === "follow") {
        aim(c.cx, SH.px, [280, 60]); aim(c.cy, SH.py, [280, 60]); aim(c.m, 0, [210, 26]);
        c.cx.k = c.cy.k = 280; c.cx.c = c.cy.c = 60;
      } else if (mode === "orbit") {
        if (prev !== "orbit") SH.phase = Math.atan2((c.cy.x - rest.y) / CONFIG.orbitY, (c.cx.x - rest.x) / CONFIG.orbitX) || 0;
        for (const k of ["cx", "cy", "rot"]) { c[k].k = 120; c[k].c = 26; }
        aim(c.m, 0, [210, 26]);
      } else {
        aim(c.cx, rest.x, [120, 20]); aim(c.cy, rest.y, [120, 20]); aim(c.rot, G.share.rot, [120, 20]); aim(c.m, 0, [210, 26]);
      }
      wake(SH);
    }

    let hoverWall = false, lastPointer = "mouse";
    rootEl.addEventListener("pointerdown", ((e: PointerEvent) => { lastPointer = e.pointerType; }) as EventListener);
    rootEl.addEventListener("pointermove", ((e: PointerEvent) => {
      lastPointer = e.pointerType;
      if (e.pointerType !== "mouse" || !FINE.matches) return;
      const r = pz.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const was = hoverWall;
      hoverWall = x > -40 && y > -40 && x < r.width + 40 && y < r.height + 40;
      if (was !== hoverWall) hoverWall ? stopLoop() : runLoop();
      if (focusShare || tapSnap) return;
      const { x: sx, y: sy, w: sw, h: sh } = G.slot, k = G.share.k;
      const inSlot = x > sx + 8 * k && x < sx + sw - 8 * k && y > sy + 8 * k && y < sy + sh - 8 * k;
      const near = x > sx - 0.45 * sw && x < sx + sw * 1.2 && y > sy - 0.45 * sh && y < sy + sh * 1.3;
      if (inSlot) setShareMode("snap");
      else if (near) {
        SH.px = x; SH.py = y + (96 * k) / 2 - 22 * k;
        setShareMode("follow");
      } else setShareMode(canLoop() ? "orbit" : "rest");
    }) as EventListener);

    rootEl.addEventListener("pointerleave", ((e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hoverWall = false;
      if (!focusShare && !tapSnap) setShareMode("rest");
      runLoop();
    }) as EventListener);

    let focusShare = false, tapSnap = false;
    share.addEventListener("focus", () => { if (share.matches(":focus-visible")) { focusShare = true; setShareMode("snap"); } });
    share.addEventListener("blur", () => { if (focusShare) { focusShare = false; setShareMode(canLoop() ? "orbit" : "rest"); } });
    share.addEventListener("click", e => {
      touched = true; stopLoop();
      if (lastPointer !== "mouse" && !tapSnap) {
        e.preventDefault(); tapSnap = true; setShareMode("snap"); return;
      }
    });

    let dashAnim: Animation | null = null;
    function runDashes() {
      dashAnim?.cancel(); dashAnim = null;
      if (REDUCED || !slotGhost.animate) return;
      const k = Math.max(1, s);
      dashAnim = slotGhost.animate([{ strokeDashoffset: "0px" }, { strokeDashoffset: `${-16 * k}px` }], { duration: CONFIG.dashMs, iterations: Infinity });
      if (!visible || document.hidden) dashAnim.pause();
    }

    /* CTA TAB ANIMATION */
    (() => {
      const tabPath = rootEl.querySelector(".pw-cta-tab path");
      if (!tabPath) return;
      const k = 0.44, P2 = (u: number, d: number) => `${(4 + d * k).toFixed(2)} ${(15 + u * k).toFixed(2)}`;
      let d = `M0 ${(15 - 34.5 * k).toFixed(2)} L${P2(-34.5, 0)}`;
      const T = KNOB.map(c => ` C${P2(c[0], c[1])} ${P2(c[2], c[3])} ${P2(c[4], c[5])}`);
      d += T.join("") + ` L0 ${(15 + 34.5 * k).toFixed(2)} Z`;
      tabPath.setAttribute("d", d);
      if (REDUCED) return;
      const tab = rootEl.querySelector(".pw-cta-tab") as HTMLElement;
      const ico = rootEl.querySelector(".pw-cta-ico") as HTMLElement;
      const grow = spring({ from: 0, preset: "wobbly", onUpdate: (v: number) => { tab.style.transform = `scale(${Math.max(0, v).toFixed(4)})`; } });
      const slide = spring({ from: 0, preset: "stiff", onUpdate: (v: number) => { ico.style.transform = `translateX(${(v * 0.75).toFixed(4)}rem)`; } });
      const on = () => { grow.to(1); setTimeout(() => slide.to(1), 40); };
      const off = () => { grow.to(0); slide.to(0); };
      cta.addEventListener("pointerenter", (e: PointerEvent) => { if (e.pointerType === "mouse" && FINE.matches) on(); });
      cta.addEventListener("pointerleave", (e: PointerEvent) => { if (e.pointerType === "mouse") off(); });
      cta.addEventListener("focus", () => { if (cta.matches(":focus-visible")) on(); });
      cta.addEventListener("blur", off);
    })();

    /* COVER LOOP */
    let visible = false, touched = false, loopT = 0, nudgeIx = 0;
    const ready = () => pieces.filter(b => b.state === "placed" && (b.inView || G.mode === "grid") && !b.hover);
    function canLoop() { return !REDUCED && !touched && visible && !document.hidden && !hoverWall && pieces.some(b => b.state === "placed"); }
    function stopLoop() {
      clearTimeout(loopT); loopT = 0;
      if (SH.mode === "orbit") setShareMode("rest");
    }
    function runLoop() {
      clearTimeout(loopT); loopT = 0;
      if (!canLoop()) { if (SH.mode === "orbit") setShareMode("rest"); return; }
      if (SH.mode === "rest" && G.mode === "grid") setShareMode("orbit");
      loopT = window.setTimeout(() => {
        loopT = 0;
        if (!canLoop()) return;
        const order = [4, 1, 3, 0, 2];
        const ok = ready();
        for (let n = 0; n < order.length && ok.length; n++) {
          const b = pieces[order[nudgeIx++ % order.length]];
          if (ok.includes(b)) { nudge(b); break; }
        }
        runLoop();
      }, CONFIG.loopMs);
    }
    function nudge(b: any) {
      const c = b.c;
      b.nudging = true;
      aim(c.ty, -CONFIG.loopLift * s, [120, 14]); aim(c.rot, b.sign * 2, [120, 14]); aim(c.lift, 0.6, [120, 18]);
      pulse(b); wake(b);
      clearTimeout(b.nudgeT);
      b.nudgeT = window.setTimeout(() => {
        pulse(b, 0.8);
        clearTimeout(b.nudgeT);
        b.nudgeT = window.setTimeout(() => {
          aim(c.ty, 0, [180, 14]); aim(c.rot, 0, [180, 14]); aim(c.lift, 0, [160, 22]); wake(b);
          b.nudgeT = window.setTimeout(() => { b.nudging = false; pulse(b, 0.7); }, 220);
        }, 520);
      }, 520);
    }
    function endNudge(b: any) {
      if (!b.nudging) return;
      clearTimeout(b.nudgeT); b.nudging = false;
    }

    /* HEAD REVEAL */
    const headEls = [h2El, leadEl, $(".pw-actions")];
    let headDone = REDUCED;
    function revealHead() {
      if (headDone) return;
      headDone = true;
      headEls.forEach((el, i) =>
        setTimeout(() => {
          spring({ from: 1.5, to: 0, preset: "default", onUpdate: (v: number) => { el.style.transform = v ? `translateY(${v.toFixed(3)}rem)` : ""; } });
        }, i * 60)
      );
    }

    /* OBSERVERS */
    const secObserver = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) {
        revealHead();
        dashAnim?.play();
        runLoop();
        // Trigger all waiting pieces when visible so the section is NEVER empty!
        pieces.forEach(b => { if (b.state === "waiting") request(b); });
      } else {
        stopLoop();
        dashAnim?.pause();
      }
    }, { threshold: 0.1 });
    secObserver.observe(rootEl);

    /* START */
    layout();
    if (REDUCED) {
      pieces.forEach(b => { b.ghost.style.opacity = "0"; });
      placed = pieces.length;
      setProgress(placed);
    } else {
      setProgress(0);
      pieces.forEach(hideForFlight);
      headEls.forEach(el => { el.style.transform = "translateY(1.5rem)"; });

      // Immediate check in case user is already scrolled to services or clicked #services
      const rect = rootEl.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.2 && rect.bottom > 0) {
        revealHead();
        pieces.forEach(b => request(b));
      }

      // Safe fallback timer: assemble after 400ms regardless to prevent empty wall
      setTimeout(() => {
        pieces.forEach(b => {
          if (b.state === "waiting") request(b);
        });
      }, 400);
    }

    const ro = new ResizeObserver(() => layout());
    ro.observe(pz);

    return () => {
      secObserver.disconnect();
      ro.disconnect();
      clearTimeout(loopT);
      clearTimeout(qTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="services"
      aria-labelledby="pw-title"
      className="pw-section relative flex min-h-screen flex-col justify-center overflow-hidden py-16 px-4 md:px-10 lg:px-16"
      style={{
        background: "var(--cream, #f3f5ef)",
        color: "var(--ink, #13241b)",
        fontFamily: "'Parkinsans', system-ui, sans-serif",
      }}
    >
      <div className="pw-wrap mx-auto w-full max-w-[85rem]">
        {/* Head row */}
        <div className="pw-head-row flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="pw-head flex flex-col gap-3 min-w-0">
            <span className="font-mono text-xs uppercase tracking-widest text-[#1e3a2b] font-bold">
              ■ Our Services & Facilities
            </span>
            <h2
              id="pw-title"
              className="pw-title text-3xl md:text-5xl lg:text-6xl font-medium tracking-tight text-[#13241b]"
            >
              Everything you need for championship cricket.
            </h2>
            <p className="pw-lead max-w-2xl text-base md:text-lg text-[#13241b]/70 leading-relaxed">
              Bawaji Cricket Ground brings you Surat&apos;s premier floodlit night cricket, 7 tournament turf grounds, and complete match logistics.
            </p>
          </div>
          <div className="pw-actions flex flex-col items-start md:items-end gap-3 shrink-0">
            <p className="pw-rating font-medium text-sm md:text-base text-[#13241b]">
              ⭐ 4.9 · Surat&apos;s #1 Cricket Destination
            </p>
            <a
              className="pw-cta relative inline-flex items-center gap-3 rounded-full bg-[#13241b] px-6 py-3.5 text-[#f3f5ef] font-medium text-sm md:text-base no-underline transition-all hover:bg-[#1e3a2b]"
              href="https://wa.me/917698879775"
            >
              <span className="pw-cta-label">Book on WhatsApp</span>
              <span className="pw-cta-ico block size-3 shrink-0" aria-hidden="true">
                <svg viewBox="0 0 12 12" fill="none" className="size-full">
                  <path
                    d="M1 6H11M1 6L7 2M11 6L7 10"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <svg className="pw-cta-tab" viewBox="0 0 26 30" aria-hidden="true">
                <path />
              </svg>
            </a>
          </div>
        </div>

        {/* The Puzzle Wall Body */}
        <div className="pw-body mt-10 md:mt-16">
          <div className="pw-strip relative">
            <div className="pw-track">
              <div className="pw-pz relative mx-auto" role="list">
                <svg className="pw-ghosts absolute inset-0 pointer-events-none z-0" aria-hidden="true" />
                <p className="pw-hint absolute z-0 flex items-center justify-center font-medium text-xl opacity-50 select-none pointer-events-none">
                  Your match fits here
                </p>
              </div>
            </div>
          </div>

          {/* Footer row */}
          <div className="pw-foot mt-10 flex flex-col justify-between gap-3 text-xs md:text-sm text-[#13241b]/60 sm:flex-row">
            <p className="pw-progress font-mono font-medium">5 of 6 services placed · scroll to finish</p>
            <p className="pw-note">7 dedicated tournament cricket grounds in Bhatpore, Surat</p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .pw-section {
          --cream: #f3f5ef;
          --ink: #13241b;
          --tomato: #e2412b;
          --cobalt: #1e3a2b;
          --lime: #c6f24e;
          --pink: #ff8fc8;
          --white: #ffffff;
          --pz-w: 78.75rem;
          --pz-h: 31.25rem;
        }
        @media (max-width: 1439px) {
          .pw-section {
            --pz-w: 61.5rem;
            --pz-h: 24.375rem;
          }
        }
        .pw-pz {
          width: var(--pz-w);
          height: var(--pz-h);
        }
        .pw-ghosts path {
          fill: none;
          stroke: var(--ink);
          stroke-opacity: 0.35;
          stroke-width: 2;
          transition: opacity 0.35s ease;
        }
        .pw-pc {
          position: absolute;
          width: calc(var(--pz-w) / 3);
          height: calc(var(--pz-h) / 2);
          left: calc(var(--col) * var(--pz-w) / 3);
          top: calc(var(--row) * var(--pz-h) / 2);
          margin: 0;
          z-index: 1;
          pointer-events: none;
        }
        .pw-pc-svg {
          position: absolute;
          overflow: visible;
          display: block;
          filter: drop-shadow(0 2px 4px rgba(26, 20, 13, 0.08));
        }
        .pw-pc-svg .pw-fill,
        .pw-pc-svg image {
          pointer-events: visiblePainted;
        }
        .pw-pc-svg .pw-edge {
          fill: none;
          stroke: #000;
          stroke-width: 1;
          pointer-events: none;
        }
        .pw-q {
          position: absolute;
          left: 2.5rem;
          top: 2rem;
          width: calc(100% - 5rem);
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          color: var(--tc);
          pointer-events: auto;
        }
        .pw-q blockquote {
          margin: 0;
        }
        .pw-q p {
          margin: 0;
          font-size: 0.95rem;
          line-height: 1.45;
          font-weight: 400;
        }
        .pw-q figcaption {
          display: flex;
          flex-direction: column;
          font-size: 0.82rem;
          line-height: 1.35;
        }
        .pw-q .pw-nm {
          font-weight: 600;
        }
        .pw-q .pw-rl {
          opacity: 0.8;
          font-size: 0.75rem;
        }
        .pw-chip {
          position: absolute;
          left: 2rem;
          bottom: 2rem;
          padding: 0.35rem 0.85rem;
          border-radius: 999px;
          background: var(--cream);
          color: var(--ink);
          font-weight: 600;
          font-size: 0.8rem;
          white-space: nowrap;
          pointer-events: auto;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }
        .pw-share {
          position: absolute;
          left: 0;
          top: 0;
          width: 0;
          height: 0;
          z-index: 6;
          color: var(--ink);
          text-decoration: none;
          outline: none;
          pointer-events: none;
        }
        .pw-share-svg {
          position: absolute;
          overflow: visible;
          display: block;
          pointer-events: none;
        }
        .pw-share-body {
          fill: var(--pink);
          pointer-events: visiblePainted;
          cursor: pointer;
        }
        .pw-share-ring {
          fill: none;
          stroke: var(--ink);
          stroke-width: 0;
        }
        .pw-share-edge {
          fill: none;
          stroke: #000;
          stroke-width: 1;
          stroke-opacity: 0;
          pointer-events: none;
        }
        .pw-share-lbl {
          position: absolute;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          white-space: nowrap;
          pointer-events: auto;
          cursor: pointer;
        }
        .pw-share-lbl .pw-sl {
          font-weight: 700;
          font-size: 1rem;
          line-height: 1.3;
        }
        .pw-share-lbl .pw-ss {
          font-size: 0.75rem;
          opacity: 0.75;
        }
        .pw-cta-tab {
          position: absolute;
          top: 50%;
          left: calc(100% - 0.625rem);
          width: 1.625rem;
          height: 1.875rem;
          margin-top: -0.9375rem;
          display: block;
          overflow: visible;
          pointer-events: none;
          transform-origin: 15.385% 50%;
          transform: scale(0);
        }
        .pw-cta-tab path {
          fill: var(--ink);
        }
        @media (max-width: 1023px) {
          .pw-pz {
            width: 100% !important;
          }
          .pw-pc[data-k] {
            --col: 0 !important;
            --row: 0 !important;
          }
        }
      `}</style>
    </section>
  );
};
