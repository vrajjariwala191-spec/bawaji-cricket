"use client";

import Image from "next/image";
import { useRef } from "react";

import { PlateButton } from "@/components/ui/plate-button";
import { SectionLabel } from "@/components/ui/section-label";
import { useGsap } from "@/hooks/use-gsap";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";
import { contact } from "@/data/mocks/contact";

export const SERVICES = [
  {
    icon: "/ground/icons/flash.png",
    tag: "Day Matches",
    title: "Day Cricket Ground in Icchapore, Surat",
    desc: "J & S Cricket Ground is an open, well-kept ground for day cricket on Hazira Road. Matches run from early morning until 7 PM, so every game is played in full daylight on a properly prepared pitch.",
    photo: "/ground/boundary-run.webp",
  },
  {
    icon: "/ground/icons/stadium.png",
    tag: "Practice Sessions",
    title: "Practice Sessions & Friendly Games",
    desc: "Teams and clubs use J & S Cricket Ground for regular practice and weekend friendlies. Players on Google describe it as a well-maintained ground suitable for local matches and practice.",
    photo: "/ground/outfield.webp",
  },
  {
    icon: "/ground/icons/cricket-bat.png",
    tag: "Match Bookings",
    title: "Ground Booking for Matches & Tournaments",
    desc: "Tournament Hosting: J & S Cricket Ground hosts local cricket tournaments and club matches. It accommodates both league-style and one-off matches, catering to clubs, corporate teams, and groups of friends looking for a reliable venue.",
    photo: "/ground/tournament.webp",
  },
  {
    icon: "/ground/icons/c1.png",
    tag: "Turnkey Logistics",
    title: "Event & Tournament Hosting Support",
    desc: "Organizational Support: Ground management helps you set up your event, including match scheduling and maintenance of the pitch between matches.",
    photo: "/ground/ground-panorama.webp",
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
                href={contact.whatsappHref}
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
