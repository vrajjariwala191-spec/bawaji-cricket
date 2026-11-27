// Home — Bawaji Cricket Grounds content mapped to Leeward Design System.

const POSTER = "/bawaji/gallery/banner-02.webp";
const PHOTO_ASPECT = 1920 / 1200;
const HERO_FILM = {
  src: "/assets/home-hero/hero-loop.mp4",
  horizon: 0.42,
} as const;

export const homeHero = {
  title: ["Premier Turf.", "Floodlit Nights."],
  lead: "Surat's premier cricket complex — 7 dedicated tournament grounds near Tapovan Farms, Bhatpore.",
  photo: {
    xl: { src: POSTER, aspect: PHOTO_ASPECT, crop: [0, 0, 100, 100], film: HERO_FILM },
    lg: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-22.27, -1.89, 120, 100], film: HERO_FILM },
    md: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-49.41, 0, 187.5, 100], film: HERO_FILM },
    base: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-190.67, 0, 311.79, 100], film: HERO_FILM },
  },
  facts: {
    parks: { label: "Dedicated grounds", value: "7" },
    homes: { label: "Matches a year", value: "1,200+" },
    first: { label: "Floodlights", value: "500 Lux" },
  },
  live: { label: "Grounds ready now" },
} as const;

export const homeWhatWeDo = {
  label: "What we offer",
  /**
   * One sentence over three lines; each line holds an inline photo.
   * `before` is split where 768 breaks it (the tail sits on the photo's row);
   * 390 breaks after the whole `before`.
   */
  lines: [
    {
      before: ["We curate turf", "for"],
      after: "cricketers,",
      photo: { src: "/bawaji/gallery/bawaji-01.webp", shape: "pill" },
    },
    {
      before: ["power night matches", "under"],
      after: "floodlights,",
      photo: { src: "/bawaji/gallery/banner-02.webp", shape: "rect" },
    },
    {
      before: ["and host tournaments", "across"],
      after: "7 grounds.",
      photo: { src: "/bawaji/gallery/cricket-03.webp", shape: "circle" },
    },
  ],
} as const;

export const homeProcess = {
  label: "Match day experience",
  title: "One match, start to finish.",
  stages: [
    {
      name: "Pitch",
      photo: "/bawaji/gallery/bawaji-01.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "Pitch selection from 7 grounds: natural red clay or black soil wickets, rolled and prepped for reliable match bounce.",
    },
    {
      name: "Lights",
      photo: "/bawaji/gallery/banner-02.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "High-mast LED floodlight towers power up with 500+ lux illumination, boundary ropes calibrated to 70m.",
    },
    {
      name: "Play",
      photo: "/bawaji/gallery/cricket-05.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "Toss, live digital scoring, panel umpires, and tournament leather balls for high-octane cricket under the night sky.",
      breaks: { xl: ["Toss, live", "under the"], lg: ["Toss, live", "under the"] },
    },
    {
      name: "Care",
      photo: "/bawaji/gallery/banner-01.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "Post-match presentation, turf hydration, and tandem rolling. Every ground is kept in peak tournament condition.",
      breaks: { lg: ["presentation,"] },
    },
  ],
} as const;

export const homePlanner = {
  label: "Match & slot planner",
  title: ["Your match", "keeps playing."],
  lead: "Select your match format and see what fits. Tournament overs, boundary dimensions, floodlight slots, and instant WhatsApp booking.",
  sizeLabel: "Match format (Overs)",
  rows: { overs: "Match format", boundary: "Boundary dimension", slot: "Estimated slot rate" },
  boundary: "70m (Calibrated)",
  ratePerOver: 250,
  defaultOvers: 20,
  cta: { label: "Book a ground slot on WhatsApp", href: "https://wa.me/917698879775" },
  note: ["Slot rates are estimates.", "Confirmed on WhatsApp with our ground desk."],
  map: "/assets/home-planner/field-map.webp",
} as const;

export const homeNeighbours = {
  label: "The facility",
  title: "Playing at Bawaji Grounds.",
  birds: {
    title: "Best night cricket in Surat.",
    text: "Equipped with high-intensity floodlights for crystal-clear ball tracking under the night sky.",
    photo: "/bawaji/gallery/banner-02.webp",
  },
  village: {
    title: "One location, 7 grounds.",
    text: "Multiple tournament pitches within one complex in Bhatpore. Room for simultaneous league matches.",
    photo: "/bawaji/gallery/bawaji-02.webp",
  },
  distance: {
    title: "Bhatpore, near Tapovan.",
    text: "Conveniently located in Surat with dedicated team dugouts, parking, and spectator pavilions.",
    label: "Surat",
  },
} as const;

export const homePartners = {
  label: "Tournaments & Partners",
  title: "Who plays at Bawaji.",
  logos: [
    { name: "SURAT CRICKET LEAGUE", tag: "SCL T20", style: "font-black tracking-[0.16em]" },
    { name: "RELIANCE CUP", tag: "ANNUAL TROPHY", style: "font-serif font-bold tracking-[0.12em]" },
    { name: "L&T HAZIRA CRICKET", tag: "SPORTS CLUB", style: "font-bold tracking-[0.14em]" },
    { name: "DIAMOND CITY T20", tag: "SURAT", style: "font-mono font-black tracking-[0.18em]" },
    { name: "AM/NS SPORTS CLUB", tag: "HAZIRA", style: "font-black tracking-wider" },
    { name: "ONGC CRICKET CLUB", tag: "CORPORATE CUP", style: "font-bold tracking-[0.15em]" },
    { name: "BHATPORE PREMIER LEAGUE", tag: "BPL 2026", style: "font-extrabold tracking-[0.14em]" },
    { name: "KRIBHCO TROPHY", tag: "INVITATIONAL", style: "font-black tracking-[0.13em]" },
  ],
} as const;
