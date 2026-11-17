"use client";

import { useSyncExternalStore } from "react";
import { THEME_CHROME, THEME_KEY } from "./themeScript";

/**
 * TWO PASSES OVER THE SAME GROUND.
 *
 *   night   the default. A dark observatory: the lattice is light, and
 *           light adds.
 *   day     the field notebook. Bone paper, graphite, and the lattice
 *           drawn as ink — which is a different drawing, not the same
 *           one with the colours swapped. See `LatticeScene`.
 *
 * THE ATTRIBUTE ON <html> IS THE STATE. There is no React context and
 * no provider: the inline script in the document head stamps
 * `data-theme` before the first paint from the stored choice, the
 * stylesheet reads it, and this module is only the two verbs — read
 * it, change it. A theme held in React state is a theme that is wrong
 * for one frame on every load, because React does not exist yet when
 * the first frame is painted.
 *
 * NIGHT IS THE DEFAULT EVEN ON A LIGHT-MODE MACHINE, deliberately. The
 * system preference says what a person wants from interfaces in
 * general; this page is one particular picture and was composed dark.
 * The choice is one press away, it is remembered, and it is never
 * made on the reader's behalf a second time.
 */

export type Theme = "night" | "day";

const KEY = THEME_KEY;
const EVENT = "gt-theme-change";
const CHROME: Record<Theme, string> = THEME_CHROME;

function read(): Theme {
  if (typeof document === "undefined") return "night";
  return document.documentElement.dataset.theme === "day" ? "day" : "night";
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

export function setTheme(next: Theme): void {
  const root = document.documentElement;
  // Colour transitions exist only for the length of the switch; see
  // the note beside `data-theme-shift` in globals.css.
  root.dataset.themeShift = "";
  window.setTimeout(() => delete root.dataset.themeShift, 700);
  if (next === "day") root.dataset.theme = "day";
  else delete root.dataset.theme;

  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // Storage can be unavailable — private mode, a locked-down
    // browser. The page still changes; it just will not remember.
  }

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", CHROME[next]);

  window.dispatchEvent(new Event(EVENT));
}

export function toggleTheme(): void {
  setTheme(read() === "day" ? "night" : "day");
}

/** The current pass. Night on the server, corrected on hydration. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "night");
}
