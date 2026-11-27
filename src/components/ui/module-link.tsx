// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import Link from "next/link";

export interface ModuleLinkProps {
  href: string;
  children: React.ReactNode;
  "aria-current"?: "page";
}

/** A fixed shuffle (not random: server and client must agree), so the modules land out of order. */
const ORDER = [7, 2, 11, 0, 5, 13, 3, 9, 1, 12, 6, 10, 4, 8];
/** The whole line lands within 130 (`--duration-press` is 100). */
const STEP = 0.1;

/**
 * A menu link: on hover its 2 px line under the text gathers from 14 modules in
 * shuffled order (Diana, 2026-11-02), in the text's colour: dark in the header,
 * white in the footer. The cursor stays a square over it.
 */
export const ModuleLink = ({ href, children, ...rest }: ModuleLinkProps) => (
  <Link href={href} data-cursor-plain className="group relative block w-fit" {...rest}>
    {children}
    <span aria-hidden="true" className="absolute inset-x-0 top-full flex h-2">
      {ORDER.map((order) => (
        <span
          key={order}
          className="flex-1 bg-current opacity-0 transition-opacity duration-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          style={{ transitionDelay: `calc(var(--duration-press) * ${order * STEP})` }}
        />
      ))}
    </span>
  </Link>
);
