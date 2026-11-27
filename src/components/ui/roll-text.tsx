// 📖 Docs: obsidian/frontend/components/leeward-ui.md → "RollText"

export interface RollTextProps {
  children: React.ReactNode;
}

/**
 * A label that rolls like a drum on its parent's hover (Diana, 2026-10-30):
 * the word goes up out of its line and the same word comes in from below
 * (300, ease-enter). Needs a `group` parent; hover exists above 1024 only
 * (the `hover` variant), so on touch it stays still.
 */
export const RollText = ({ children }: RollTextProps) => (
  <span className="relative block overflow-hidden">
    <span className="block transition-transform duration-[var(--duration-link)] ease-enter group-hover:-translate-y-full">
      {children}
    </span>
    <span
      aria-hidden="true"
      className="absolute inset-0 translate-y-full transition-transform duration-[var(--duration-link)] ease-enter group-hover:translate-y-0"
    >
      {children}
    </span>
  </span>
);
