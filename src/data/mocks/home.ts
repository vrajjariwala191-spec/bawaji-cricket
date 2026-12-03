// Home — J & S Cricket Ground content mapped to Leeward Design System.

import { contact } from "./contact";

const POSTER = "/bawaji/gallery/banner-02.webp";
const PHOTO_ASPECT = 1920 / 1200;
const HERO_FILM = {
  src: "/assets/home-hero/hero-loop.mp4",
  horizon: 0.42,
} as const;

export const homeHero = {
  title: ["Open Turf.", "Match Days."],
  lead: "An open cricket ground on Hazira Road, Icchapore, Surat — for matches, practice and local tournaments.",
  photo: {
    xl: { src: POSTER, aspect: PHOTO_ASPECT, crop: [0, 0, 100, 100], film: HERO_FILM },
    lg: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-22.27, -1.89, 120, 100], film: HERO_FILM },
    md: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-49.41, 0, 187.5, 100], film: HERO_FILM },
    base: { src: POSTER, aspect: PHOTO_ASPECT, crop: [-190.67, 0, 311.79, 100], film: HERO_FILM },
  },
  facts: {
    parks: { label: "Google rating", value: contact.rating },
    homes: { label: "Google reviews", value: contact.reviews },
    first: { label: "Open until", value: contact.closes },
  },
  live: { label: "Ground ready now" },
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
      before: ["run day matches", "from"],
      after: "sunrise,",
      photo: { src: "/bawaji/gallery/banner-02.webp", shape: "rect" },
    },
    {
      before: ["and host tournaments", "in"],
      after: "Icchapore.",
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
      text: "The wicket is rolled and marked before every booking, prepped for reliable match bounce.",
    },
    {
      name: "Setup",
      photo: "/bawaji/gallery/banner-02.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "Stumps, boundary markers and the outfield are set before the first ball is bowled.",
    },
    {
      name: "Play",
      photo: "/bawaji/gallery/cricket-05.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "Toss, scoring and full-length games for clubs, friends and tournaments, from early morning until 7 PM.",
      breaks: { xl: ["Toss, scoring"], lg: ["Toss, scoring"] },
    },
    {
      name: "Care",
      photo: "/bawaji/gallery/banner-01.webp",
      crop: { wide: [0, 0, 100, 100], base: [-50, 0, 200, 100] },
      text: "After play the turf is watered and rolled, so the ground stays in good match condition.",
    },
  ],
} as const;

export const homePlanner = {
  label: "Match & slot planner",
  title: ["Your match", "keeps playing."],
  lead: "Select your match format and see what fits. Tournament overs, day slots, and quick WhatsApp booking.",
  sizeLabel: "Match format (Overs)",
  rows: { overs: "Match format", boundary: "Boundary dimension", slot: "Estimated slot rate" },
  boundary: "Confirmed on booking",
  ratePerOver: 250,
  defaultOvers: 20,
  cta: { label: "Book a ground slot on WhatsApp", href: contact.whatsappHref },
  note: ["Slot rates are estimates.", "Confirmed on WhatsApp with our ground desk."],
  map: "/assets/home-planner/field-map.webp",
} as const;

export const homeNeighbours = {
  label: "The facility",
  title: "Playing at J & S Ground.",
  birds: {
    title: "Early starts, full days.",
    text: "Open from early morning until 7 PM. The morning slots are the busiest, so book ahead.",
    photo: "/bawaji/gallery/banner-02.webp",
  },
  village: {
    title: "Rated 4.4 by players.",
    text: "254 Google reviews call it a well-maintained ground for local matches and practice.",
    photo: "/bawaji/gallery/bawaji-02.webp",
  },
  distance: {
    title: "Icchapore, on Hazira Road.",
    text: "Opposite Chamunda Temple on Hazira Road, easy to reach from anywhere in Surat.",
    label: "Surat",
  },
} as const;

export const homePartners = {
  label: "Tournaments & Partners",
  title: "Who plays at J & S.",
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
