// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import type { MouseEvent } from "react";
import Link from "next/link";

import { ArrowIcon } from "@/components/ui/arrow-icon";
import { RollText } from "@/components/ui/roll-text";

export interface PlateButtonProps {
  href: string;
  children: React.ReactNode;
  /** Style = Dark (ink plate) or Light. */
  tone?: "dark" | "light";
  className?: string;
  /** Header CTA at 390 is the plate alone, without the arrow cell. */
  arrow?: boolean;
  /** The plate takes the room the cell leaves: for a button as wide as its column. */
  stretch?: boolean;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const TONES = {
  dark: "bg-ink text-page",
  light: "bg-page text-ink",
} as const;

const SWAP = "transition-transform duration-[var(--duration-link)] ease-enter";

/**
 * Leeward / Button · Plate + module (Figma 7670:5423): a label plate and a
 * square arrow cell, 52 high, 4 apart, radius 6.
 */
export const PlateButton = ({
  href,
  children,
  tone = "dark",
  className = "",
  arrow = true,
  stretch = false,
  onClick,
}: PlateButtonProps) => (
  <Link
    href={href}
    onClick={onClick}
    data-cursor-plain
    // Active (100): hover + scale 0.98.
    className={`group flex transition-transform duration-[var(--duration-press)] ease-enter active:scale-98 ${className}`}
  >
    {/* Hover (300, with the label's roll): plate and cell change places, by
        transform alone. The cell's layer is the button's width, so -100% + its
        own 52 lands it at the left edge whatever the label's length. */}
    <span className={`relative flex ${stretch ? "w-full" : ""} ${arrow ? "pr-56" : ""}`}>
      <span className={`block ${stretch ? "w-full" : ""} ${arrow ? `${SWAP} motion-safe:group-hover:translate-x-56` : ""}`}>
        {/* Hover (200): plate and cell turn moss; the arrow stays in the middle. */}
        <span
          className={`flex h-52 items-center rounded-control px-20 ${stretch ? "w-full" : ""} text-body-m font-medium whitespace-nowrap transition-colors duration-[var(--duration-hover)] ease-enter group-hover:bg-accent group-hover:text-on-dark ${TONES[tone]}`}
        >
          <RollText>{children}</RollText>
        </span>
      </span>
      {arrow && (
        <span
          className={`absolute inset-0 flex justify-end ${SWAP} motion-safe:group-hover:translate-x-[calc(-100%+var(--spacing)*52)]`}
        >
          <span
            className={`flex size-52 items-center justify-center rounded-control transition-colors duration-[var(--duration-hover)] ease-enter group-hover:bg-accent group-hover:text-on-dark ${TONES[tone]}`}
          >
            <ArrowIcon className="size-16" />
          </span>
        </span>
      )}
    </span>
  </Link>
);
