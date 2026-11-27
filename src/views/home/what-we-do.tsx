"use client";

import Image from "next/image";
import { useRef } from "react";

import { SectionLabel } from "@/components/ui/section-label";
import type { homeWhatWeDo } from "@/data/mocks/home";
import { useGsap } from "@/hooks/use-gsap";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";

export interface WhatWeDoProps {
  content: typeof homeWhatWeDo;
}

export const WhatWeDo = ({ content }: WhatWeDoProps) => {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced, touch }) => {
    if (reduced) return;
    const root = ref.current;
    if (!root) return;

    const lines = root.querySelectorAll("[data-offer-line]");
    if (!lines.length) return;

    gsap.from(lines, {
      opacity: 0.3,
      y: 25,
      stagger: 0.15,
      duration: duration(600, touch),
      ease: EASE_ENTER,
      scrollTrigger: {
        trigger: root,
        start: "top 80%",
        end: "center 50%",
        scrub: 0.5,
      },
    });
  });

  return (
    <section
      ref={ref}
      id="what-we-do"
      aria-labelledby="what-we-do-title"
      className="mt-section flex flex-col items-center px-4 md:px-margin"
    >
      <SectionLabel>{content.label}</SectionLabel>

      <h2
        id="what-we-do-title"
        className="mt-6 md:mt-8 flex flex-col items-center text-center text-ink max-w-5xl mx-auto"
      >
        {content.lines.map((line, idx) => {
          const [head, tail] = line.before;
          return (
            <span
              key={idx}
              data-offer-line
              className="my-1.5 md:my-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 md:gap-x-4 md:gap-y-2 text-2xl sm:text-3xl md:text-5xl lg:text-[4rem] font-medium leading-[1.2] md:leading-[1.18] tracking-tight transition-opacity duration-300"
            >
              <span>{head}</span>
              <span>{tail}</span>

              {/* Inline Photo Badge */}
              <span
                className={`relative inline-flex overflow-hidden align-middle shrink-0 border border-ink/15 shadow-sm transition-transform duration-300 hover:scale-105 ${
                  line.photo.shape === "circle"
                    ? "size-8 sm:size-10 md:size-14 lg:size-16 rounded-full"
                    : line.photo.shape === "pill"
                    ? "w-14 h-8 sm:w-18 sm:h-10 md:w-28 md:h-14 lg:w-36 lg:h-16 rounded-full"
                    : "w-14 h-8 sm:w-18 sm:h-10 md:w-28 md:h-14 lg:w-36 lg:h-16 rounded-xl"
                }`}
              >
                <Image
                  src={line.photo.src}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 80px, 160px"
                  className="object-cover"
                />
              </span>

              <span className="text-muted">{line.after}</span>
            </span>
          );
        })}
      </h2>
    </section>
  );
};
