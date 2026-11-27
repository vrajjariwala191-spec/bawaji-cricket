"use client";

import Image from "next/image";
import { useRef } from "react";

import { PlateButton } from "@/components/ui/plate-button";
import { SectionLabel } from "@/components/ui/section-label";
import { useGsap } from "@/hooks/use-gsap";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";

export const SERVICES = [
  {
    icon: "/bawaji/flash.png",
    tag: "Floodlit Venue",
    title: "Best Night Cricket Grounds in Surat",
    desc: "Bawaji Cricket Ground is renowned as one of Surat's premier destinations for night cricket. Equipped with high-quality floodlights and maintained for optimal visibility and performance, Bawaji provides a professional playing experience after sunset.",
    photo: "/bawaji/gallery/banner-02.webp",
  },
  {
    icon: "/bawaji/stadium.png",
    tag: "7 Pitches Facility",
    title: "One Location, Multiple Grounds",
    desc: "At Bawaji Cricket Ground, players have access to multiple well-maintained cricket pitches all within the same location in Bhatpore. This unique setup allows for the simultaneous hosting of multiple games or events, making it ideal for tournaments or group outings.",
    photo: "/bawaji/gallery/bawaji-02.webp",
  },
  {
    icon: "/bawaji/cricket-bat.png",
    tag: "Match Bookings",
    title: "Ground Booking for Matches & Tournaments",
    desc: "Tournament Hosting: Bawaji Cricket Ground frequently hosts cricket tournaments, leagues, and various local club matches. It accommodates both league-style and one-off matches, catering to clubs, corporate events, and cricket leagues looking for a reliable venue.",
    photo: "/bawaji/gallery/bawaji-01.webp",
  },
  {
    icon: "/bawaji/c1.png",
    tag: "Turnkey Logistics",
    title: "Event & Tournament Hosting Support",
    desc: "Organizational Support: Ground management offers full logistical support for setting up events, including assistance with scheduling, refereeing and umpiring panels, and professional maintenance of the pitch between matches.",
    photo: "/bawaji/gallery/banner-01.webp",
  },
];

export const ServicesSection = () => {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced, touch }) => {
    if (reduced) return;
    const cards = ref.current?.querySelectorAll("[data-service-card]");
    if (!cards || !cards.length) return;

    gsap.from(cards, {
      opacity: 0,
      y: 40,
      duration: duration(700, touch),
      ease: EASE_ENTER,
      stagger: 0.12,
      scrollTrigger: {
        trigger: ref.current,
        start: "top 75%",
      },
    });
  });

  return (
    <section
      ref={ref}
      id="services"
      aria-labelledby="services-title"
      className="mt-section px-margin"
    >
      <div className="flex flex-col items-center text-center">
        <SectionLabel>Our Services</SectionLabel>
        <h2
          id="services-title"
          className="mt-label-title text-h2 font-medium text-ink max-w-3xl"
        >
          Everything you need for championship cricket.
        </h2>
        <p className="mt-title-text text-body-l text-muted max-w-2xl">
          We know that cricket is not just a sport, it&apos;s joy of life. And so we
          serve at our level best to keep the joy in life.
        </p>
      </div>

      <div className="mt-head-content grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:gap-10">
        {SERVICES.map((service, index) => (
          <div
            key={service.title}
            data-service-card
            className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-7 md:p-8 transition-all duration-300 hover:border-ink hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex size-14 items-center justify-center rounded-2xl border border-line bg-page p-2.5 transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src={service.icon}
                    alt=""
                    width={40}
                    height={40}
                    className="size-full object-contain"
                  />
                </div>
                <span className="rounded-full bg-surface-soft px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#1e3a2b] uppercase">
                  {service.tag}
                </span>
              </div>

              <h3 className="mt-6 text-title-l font-medium text-ink leading-snug">
                {service.title}
              </h3>
              <p className="mt-3.5 text-body-m text-muted leading-relaxed">
                {service.desc}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative h-28 w-full sm:w-44 overflow-hidden rounded-xl border border-line">
                <Image
                  src={service.photo}
                  alt={service.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 176px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <PlateButton
                href="https://wa.me/917698879775"
                arrow
                className="w-full sm:w-auto self-end"
              >
                Book on WhatsApp
              </PlateButton>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
