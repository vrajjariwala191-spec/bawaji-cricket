"use client";

// 📖 Docs: obsidian/frontend/components/leeward-ui.md → "SiteHeader"

import { useRef } from "react";

import { useGsap } from "@/hooks/use-gsap";
import { duration, EASE_ENTER, gsap } from "@/lib/gsap";

export interface HeaderShellProps {
  className: string;
  children: React.ReactNode;
}

/**
 * The fixed header's box. Over the hero it lies on the photo, as in Figma. Past
 * the hero it hides scrolling down and comes back scrolling up (300), on the
 * page colour with a thin line under it (handoff).
 */
export const HeaderShell = ({ className, children }: HeaderShellProps) => {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ reduced }) => {
    const header = ref.current;
    if (!header) return;
    const hero = document.querySelector("[data-bleed]");
    let shown = true;
    let last = window.scrollY;
    const show = (on: boolean) => {
      if (on === shown) return;
      shown = on;
      gsap.to(header, {
        yPercent: on || reduced ? 0 : -100,
        autoAlpha: on ? 1 : 0,
        duration: duration(reduced ? 200 : 300),
        ease: EASE_ENTER,
        overwrite: "auto",
      });
    };
    const check = () => {
      const y = window.scrollY;
      const over = hero ? hero.getBoundingClientRect().bottom > header.offsetHeight : y <= 0;
      header.toggleAttribute("data-solid", !over);
      if (over) show(true);
      else if (Math.abs(y - last) > 2) show(y < last);
      if (Math.abs(y - last) > 2) last = y;
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  });

  return (
    <header ref={ref} data-site-header className={className}>
      {children}
    </header>
  );
};
