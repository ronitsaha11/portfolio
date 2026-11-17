"use client";

import { toggleTheme, useTheme } from "@/lib/theme";

/**
 * The pass selector.
 *
 * A survey is flown twice — once by day for what the ground looks
 * like, once by night for what it emits — and the control is drawn as
 * that: a disc with a terminator across it, which turns when the pass
 * changes. It is the same half-lit disc in both states, rotated, so
 * the icon is a picture of the thing it does rather than a sun that
 * turns into a moon.
 *
 * It is a real button with a real name, and the name says what a
 * press WILL do, not what the state is — "Switch to the day pass" is
 * an instruction a screen-reader user can act on; "Dark mode" is a
 * fact they then have to reason about.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "day" ? "night" : "day";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle ${className}`}
      aria-label={`Switch to the ${next} pass`}
      title={`Switch to the ${next} pass`}
    >
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path className="theme-toggle-lit" d="M10 2.75 A7.25 7.25 0 0 1 10 17.25 Z" fill="currentColor" />
      </svg>
    </button>
  );
}
