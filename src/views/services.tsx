"use client";

import Image from "next/image";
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

const SERVICES_LIST = [
  {
    icon: "/bawaji/flash.png",
    tag: "Floodlit Venue",
    title: "BEST NIGHT CRICKET GROUNDS IN SURAT",
    desc: "Bawaji Cricket Ground is renowned as one of Surat's premier destinations for night cricket. Equipped with high-quality floodlights and maintained for optimal visibility and performance, Bawaji provides a professional playing experience after sunset. Whether it's a casual game with friends or an intense tournament, this ground ensures that players enjoy top-notch facilities for an unforgettable night cricket experience.",
    photo: "/bawaji/gallery/banner-02.webp",
  },
  {
    icon: "/bawaji/stadium.png",
    tag: "7 Pitches Facility",
    title: "ONE LOCATION, MULTIPLE GROUNDS",
    desc: "At Bawaji Cricket Ground, players have access to multiple well-maintained cricket pitches all within the same location in Bhatpore. This unique setup allows for the simultaneous hosting of multiple games or events, making it ideal for tournaments or group outings. With each pitch providing ample space and professional upkeep, Bawaji Cricket Ground caters to all cricket enthusiasts, ensuring there's always room for more cricket.",
    photo: "/bawaji/gallery/bawaji-02.webp",
  },
  {
    icon: "/bawaji/cricket-bat.png",
    tag: "Match Bookings",
    title: "GROUND BOOKING FOR MATCHES AND TOURNAMENTS",
    desc: "Tournament Hosting: Bawaji Cricket Ground frequently hosts cricket tournaments, leagues, and various local club matches. It accommodates both league-style and one-off matches, catering to clubs, corporate events, and cricket leagues looking for a reliable, championship-grade venue.",
    photo: "/bawaji/gallery/bawaji-01.webp",
  },
  {
    icon: "/bawaji/c1.png",
    tag: "Turnkey Logistics",
    title: "EVENT HOSTING SUPPORT",
    desc: "Organizational Support: Ground management offers full logistical support for setting up events, including assistance with match scheduling, refereeing and umpiring panels, and professional maintenance of the pitch between matches.",
    photo: "/bawaji/gallery/banner-01.webp",
  },
];

export const ServicesView = () => {
  return (
    <div className="min-h-screen bg-page text-ink selection:bg-surface-soft selection:text-ink">
      <SiteHeader
        nav={siteNav}
        cta={headerCta}
        ctaCompact={headerCtaCompact}
        menu={siteMenu}
      />

      <main className="relative pt-[calc(var(--space-header)+3rem)] pb-24 px-margin">
        <div className="mx-auto max-w-7xl">
          <SectionLabel>Our Services</SectionLabel>

          <div className="mt-label-title max-w-3xl">
            <h1 className="text-h1 font-medium tracking-tight text-ink leading-[1.08]">
              Our <span className="text-muted">Services</span>
            </h1>
            <p className="mt-4 text-body-l text-muted">
              We know that cricket is not just a sport, it&apos;s joy of life. And so we serve at our level best to keep the joy in life.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
            {SERVICES_LIST.map((service, index) => (
              <div
                key={index}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-8 shadow-sm transition-all duration-300 hover:border-ink hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-page p-2.5">
                      <Image
                        src={service.icon}
                        alt=""
                        width={48}
                        height={48}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="rounded-full bg-surface-soft px-3 py-1 font-mono text-xs uppercase tracking-wider text-[#1e3a2b]">
                      {service.tag}
                    </span>
                  </div>

                  <h2 className="mt-6 text-title-l font-medium text-ink leading-snug">
                    {service.title}
                  </h2>

                  <p className="mt-4 text-body-m leading-relaxed text-muted">
                    {service.desc}
                  </p>
                </div>

                <div className="mt-8 border-t border-line pt-6">
                  <a
                    href={`https://wa.me/917698879775?text=${encodeURIComponent(
                      `Hi Bawaji Cricket Ground! I am interested in inquiring about ${service.title}. Please provide more details and available slots.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-deep py-3 text-body-s font-semibold text-white transition-colors hover:bg-deep-2"
                  >
                    <span>💬 Book via WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom WhatsApp Strip */}
          <div className="mt-20 rounded-3xl border border-line bg-surface-soft p-8 text-center sm:p-12">
            <h2 className="text-h2 font-medium text-ink">
              Ready to host your match at Bawaji?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-body-m text-muted">
              Call or WhatsApp our ground booking desk directly for instant slot confirmation, tournament packages, and custom inquiries.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://wa.me/917698879775"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-deep px-8 py-4 text-body-s font-semibold text-white transition-colors hover:bg-deep-2"
              >
                <span>💬 WhatsApp: 7698879775</span>
              </a>
              <a
                href="tel:9825134581"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-8 py-4 text-body-s font-semibold text-ink transition-colors hover:bg-surface-soft"
              >
                <span>📞 Call: 9825134581</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter content={siteFooter} figma="7860:5612" />
    </div>
  );
};
