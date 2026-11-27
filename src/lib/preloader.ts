// 📖 Docs: obsidian/frontend/components/common.md → "Preloader"

import { create } from "zustand";

/** sessionStorage key: QA scripts set it to skip the preloader. The site never does. */
export const PRELOADER_KEY = "leeward-skip-preloader";

/**
 * Runs before <body> is parsed and marks <html data-preloaded> when QA asked
 * to skip the preloader, so globals.css hides it before its first paint. A
 * plain string — no "use client" — for the server layout.
 */
export const PRELOADER_FLAG_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(PRELOADER_KEY)}))document.documentElement.setAttribute("data-preloaded","")}catch(e){}`;

/** The hero entrance waits for this: "На 100 … сразу стартует анимация hero". */
export const usePreloader = create<{ done: boolean; finish: () => void }>((set) => ({
  done: false,
  finish: () => set({ done: true }),
}));
