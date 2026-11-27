// 📖 Docs: obsidian/frontend/components/leeward-ui.md

export interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

/** "Label · module": an 8 px ink square, then the label in Body S. */
export const SectionLabel = ({ children, className = "" }: SectionLabelProps) => (
  <p
    className={`relative pl-20 text-body-s text-ink whitespace-nowrap ${className}`}
  >
    <span aria-hidden="true" className="absolute left-0 top-7 size-8 bg-ink" />
    {children}
  </p>
);
