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

const ABOUT_IMAGES = [
  {
    src: "/bawaji/gallery/bawaji-01.webp",
    alt: "Bawaji Cricket Ground match view",
    label: "Main Stadium",
  },
  {
    src: "/bawaji/gallery/banner-02.webp",
    alt: "Night cricket match floodlights",
    label: "Floodlit Night Grounds",
  },
  {
    src: "/bawaji/gallery/bawaji-02.webp",
    alt: "Multiple grounds overview",
    label: "7 Pitches Complex",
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
                Welcome to <strong className="font-semibold text-ink">Bawaji Cricket Ground</strong>, Surat&apos;s premier destination for cricket enthusiasts of all levels!
              </p>

              <p className="mt-4 text-body-m leading-relaxed text-muted">
                Located in the heart of Surat near Tapovan Farms, Bhatpore, Bawaji Cricket Ground is more than just a playing field—it&apos;s a vibrant hub for the cricket community.
              </p>

              <p className="mt-4 text-body-m leading-relaxed text-muted">
                Our facility is dedicated to providing a high-quality experience for players and spectators alike, with services that range from hosting thrilling night tournaments to supporting individual matches and practice sessions.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="https://wa.me/917698879775?text=Hi%20Bawaji%20Cricket%20Ground!%20I%20would%20like%20to%20know%20more%20about%20your%20facilities."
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
              <span className="text-body-s uppercase tracking-wider text-muted">Complex</span>
              <p className="mt-2 text-h2 font-medium text-ink">7</p>
              <p className="mt-1 text-body-s text-muted">Dedicated Cricket Grounds</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Lighting</span>
              <p className="mt-2 text-h2 font-medium text-ink">500+</p>
              <p className="mt-1 text-body-s text-muted">Lux LED Floodlights</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Dimensions</span>
              <p className="mt-2 text-h2 font-medium text-ink">70m</p>
              <p className="mt-1 text-body-s text-muted">Boundary Perimeters</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <span className="text-body-s uppercase tracking-wider text-muted">Location</span>
              <p className="mt-2 text-title-l font-medium text-ink">Surat</p>
              <p className="mt-1 text-body-s text-muted">Nr Tapovan Farms, Bhatpore</p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter content={siteFooter} figma="7860:5612" />
    </div>
  );
};
