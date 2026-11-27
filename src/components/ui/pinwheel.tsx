// 📖 Docs: obsidian/frontend/components/leeward-ui.md

export interface PinwheelProps {
  className?: string;
}

/** The three-blade "Pinwheel" from the Leeward mark (Figma 7860:5482), in `currentColor`. */
export const Pinwheel = ({ className }: PinwheelProps) => (
  <svg viewBox="0 0 29.7145 31.7131" fill="none" aria-hidden="true" className={className}>
    <ellipse cx="21.6985" cy="8.77734" rx="3.7324" ry="8.08687" transform="rotate(15 21.6985 8.77734)" fill="currentColor" />
    <ellipse cx="21.357" cy="23.3556" rx="3.7324" ry="8.08687" transform="rotate(135 21.357 23.3556)" fill="currentColor" />
    <ellipse cx="8.77734" cy="16.6983" rx="3.7324" ry="8.08687" transform="rotate(-105 8.77734 16.6983)" fill="currentColor" />
  </svg>
);

export interface MarkSquareProps {
  tone: "ink" | "glass" | "page";
  className?: string;
}

const TONE = {
  ink: "bg-ink text-on-dark",
  glass: "glass-light border border-on-dark/50 text-ink",
  page: "bg-page text-accent",
} as const;

/**
 * "Mark square": a 72 module with the 36 mark centred (pinwheel at 3 / 2 inside it).
 * The caller positions it (`relative` or `absolute …`).
 */
export const MarkSquare = ({ tone, className = "" }: MarkSquareProps) => (
  <span aria-hidden="true" className={`block size-72 ${TONE[tone]} ${className}`}>
    {/* The glass square's 1 px border moves the padding box in by one. */}
    <Pinwheel
      className={`absolute h-[calc(var(--spacing)*31.7131)] w-[calc(var(--spacing)*29.7145)] ${tone === "glass" ? "left-20 top-19" : "left-21 top-20"}`}
    />
  </span>
);
