// Shared Leeward chrome — J & S Cricket Ground & Leeward Design System.

import { contact } from "./contact";

export const siteNav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "Match Day", href: "/#process" },
] as const;

export const headerCta = {
  label: "Book on WhatsApp",
  href: contact.whatsappHref,
} as const;

/** 390: the header CTA is the plate alone, with its own copy. */
export const headerCtaCompact = {
  label: "Book Now",
  href: contact.whatsappHref,
} as const;

/** Menu (open) — 768 · 390. Link tiles carry their page's hero photo. */
export const siteMenu = {
  openLabel: "Open menu",
  closeLabel: "Close menu",
  tiles: [
    {
      number: "01",
      label: "About Us",
      caption: "Icchapore's open cricket ground",
      href: "/about",
      photo: "/bawaji/gallery/bawaji-01.webp",
    },
    {
      number: "02",
      label: "Our Services",
      caption: "Day matches, practice & tournaments",
      href: "/#services",
      photo: "/bawaji/gallery/banner-02.webp",
    },
    {
      number: "03",
      label: "Match Day",
      caption: "One match, start to finish",
      href: "/#process",
      photo: "/bawaji/gallery/banner-01.webp",
    },
  ],
  /** 390: under the tiles. */
  cta: headerCtaCompact,
  email: contact.email,
  address: contact.address,
  socials: [
    { label: "WhatsApp", href: contact.whatsappHref },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: `Phone: ${contact.phone}`, href: contact.phoneHref },
  ],
  liveLabel: "Ground conditions",
} as const;

export const siteFooter = {
  title: ["Open ground, match days.", "Let’s book your pitch."],
  lead: "An open cricket ground on Hazira Road, Icchapore, Surat. Leave your email or reach us on WhatsApp for slot availability. Photos shown are illustrative stock images.",
  emailPlaceholder: "Your email / phone",
  submitLabel: "Send",
  columns: [
    {
      title: "Navigation",
      links: [
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Services", href: "/#services" },
        { label: "Match Day", href: "/#process" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: `WhatsApp: ${contact.whatsappLabel}`, href: contact.whatsappHref },
        { label: `Phone: ${contact.phone}`, href: contact.phoneHref },
        { label: contact.email, href: `mailto:${contact.email}` },
      ],
    },
  ],
  liveLabel: "Wind & Pitch conditions",
  bottom: {
    copyright: "© 2026 J & S Cricket Ground",
    address: contact.address,
    email: contact.email,
  },
  photo: "/assets/footer/footer-poster.webp",
  film: "/assets/footer/footer-loop.mp4",
} as const;
