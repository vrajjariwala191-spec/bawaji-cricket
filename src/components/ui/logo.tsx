// 📖 Docs: obsidian/frontend/components/leeward-ui.md

export interface LogoProps {
  className?: string;
  title?: string;
}

/**
 * Bawaji Cricket Ground brand logo mark & wordmark.
 */
export const Logo = ({ className, title = "Bawaji Cricket Ground" }: LogoProps) => (
  <div
    className={`inline-flex items-center gap-2.5 font-medium tracking-tight whitespace-nowrap ${
      className || ""
    }`}
    aria-label={title}
  >
    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#1e3a2b] text-sm text-white shadow-sm">
      🏏
    </span>
    <span className="font-sans text-lg font-bold uppercase tracking-wider text-current">
      Bawaji Cricket
    </span>
  </div>
);

/** The mark alone, 32 × 32 for compact headers and mobile views. */
export const LogoMark = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`flex size-8 items-center justify-center rounded-lg bg-[#1e3a2b] text-base text-white shadow-sm ${
      className || ""
    }`}
  >
    🏏
  </span>
);

/** 390 mobile logo square button. */
export const LogoSquare = ({ className }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`flex size-10 items-center justify-center rounded-xl bg-[#1e3a2b] text-lg text-white shadow-sm ${
      className || ""
    }`}
  >
    🏏
  </span>
);
