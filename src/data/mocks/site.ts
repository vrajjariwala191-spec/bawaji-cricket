// Shared Leeward chrome — Bawaji Cricket Grounds & Leeward Design System.

export const siteNav = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "7 Pitches", href: "/#process" },
] as const;

export const headerCta = {
  label: "Book on WhatsApp",
  href: "https://wa.me/917698879775",
} as const;

/** 390: the header CTA is the plate alone, with its own copy. */
export const headerCtaCompact = {
  label: "Book Now",
  href: "https://wa.me/917698879775",
} as const;

/** Menu (open) — 768 · 390. Link tiles carry their page's hero photo. */
export const siteMenu = {
  openLabel: "Open menu",
  closeLabel: "Close menu",
  tiles: [
    {
      number: "01",
      label: "About Us",
      caption: "Surat's premier cricket destination",
      href: "/about",
      photo: "/bawaji/gallery/bawaji-01.webp",
    },
    {
      number: "02",
      label: "Our Services",
      caption: "Night cricket, turf pitches & tournaments",
      href: "/#services",
      photo: "/bawaji/gallery/banner-02.webp",
    },
    {
      number: "03",
      label: "7 Pitches",
      caption: "Multiple grounds at one complex",
      href: "/#process",
      photo: "/bawaji/gallery/banner-01.webp",
    },
  ],
  /** 390: under the tiles. */
  cta: headerCtaCompact,
  email: "percybhatporia49@gmail.com",
  address: "Nr Tapovan Farms, Bhatpore, Surat",
  socials: [
    { label: "WhatsApp", href: "https://wa.me/917698879775" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "Phone: 7698879775", href: "tel:7698879775" },
  ],
  liveLabel: "Ground conditions",
} as const;

export const siteFooter = {
  title: ["Open ground, floodlit nights.", "Let’s book your pitch."],
  lead: "7 dedicated tournament cricket grounds in Bhatpore, Surat. Leave your email or reach us on WhatsApp for instant slot availability.",
  emailPlaceholder: "Your email / phone",
  submitLabel: "Send",
  columns: [
    {
      title: "Navigation",
      links: [
        { label: "Home", href: "/" },
        { label: "About Us", href: "/about" },
        { label: "Services", href: "/#services" },
        { label: "7 Pitches", href: "/#process" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: "WhatsApp: 7698879775", href: "https://wa.me/917698879775" },
        { label: "Phone: 9825134581", href: "tel:9825134581" },
        { label: "percybhatporia49@gmail.com", href: "mailto:percybhatporia49@gmail.com" },
      ],
    },
  ],
  liveLabel: "Wind & Pitch conditions",
  bottom: {
    copyright: "© 2026 Bawaji Cricket Grounds. All rights reserved.",
    address: "Nr Tapovan Farms, Bhatpore, Surat, Gujarat",
    email: "percybhatporia49@gmail.com",
  },
  photo: "/assets/footer/footer-poster.webp",
  film: "/assets/footer/footer-loop.mp4",
} as const;
