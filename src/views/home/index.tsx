import { RobotProvider, RobotView } from "@/components/common/robot-view";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader } from "@/components/ui/site-header";
import {
  homeHero,
  homeNeighbours,
  homePartners,
  homeProcess,
  homeWhatWeDo,
} from "@/data/mocks/home";
import { headerCta, headerCtaCompact, siteFooter, siteMenu, siteNav } from "@/data/mocks/site";

import { HeadlineGallery } from "./headline-gallery";
import { HomeHero } from "./hero";
import { Neighbours } from "./neighbours";
import { Partners } from "./partners";
import { Process } from "./process";
import { PuzzleWallServices } from "./puzzle-wall-services";
import { WhatWeDo } from "./what-we-do";

/**
 * Home View — features the First Page (Headline Gallery for Bawaji Cricket Ground),
 * followed by the full Leeward design system sections with all animations:
 * - What We Do (three lines with inline photos, darkening line-by-line)
 * - Process (one field, start to finish — pinned time-lapse with square-module choreography)
 * - Field Planner (interactive field-size slider over aerial map with rolling digits)
 * - Neighbours (3 cards with live turning rotors and drawing distance rule)
 * - Partners (wind-paced drifting wordmarks marquee)
 * - Site Footer (glass card over looping film with live wind & status)
 */
export const HomeView = ({
  robot = false,
  showLeewardHero = false,
}: {
  robot?: boolean;
  showLeewardHero?: boolean;
}) => {
  return (
    <RobotProvider robot={robot}>
      {robot && <RobotView />}
      <main className="relative min-h-lvh w-full">
        <SiteHeader nav={siteNav} cta={headerCta} ctaCompact={headerCtaCompact} menu={siteMenu} />

        {/* First Page: Headline Gallery (Bawaji Cricket Ground) */}
        <HeadlineGallery />

        {/* Optional Leeward Original Hero if toggled */}
        {showLeewardHero && <HomeHero content={homeHero} />}

        {/* Authentic Leeward Design Sections with Full Animations */}
        <div id="what-we-do">
          <WhatWeDo content={homeWhatWeDo} />
        </div>
        <div id="process">
          <Process content={homeProcess} />
        </div>
        <div id="services">
          <PuzzleWallServices />
        </div>
        <div id="neighbours">
          <Neighbours content={homeNeighbours} />
        </div>
        <div id="partners">
          <Partners content={homePartners} />
        </div>
      </main>
      <div id="contact">
        <SiteFooter content={siteFooter} figma="7860:5612" />
      </div>
    </RobotProvider>
  );
};
