"use client";

import Image from "next/image";
import { useState } from "react";
import { SiteHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/site-footer";
import { SectionLabel } from "@/components/ui/section-label";
import {
  siteNav,
  headerCta,
  headerCtaCompact,
  siteMenu,
  siteFooter,
} from "@/data/mocks/site";
import { contact, whatsappWith } from "@/data/mocks/contact";

const ABOUT_IMAGES = [
  {
    src: "/bawaji/gallery/bawaji-01.webp",
    alt: "Cricket match on an open ground",
    label: "Main Ground",
  },
  {
    src: "/bawaji/gallery/banner-02.webp",
    alt: "Cricket match in progress",
    label: "Match Day",
  },
  {
    src: "/bawaji/gallery/bawaji-02.webp",
    alt: "Cricket ground outfield overview",
    label: "Open Outfield",
  },
  {
    src: "/bawaji/gallery/cricket-03.webp",
    alt: "Batsman playing drive shot",
    label: "Tournament Turf",
  },
];

export const AboutView = () => {
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <div className="min-h-screen bg-page text-ink selection:bg-surface-soft selection:text-ink">
      <SiteHeader
        nav={siteNav}
        cta={headerCta}
        ctaCompact={headerCtaCompact}
        menu={siteMenu}
      />

      <main className="relative pt-[calc(var(--space-header)+3rem)] pb-24 px-margin">
        {/* Hero Section */}
        <div className="mx-auto max-w-7xl">
          <SectionLabel>About Us</SectionLabel>

          <div className="mt-label-title grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Content */}
            <div className="lg:col-span-6">
              <h1 className="text-h1 font-medium tracking-tight text-ink leading-[1.08]">
                About <span className="text-muted">Us</span>
              </h1>

              <p className="mt-8 text-body-l leading-relaxed text-ink/90">
                Welcome to <strong className="font-semibold text-ink">J &amp; S Cricket Ground</strong>, Icchapore&apos;s open cricket ground for players of all levels!
              </p>

              <p className="mt-4 text-body-m leading-relaxed text-muted">
                Located on Hazira Road, opposite Chamunda Temple in Icchapore, Surat, J &amp; S Cricket Ground is more than just a playing field—it&apos;s a hub for the local cricket community, rated {contact.rating} from {contact.reviews} Google reviews.
              </p>

              <p className="mt-4 text-body-m leading-relaxed text-muted">
                Our facility is dedicated to providing a high-quality experience for players and spectators alike, with services that range from hosting local tournaments to supporting individual matches and practice sessions, from early morning until {contact.closes}.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href={whatsappWith("Hi J & S Cricket Ground! I would like to know more about your facilities.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-deep px-6 py-3.5 text-body-s font-medium text-white transition-colors hover:bg-deep-2"
                >
                  <span>💬 WhatsApp Ground Desk</span>
                </a>
                <a
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-3.5 text-body-s font-medium text-ink transition-colors hover:bg-surface-soft"
                >
                  <span>Explore Services →</span>
                </a>
              </div>
            </div>

            {/* Right Photo Stage */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
                <Image
                  src={ABOUT_IMAGES[activePhoto].src}
                  alt={ABOUT_IMAGES[activePhoto].alt}
                  fill
                  className="object-cover transition-all duration-500"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white">
                  <span className="rounded bg-black/60 px-3 py-1 font-mono text-xs uppercase tracking-wider backdrop-blur-md">
                    {ABOUT_IMAGES[activePhoto].label}
                  </span>
                  <div className="flex gap-1.5">
                    {ABOUT_IMAGES.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActivePhoto(i)}
                        className={`h-2.5 rounded-full transition-all ${
                          activePhoto === i ? "w-8 bg-white" : "w-2.5 bg-white/40"
                        }`}
                        aria-label={`Slide ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="mt-20 grid grid-cols-2 gap-4 border-t border-line pt-12 sm:grid-cols-4">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Rating</span>
              <p className="mt-2 text-h2 font-medium text-ink">{contact.rating}</p>
              <p className="mt-1 text-body-s text-muted">On Google</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Reviews</span>
              <p className="mt-2 text-h2 font-medium text-ink">{contact.reviews}</p>
              <p className="mt-1 text-body-s text-muted">Google Reviews</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Hours</span>
              <p className="mt-2 text-h2 font-medium text-ink">{contact.closes}</p>
              <p className="mt-1 text-body-s text-muted">Open Until</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Location</span>
              <p className="mt-2 text-title-l font-medium text-ink">Surat</p>
              <p className="mt-1 text-body-s text-muted">Opp. Chamunda Temple, Icchapore</p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter content={siteFooter} figma="7860:5612" />
    </div>
  );
};
