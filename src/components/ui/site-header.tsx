// 📖 Docs: obsidian/frontend/components/leeward-ui.md

import Link from "next/link";

import { HeaderShell } from "@/components/ui/header-shell";
import { Logo, LogoSquare } from "@/components/ui/logo";
import { ModuleLink } from "@/components/ui/module-link";
import { PlateButton } from "@/components/ui/plate-button";
import { SiteMenu, type SiteMenuContent } from "@/components/ui/site-menu";

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteHeaderProps {
  nav: readonly NavItem[];
  cta: NavItem;
  /** 390: the plate-only CTA with its own copy. */
  ctaCompact: NavItem;
  /** The current page's nav link is muted (Wind parks 8005:5844). */
  current?: string;
  menu: SiteMenuContent;
}

/**
 * The header, fixed to the top while the page scrolls and out of the way of
 * the footer (Diana, 2026-10-29) — 84 / 84 / 72 / 64 high.
 * 1440 / 1024: logo, nav centred, CTA at the right margin.
 * 768: logo · CTA · menu button (12 apart). 390: logo square · plate CTA · menu button.
 */
export const SiteHeader = ({ nav, cta, ctaCompact, current, menu }: SiteHeaderProps) => (
  <HeaderShell className="fixed inset-x-0 top-0 z-20 flex h-header items-center justify-between px-margin data-solid:shadow-[0_var(--spacing)_0_var(--line)] data-solid:bg-page">
    <Link href="/" aria-label="Bawaji Cricket Ground — home" data-cursor-plain className="text-ink">
      <Logo className="inline-flex" />
    </Link>
    <nav aria-label="Main" className="absolute left-1/2 top-1/2 hidden -translate-1/2 lg:block">
      {/* The link under the cursor reads as active, ink; the rest step back to muted, the current page's too. */}
      <ul className="flex gap-30 text-body-m font-medium whitespace-nowrap hover:[&:has(a:hover)>li:not(:has(a:hover))]:text-muted hover:[&>li:has(a:hover)]:text-ink">
        {nav.map((item) => (
          <li key={item.label} className={`transition-colors duration-[var(--duration-hover)] ease-enter ${item.href && item.href === current ? "text-muted" : "text-ink"}`}>
            {item.href ? (
              <ModuleLink href={item.href} aria-current={item.href === current ? "page" : undefined}>
                {item.label}
              </ModuleLink>
            ) : (
              <span>{item.label}</span>
            )}
          </li>
        ))}
      </ul>
    </nav>
    <div className="flex items-center gap-12">
      <PlateButton href={cta.href} className="hidden md:flex">
        {cta.label}
      </PlateButton>
      <PlateButton href={ctaCompact.href} arrow={false} className="md:hidden">
        {ctaCompact.label}
      </PlateButton>
      <SiteMenu content={menu} cta={cta} />
    </div>
  </HeaderShell>
);
