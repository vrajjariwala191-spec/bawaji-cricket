import { FactTile } from "@/components/ui/hero-tiles";
import { PageHero } from "@/components/ui/page-hero";
import type { homeHero } from "@/data/mocks/home";

import { LiveOutputTile } from "./live-output-tile";

export interface HomeHeroProps {
  content: typeof homeHero;
}

/** 01 Hero — Figma 7890:5341. */
export const HomeHero = ({ content }: HomeHeroProps) => {
  const { facts } = content;
  const live = <LiveOutputTile label={content.live.label} />;
  return (
    <PageHero
      figma="7890:5341"
      titleId="home-title"
      title={content.title}
      lead={content.lead}
      photo={content.photo}
      tiles={{
        // 1440 · 7860:5338
        xl: [
          { k: 1, r: 0, kind: "page", content: <FactTile {...facts.parks} /> },
          { k: 4, r: 0, kind: "glass" },
          { k: 8, r: 0, kind: "glass" },
          { k: 11, r: 0, kind: "glass" },
          { k: 0, r: 1, kind: "page" },
          { k: 1, r: 1, kind: "glass" },
          { k: 3, r: 1, kind: "glass" },
          { k: 4, r: 1, kind: "page", content: <FactTile {...facts.homes} /> },
          { k: 5, r: 1, kind: "page" },
          { k: 7, r: 1, kind: "glass" },
          { k: 8, r: 1, kind: "page" },
          { k: 9, r: 1, kind: "glass" },
          { k: 11, r: 1, kind: "page", content: <FactTile {...facts.first} /> },
          { k: 6, r: 1, w: 2, kind: "live", content: live },
        ],
        // 1024 · 8005:5530
        lg: [
          { k: 1, r: 0, w: 2, kind: "page", content: <FactTile {...facts.parks} /> },
          { k: 4, r: 0, kind: "glass" },
          { k: 11, r: 0, kind: "glass" },
          { k: 0, r: 1, kind: "page" },
          { k: 1, r: 1, kind: "glass" },
          { k: 3, r: 1, kind: "glass" },
          { k: 4, r: 1, w: 2, kind: "page", content: <FactTile {...facts.homes} /> },
          { k: 9, r: 1, kind: "glass" },
          { k: 10, r: 1, w: 2, kind: "page", content: <FactTile {...facts.first} /> },
          { k: 6, r: 0, w: 3, h: 2, kind: "live", content: live },
        ],
        // 768 · 8010:5547
        md: [
          { k: 0, r: 0, w: 2, kind: "page", content: <FactTile {...facts.parks} /> },
          { k: 4, r: 0, kind: "page" },
          { k: 2, r: 1, w: 2, kind: "page", content: <FactTile {...facts.homes} /> },
          { k: 6, r: 1, w: 2, kind: "page", content: <FactTile {...facts.first} /> },
          { k: 4, r: 1, w: 2, kind: "live", content: live },
        ],
        // 390 · 8014:5608
        base: [
          { k: 0, r: 0, w: 2, kind: "page", content: <FactTile {...facts.parks} /> },
          { k: 3, r: 0, kind: "page" },
          { k: 1, r: 1, w: 2, kind: "page", content: <FactTile {...facts.homes} /> },
          { k: 2, r: 2, w: 2, kind: "page", content: <FactTile {...facts.first} /> },
          { k: 0, r: 2, w: 2, kind: "live", content: live },
        ],
      }}
    />
  );
};
