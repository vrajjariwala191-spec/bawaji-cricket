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
import { contact, whatsappWith } from "@/data/mocks/contact";

const SERVICES_LIST = [
  {
    icon: "/ground/icons/flash.png",
    tag: "Day Matches",
    title: "DAY CRICKET GROUND IN ICCHAPORE, SURAT",
    desc: "J & S Cricket Ground is an open, well-kept ground for day cricket on Hazira Road. Matches run from early morning until 7 PM, so whether it's a casual game with friends or an intense tournament fixture, you play in full daylight on a properly prepared pitch.",
    photo: "/ground/boundary-run.webp",
  },
  {
    icon: "/ground/icons/stadium.png",
    tag: "Practice Sessions",
    title: "PRACTICE SESSIONS & FRIENDLY GAMES",
    desc: "Teams and clubs use J & S Cricket Ground for regular practice and weekend friendlies. Players on Google describe it as a well-maintained ground suitable for local matches and practice, rated 4.4 from 254 reviews.",
    photo: "/ground/outfield.webp",
  },
  {
    icon: "/ground/icons/cricket-bat.png",
    tag: "Match Bookings",
    title: "GROUND BOOKING FOR MATCHES AND TOURNAMENTS",
    desc: "Tournament Hosting: J & S Cricket Ground hosts local cricket tournaments and club matches. It accommodates both league-style and one-off matches, catering to clubs, corporate teams, and groups of friends looking for a reliable venue in Icchapore.",
    photo: "/ground/tournament.webp",
  },
  {
    icon: "/ground/icons/c1.png",
    tag: "Turnkey Logistics",
    title: "EVENT HOSTING SUPPORT",
    desc: "Organizational Support: Ground management helps you set up your event, including match scheduling and maintenance of the pitch between matches.",
    photo: "/ground/ground-panorama.webp",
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
                    href={whatsappWith(
                      `Hi J & S Cricket Ground! I am interested in inquiring about ${service.title}. Please provide more details and available slots.`
                    )}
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
              Ready to host your match at J &amp; S?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-body-m text-muted">
              Call or WhatsApp the ground directly for slot confirmation, tournament bookings, and custom inquiries.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-deep px-8 py-4 text-body-s font-semibold text-white transition-colors hover:bg-deep-2"
              >
                <span>💬 WhatsApp: {contact.whatsappLabel}</span>
              </a>
              <a
                href={contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-8 py-4 text-body-s font-semibold text-ink transition-colors hover:bg-surface-soft"
              >
                <span>📞 Call: {contact.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter content={siteFooter} figma="7860:5612" />
    </div>
  );
};
