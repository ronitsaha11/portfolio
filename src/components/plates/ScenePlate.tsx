"use client";

import { useCallback, useEffect, useRef, type ReactElement } from "react";
import { paintPlate, plateStage, releasePlate } from "@/lib/plate";
import type { Scene } from "@/data/types";
import { PratibimbArt } from "./art/pratibimb";
import { ChronicledbArt } from "./art/chronicledb";
import { FurnitureopsArt } from "./art/furnitureops";
import { CartographArt } from "./art/cartograph";
import { TerramindArt } from "./art/terramind";
import { FridayArt } from "./art/friday";
import { HealthtrackArt } from "./art/healthtrack";
import { EcoshareArt } from "./art/ecoshare";

/**
 * THE PLATE — the drawn half of a case study.
 *
 * One drawing per system, and none of them is a card with a logo on
 * it. Each one shows the single thing its project is actually about: a
 * value becoming a placeholder, a call crossing a language boundary, a
 * raster becoming a polygon, the line between shared code and mine, a
 * schedule surviving a reboot, a listing with exactly one claim.
 *
 * ONE COMPONENT, MOUNTED TWICE, AND ONLY ONE IS EVER DISPLAYED.
 *
 *   dock     beside the acts, inside the pinned frame, on a viewport
 *            wide enough to hold both. The reader's scroll drives it:
 *            the stage the walk is on is the stage the drawing lights.
 *   inline   after the case study, in ordinary flow, everywhere else —
 *            a phone, a reader with reduced motion, a page with
 *            scripting off. There the reader drives it by hand.
 *
 * A phone does not get the desktop drawing made smaller. It gets the
 * same drawing at a size it was drawn for, with controls sized for a
 * thumb, in the place a phone has room for it. Which of the two is
 * shown is decided in CSS, so nothing is measured and nothing mounts
 * late; the hidden one is `display: none`, which also takes it out of
 * the accessibility tree, so nothing is ever announced twice.
 *
 * WHAT IS REAL AND WHAT IS DRAWN IS PRINTED ON THE PLATE.
 *
 * Cartograph's trace is the tool's own output and says so. The others
 * are illustrations of a documented architecture and say that. None of
 * them is connected to anything, and none shows a number that was not
 * counted somewhere a reader can go and look.
 */

interface PlateMeta {
  /** What the drawing is a picture of, in a few words. */
  title: string;
  /** Shown when no stage is selected: how to read the whole thing. */
  note: string;
  /** The stage the hard part of the project lives at, if it has one. */
  hard?: number;
  /** Extra evidence for a stage, beyond the scene's own note. */
  detail?: Record<number, string>;
  Art: () => ReactElement;
}

export const PLATES: Record<string, PlateMeta> = {
  pratibimb: {
    title: "What is allowed to leave",
    note: "Read the two cards across the gate. The shape of every field survives the crossing; not one identifying character does.",
    hard: 3,
    Art: PratibimbArt,
  },
  chronicledb: {
    title: "One record, from command to recovery",
    note: "A command becomes events with time handed in. One event becomes a record — the real header layout — and crosses the line between appended and promised. Below, segments survive a crash and replay rebuilds the state.",
    hard: 8,
    detail: {
      3: "Bytes 16 onward of every record are exactly the canonical encoding the chain is hashed over, so storage and hashing use one representation.",
      5: "sync: one fsync per append · batch: every 1,024 records by default · os: only when a segment rolls — which, after the power-cut finding, it now always syncs.",
    },
    Art: ChronicledbArt,
  },
  furnitureops: {
    title: "The last chair, two buyers",
    note: "Two buyers reach for the last item and one of them retries. The retry is dropped before it is queued; at the row lock one buyer gets the chair and the other is told no.",
    hard: 4,
    Art: FurnitureopsArt,
  },
  cartograph: {
    title: "One relationship, all the way down",
    note: "A TypeScript function, an HTTP boundary, a Python handler, a SQLAlchemy model and a table — no shared symbol table, and every hop carries its own evidence.",
    hard: 3,
    detail: {
      3: "Evidence: POST /api/v2/connections/enqueue-test matched the route at connections.py:383 — exact HTTP method, every path segment static and equal.",
      5: "Evidence: ConnectionTestRequest(...) constructed in enqueue_connection_test at connections.py:427.",
      6: "Evidence: ConnectionTestRequest maps to the table connection_test_request.",
    },
    Art: CartographArt,
  },
  terramind: {
    title: "A request down, a raster back as shape",
    note: "Above, the backend a request descends through. Below, what it is for: a tile becomes a mask, and a mask becomes geometry a database can hold.",
    hard: 3,
    Art: TerramindArt,
  },
  "stealth-friday": {
    title: "Where shared ends and mine begins",
    note: "The outline is the claim. Dashed and amber is a shared codebase; solid is what I built around it.",
    hard: 1,
    Art: FridayArt,
  },
  healthtrack: {
    title: "What a reboot does to a schedule",
    note: "Four layers that only ever call downwards, and under them the reason they exist: the alarms after the line are the ones the OS threw away.",
    hard: 4,
    Art: HealthtrackArt,
  },
  ecoshare: {
    title: "One listing, exactly one claim",
    note: "Supply arrives at the top. At the gate, one organisation is told yes and the other is told no. The marked parts are the ones I wrote.",
    Art: EcoshareArt,
  },
};

