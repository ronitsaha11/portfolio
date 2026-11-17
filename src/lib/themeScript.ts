/**
 * The parts of the theme that the SERVER needs.
 *
 * Kept apart from `theme.ts` on purpose: that file is a client module,
 * and a value imported from a client module into a server component
 * arrives as a reference to it rather than as the value. The document
 * head needs the actual string.
 */

export const THEME_KEY = "gt-theme";

/** Kept in step with `--bg-0` in each pass, for the browser's chrome. */
export const THEME_CHROME = { night: "#0B0E0F", day: "#F1EDE4" } as const;

/**
 * Stamps the stored pass onto <html> before the first paint.
 *
 * Synchronous and tiny. Every failure — storage blocked, a browser
 * with no `localStorage` at all — leaves the default, which is the
 * night pass and is correct.
 *
 * BUILT WITH `join`, NOT WITH ADJACENT TEMPLATE LITERALS, AND NOT FOR
 * STYLE. Written as four template literals added together, the
 * production minifier folded them and dropped the two in the middle:
 * the page shipped `getItem('gt-themeif(m)…`, a syntax error in the
 * document head on every load. Nothing visible broke — the default
 * pass is the fallback for a failed script — which is exactly why it
 * took a test that reloads with a stored choice to find it.
 */
export const THEME_SCRIPT = [
  "try{if(localStorage.getItem('",
  THEME_KEY,
  "')==='day'){document.documentElement.dataset.theme='day';",
  "var m=document.querySelector('meta[name=\"theme-color\"]');",
  "if(m)m.setAttribute('content','",
  THEME_CHROME.day,
  "')}}catch(e){}",
].join("");
