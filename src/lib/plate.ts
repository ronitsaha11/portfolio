/**
 * THE PLATE CONTROLLER.
 *
 * A plate is the drawn half of a case study: one diagram per system,
 * showing the thing the prose describes. This file is the whole of its
 * runtime, and it is deliberately tiny — one function that takes "which
 * stage is the reader on" and writes attributes. CSS does the rest.
 *
 * WHY THE DIAGRAM IS DRIVEN BY AN INDEX AND NOT BY A TIMELINE
 *
 * The case study already has one number — pin progress — and one cursor
 * derived from it, the stage the walk is on. The ladder is lit from
 * that cursor and so is the lattice. A diagram with its own clock would
 * be a third thing to keep in step with the other two, so it gets the
 * same integer and nothing else. Scroll back a stage and the picture
 * goes back a stage, because there is no playhead to be somewhere else.
 *
 * TWO MARKS, AND A DIAGRAM IS WRITTEN ENTIRELY IN THEM
 *
 *   data-s="3"        this part BELONGS TO stage 3. It is `past`,
 *                     `current` or `future` depending on the cursor.
 *   data-span="2-8"   this part EXISTS only while the cursor is inside
 *                     2..8 — a placeholder that has replaced a value, a
 *                     plan that has come back, an alarm that has been
 *                     thrown away.
 *
 * AT REST THE WHOLE SYSTEM IS DRAWN.
 *
 * `-1` means "no particular stage": every part at full strength, every
 * span marked `data-rest` showing. That is the state the server
 * renders, the state a reader with scripting off keeps, and the state
 * the diagram returns to outside the walk. A picture that needs a
 * script to be complete is a picture some readers never get.
 */

interface PlateParts {
  stages: { el: HTMLElement; at: number }[];
  spans: { el: HTMLElement; from: number; to: number; rest: boolean }[];
  /** The stepper under the drawing: one control per stage. */
  ticks: { el: HTMLElement; at: number }[];
  /** The caption for each stage, and for the whole system at -1. */
  caps: { el: HTMLElement; at: number }[];
  last: number;
}

const cache = new WeakMap<HTMLElement, PlateParts>();

function collect(root: HTMLElement): PlateParts {
  const stages = Array.from(root.querySelectorAll<HTMLElement>("[data-s]")).map((el) => ({
    el,
    at: Number(el.dataset.s),
  }));
  const spans = Array.from(root.querySelectorAll<HTMLElement>("[data-span]")).map((el) => {
    const [a, b] = (el.dataset.span ?? "0-0").split("-");
    return { el, from: Number(a), to: Number(b ?? a), rest: el.dataset.rest === "on" };
  });
  const indexed = (attr: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(`[data-${attr}]`)).map((el) => ({
      el,
      at: Number(el.dataset[attr]),
    }));
  return { stages, spans, ticks: indexed("tick"), caps: indexed("cap"), last: Number.NaN };
}

/** Light the plate for stage `active`, or for the whole system at -1. */
export function paintPlate(root: HTMLElement, active: number): void {
  let parts = cache.get(root);
  if (!parts) {
    parts = collect(root);
    cache.set(root, parts);
  }
  // A handful of attribute writes at a stage boundary, never per frame.
  if (parts.last === active) return;
  parts.last = active;

  root.dataset.active = String(active);

  for (const { el, at } of parts.stages) {
    el.dataset.on =
      active < 0 ? "rest" : at < active ? "past" : at === active ? "current" : "future";
  }
  for (const { el, from, to, rest } of parts.spans) {
    el.dataset.on = (active < 0 ? rest : active >= from && active <= to) ? "1" : "0";
  }
  for (const { el, at } of parts.ticks) {
    const on = at === active;
    el.dataset.on = on ? "current" : active >= 0 && at < active ? "past" : "future";
    // Only a real control has a pressed state; on a phone the ticks
    // are a readout and carry none.
    if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", on ? "true" : "false");
  }
  for (const { el, at } of parts.caps) {
    el.dataset.on = at === active ? "1" : "0";
  }
}

/** The stage a plate is currently showing, or -1 for the whole system. */
export function plateStage(root: HTMLElement): number {
  const v = Number(root.dataset.active);
  return Number.isFinite(v) ? v : -1;
}

/** Forget a plate's cached parts — its DOM is going away. */
export function releasePlate(root: HTMLElement): void {
  cache.delete(root);
}
