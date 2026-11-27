"use client";

// 📖 Docs: obsidian/frontend/animation-system.md → "Leeward: text"

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useMotionOff } from "@/hooks/use-motion-off";
import { duration, EASE_ENTER, gsap, registerGsap } from "@/lib/gsap";
import { hideHeading, revealHeading, whenPageOpen } from "@/lib/text-reveal";

/** Section headings; the hero's opens with its entrance, What we do's with its scroll. */
const HEADINGS = "main section:not([data-bleed]) h2, footer h2";
/** Copy that stands still: not what a state or the scroll already drives, nor figures and names on tiles. */
const BODY =
  "main section:not([data-bleed]) p:not([data-step-tag], [data-stage-word], [data-stage-word] *, [data-stage-text] *, [data-stage-text], [data-side-text] *, [data-answer] *, [data-step-text], [data-step-text] *, [data-card] *, [data-map-box] *, [data-live] *), footer h2 ~ p";
const RISE = 16;
const RISE_MS = 600;
/** The foot of the screen that doesn't count as seen yet. */
const SEEN_MARGIN = "0px 0px -12% 0px";

/** Headings open through squares and copy rises as each comes on screen (Diana's picks, 5 and A). */
export const TextReveal = () => {
  const pathname = usePathname();
  const motionOff = useMotionOff();

  useEffect(() => {
    registerGsap();
    if (motionOff) return;
    const headings = Array.from(document.querySelectorAll<HTMLElement>(HEADINGS));
    const bodies = Array.from(document.querySelectorAll<HTMLElement>(BODY)).filter((el) => el.textContent?.trim());
    headings.forEach(hideHeading);
    gsap.set(bodies, { opacity: 0, y: RISE });
    const seen = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          seen.unobserve(target);
          const el = target as HTMLElement;
          if (headings.includes(el)) revealHeading(el);
          else gsap.to(el, { opacity: 1, y: 0, duration: duration(RISE_MS), ease: EASE_ENTER, clearProps: "opacity,transform" });
        });
      },
      { rootMargin: SEEN_MARGIN },
    );
    const stopWaiting = whenPageOpen(() => [...headings, ...bodies].forEach((el) => seen.observe(el)));
    return () => {
      stopWaiting();
      seen.disconnect();
      gsap.killTweensOf(bodies);
      gsap.set(bodies, { clearProps: "opacity,transform" });
      headings.forEach((el) => el.style.removeProperty("clip-path"));
    };
  }, [pathname, motionOff]);

  return null;
};
