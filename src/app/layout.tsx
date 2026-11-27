import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import {
  generateMetadata,
  generateViewport,
} from "@/utils/seo/generate-page-metadata";
import { getSiteStructuredData } from "@/utils/seo/structured-data";

import { LazyCookie } from "@/components/common/Cookie";
import { CONSENT_FLAG_SCRIPT } from "@/components/common/Cookie/consent-flag";
import { Cursor } from "@/components/common/cursor";
import { PageTransition } from "@/components/common/page-transition";
import { TextReveal } from "@/components/common/text-reveal";
import { Preloader } from "@/components/common/preloader";
import { JsonLd } from "@/components/common/json-ld";
import { originSyncScript } from "@/components/common/origin-sync";
import { ReducedMotion } from "@/components/common/reduced-motion";
import { ScrollLayout } from "@/layouts/scroll-layout";
import { Watermark } from "@/components/common/watermark";
import { PRELOADER_FLAG_SCRIPT } from "@/lib/preloader";
import { siteConfig } from "@/lib/site";

import "@/app/globals.css";

/**
 * Archivo (SIL OFL 1.1), self-hosted: the Google "latin" subset has no → or ≈,
 * which the design sets in Archivo. This is the Google Fonts variable file
 * instanced at wdth 100, wght 400–500, subset to Latin + punctuation, € and
 * those symbols (23 KB). Rebuild notes: obsidian/frontend/design-system.md.
 */
const archivo = localFont({
  src: "./fonts/archivo-latin-400-500.woff2",
  variable: "--font-archivo",
  weight: "400 500",
  display: "swap",
});

// DevTools' device mode can answer 1 px while a page starts: never lay out on that.
const VIEWPORT_WIDTH_SCRIPT =
  "(function(){var d=document.documentElement;function s(){var w=d.clientWidth;if(w<200)w=Math.max(innerWidth,320);d.style.setProperty('--vw',Math.min(w,1920)+'px');d.style.setProperty('--vw-full',w+'px')}s();new ResizeObserver(s).observe(d)})()";

export const metadata: Metadata = generateMetadata();
export const viewport: Viewport = generateViewport();

/**
 * The root layout. Keep it static: nothing here (or in any page) may read
 * `headers()` / `cookies()` — that renders every route per request. Robots are
 * told apart in `src/proxy.ts` instead (obsidian/frontend/robot-form.md).
 *
 * There is deliberately no `app/loading.tsx`: even one that returns `null`
 * wraps the page in a Suspense boundary, and the server then streams the whole
 * page inside `<div hidden>` — crawlers that don't run JS (most AI crawlers)
 * read a page whose content is hidden. Add a loading state per route, only
 * with a real skeleton.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // `data-consent` is set on <html> by CONSENT_FLAG_SCRIPT before hydration.
    <html
      lang={siteConfig.locale.split("_")[0]}
      className={archivo.variable}
      suppressHydrationWarning
    >
      <body>
        {/* Before anything is parsed: marks a returning visitor's choice so the
            server-rendered consent banner is hidden before its first paint. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_FLAG_SCRIPT }} />
        {/* The preloader runs once a session; without JS it never covers the page. */}
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_FLAG_SCRIPT }} />
        <noscript>
          <style>{"[data-preloader]{display:none}"}</style>
        </noscript>
        {/* Canonical + share URLs follow the origin serving the page. */}
        <script
          dangerouslySetInnerHTML={{ __html: originSyncScript(siteConfig.url) }}
        />
        {/* --vw = the layout viewport (clientWidth, no scrollbar), held at 1920:
            the column grid in globals.css is computed from it. */}
        <script dangerouslySetInnerHTML={{ __html: VIEWPORT_WIDTH_SCRIPT }} />
        <JsonLd data={getSiteStructuredData()} />
        <ScrollLayout>
          <Watermark />
          <ReducedMotion />
          <LazyCookie />
          {children}
          <Preloader label="Loading" />
          <PageTransition />
          <TextReveal />
          <Cursor />
        </ScrollLayout>
      </body>
    </html>
  );
}
