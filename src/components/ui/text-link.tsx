// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import Link from "next/link";

import { ArrowIcon } from "@/components/ui/arrow-icon";
import { RollText } from "@/components/ui/roll-text";

export interface TextLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/** "Link · …": Body M Medium, a 16 px arrow 10 px after it, a 1 px rule 3 under the line. */
export const TextLink = ({ href, children, className = "" }: TextLinkProps) => (
  <Link
    href={href}
    data-cursor-plain
    className={`group relative inline-flex items-center gap-10 pb-4 text-body-m font-medium text-ink ${className}`}
  >
    <RollText>{children}</RollText>
    <ArrowIcon className="size-16 transition-transform duration-[var(--duration-hover)] ease-enter group-hover:translate-x-2 group-hover:-translate-y-2" />
    <span aria-hidden="true" className="absolute left-0 top-[calc(var(--type-body-m-line)+var(--spacing)*3)] h-1 w-full bg-ink" />
    {/* Hover (300): the rule redraws left to right in moss. */}
    <span
      aria-hidden="true"
      className="absolute left-0 top-[calc(var(--type-body-m-line)+var(--spacing)*3)] h-1 w-full origin-left scale-x-0 bg-accent transition-transform duration-[var(--duration-link)] ease-enter group-hover:scale-x-100"
    />
  </Link>
);
