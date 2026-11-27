// 📖 Docs: obsidian/frontend/components/leeward-ui.md

export interface ArrowIconProps {
  className?: string;
}

/** The 16 × 16 "Arrow" vector from the Leeward kit, stroked in `currentColor`. */
export const ArrowIcon = ({ className }: ArrowIconProps) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M3 13L13 3M13 11V3H5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