export function ScenePlate({
  scene,
  mode,
  rootRef,
}: {
  scene: Scene;
  mode: "dock" | "inline";
  /** The stage hands scroll position to the docked plate through this. */
  rootRef?: (el: HTMLDivElement | null) => void;
}) {
  const meta = PLATES[scene.slug];
  const own = useRef<HTMLDivElement | null>(null);

  const setRoot = useCallback(
    (el: HTMLDivElement | null) => {
      own.current = el;
      rootRef?.(el);
    },
    [rootRef],
  );

  useEffect(() => {
    const root = own.current;
    if (!root) return;
    // The server rendered the whole system; say so in the attributes
    // too, so the first stage change has something to transition from.
    paintPlate(root, -1);
    return () => releasePlate(root);
  }, []);

  if (!meta) return null;

  const stages = scene.signature.stages;
  const last = stages.length - 1;

  /**
   * In the dock the scroll owns the plate, so a pointer only borrows
   * it: hover a stage to look at it, leave and the drawing goes back
   * to wherever the reader actually is. Inline there is no scroll to
   * go back to, so a press is a selection and it stays.
   */
  const show = (i: number) => {
    const root = own.current;
    if (root) paintPlate(root, i);
  };
  const restore = () => {
    const root = own.current;
    if (!root || mode !== "dock") return;
    paintPlate(root, Number(root.dataset.driven ?? -1));
  };
  const select = (i: number) => {
    const root = own.current;
    if (!root) return;
    const next = plateStage(root) === i ? -1 : i;
    root.dataset.driven = String(next);
    paintPlate(root, next);
  };
  const step = (dir: 1 | -1) => {
    const root = own.current;
    if (!root) return;
    const at = plateStage(root);
    const next = dir === 1 ? (at >= last ? -1 : at + 1) : at < 0 ? last : at - 1;
    root.dataset.driven = String(next);
    paintPlate(root, next);
  };

  const Art = meta.Art;

  return (
    <div
      ref={setRoot}
      className="pl"
      data-plate={scene.slug}
      data-mode={mode}
      data-active="-1"
    >
      <div className="pl-head">
        <span className="t-legend pl-kicker">
          Plate {String(scene.sceneNumber).padStart(2, "0")}
        </span>
        <span className="pl-title">{meta.title}</span>
      </div>

      <div className="pl-art">
        <Art />
      </div>

      {/* The stepper. One control per stage, in the system's own
          order, with the gates drawn as gates. */}
      <div className="pl-steps" role="group" aria-label={`${scene.name}: stages of the diagram`}>
        {mode === "inline" ? (
          <button type="button" className="pl-nav" onClick={() => step(-1)} aria-label="Previous stage">
            ←
          </button>
        ) : null}
        <div className="pl-ticks">
          {stages.map((st, i) =>
            mode === "dock" ? (
              <button
                key={st.id}
                type="button"
                className="pl-tick"
                data-tick={i}
                data-gate={st.boundary ? "" : undefined}
                aria-pressed="false"
                aria-label={`Stage ${i + 1} of ${stages.length}: ${st.label}`}
                onClick={() => select(i)}
                onPointerEnter={() => show(i)}
                onPointerLeave={restore}
                onFocus={() => show(i)}
                onBlur={restore}
              >
                <span aria-hidden="true" className="pl-tick-mark" />
              </button>
            ) : (
              // ON A PHONE THE TICKS ARE A READOUT, NOT TWELVE BUTTONS.
              // Twelve stages across a 390px screen is a row of targets
              // eighteen pixels wide — below the size a thumb can hit
              // and below what the accessibility audit allows. The two
              // arrows either side are the controls, at a full 44px;
              // this row only shows where in the system they have got to.
              <span
                key={st.id}
                className="pl-tick"
                data-tick={i}
                data-gate={st.boundary ? "" : undefined}
                aria-hidden="true"
              >
                <span className="pl-tick-mark" />
              </span>
            ),
          )}
        </div>
        {mode === "inline" ? (
          <button type="button" className="pl-nav" onClick={() => step(1)} aria-label="Next stage">
            →
          </button>
        ) : null}
      </div>

      {/* The caption. Every stage's text is in the DOM and one is
          shown; the words are the scene's own, so the drawing and the
          ladder cannot describe the same stage two different ways. */}
      <div className="pl-caps" aria-live={mode === "inline" ? "polite" : undefined}>
        <p className="pl-cap" data-cap={-1} data-on="1">
          <span className="t-legend pl-cap-label">The whole system</span>
          {meta.note}
        </p>
        {stages.map((st, i) => (
          <p key={st.id} className="pl-cap" data-cap={i} data-on="0">
            <span className="t-legend pl-cap-label">
              <span className="t-mono">{String(i + 1).padStart(2, "0")}</span> {st.label}
              {st.boundary ? " · gate" : ""}
            </span>
            {st.note}
            {meta.detail?.[i] ? <span className="pl-cap-detail">{meta.detail[i]}</span> : null}
          </p>
        ))}
      </div>
    </div>
  );
}
