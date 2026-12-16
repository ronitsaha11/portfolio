"use client";

import { useEffect, useRef } from "react";
import { utils } from "animejs";
import { Chapter } from "@/components/layout/Chapter";
import { Stagger } from "@/components/primitives/Stagger";
import { ElevationBar } from "@/components/primitives/ElevationBar";
import { linkRange, watchRect } from "@/lib/motion";
import { useMotionPrefs } from "@/components/providers/MotionPrefsProvider";
import { traverse } from "@/data/traverse";

/**
 * A traverse is a surveyed sequence of stations, each measured from the
 * last. The slope is the argument: a static HTML page to a Rust
 * analysis engine and a privacy pipeline that runs is the most
 * persuasive fact on this site, and it is the one that needs no
 * adjectives.
 *
 * THE PROFILE IS THE SECTION'S ONE DRAWING, AND IT IS THE DATA.
 *
 * Every station already carries a depth — the step up in complexity it
 * represented. Plotted in order, those depths are an elevation
 * profile: flat for a long time, then a climb. Nobody drew that line.
 * It is `traverse.map(s => s.depth)`, so adding a station extends it
 * and it cannot flatter a record it was not given.
 *
 * It is spaced by ORDER, not by date, and the plate says so. Spaced by
 * date the first two stations would sit alone at the left with a year
 * and a half of nothing after them, and the drawing would be about the
 * gap rather than about the climb.
 *
 * The spine beside the list draws as you descend it — progress-linked
 * rather than triggered, because the line is measuring the reader's
 * own position: stop scrolling and it stops, scroll back and it
 * retreats.
 *
 * Structure note: the spine lives OUTSIDE the <ol>, and every child of
 * the <ol> is an <li>. A decorative span inside a list breaks its
 * semantics, and assistive tech then reports the wrong item count or
 * drops the list role entirely.
 */

const PW = 1000;
const PH = 224;
const PAD_X = 36;
const BASE = 168;
const STEP = 30;

/** "Aug–Dec 2026" → "Aug 2026"; a single date is left alone. */
function tick(date: string): string {
  const [start = date] = date.split("–");
  const year = date.match(/\d{4}$/)?.[0];
  return year && !/\d{4}$/.test(start) ? `${start} ${year}` : start;
}

function Profile() {
  const n = traverse.length;
  const x = (i: number) => PAD_X + (i * (PW - PAD_X * 2)) / Math.max(1, n - 1);
  const y = (d: number) => BASE - d * STEP;

  const line = traverse.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(s.depth)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)} ${BASE + 12} L${x(0).toFixed(1)} ${BASE + 12} Z`;

  return (
    <figure className="trav-profile">
      <svg viewBox={`0 0 ${PW} ${PH}`} aria-hidden="true" focusable="false" className="trav-svg">
        {/* the elevation bands, as contour rules */}
        {[0, 1, 2, 3, 4].map((d) => (
          <g key={d}>
            <path d={`M${PAD_X} ${y(d)} H${PW - PAD_X}`} className="trav-contour" />
            <rect x={0} y={y(d) - 2} width={14} height={4} style={{ fill: `var(--el-${d})` }} />
          </g>
        ))}
        <path d={area} className="trav-area" />
        <path d={line} className="trav-line" />
        {traverse.map((s, i) => (
          <g key={`${s.date}-${s.title}`}>
            <path d={`M${x(i).toFixed(1)} ${y(s.depth)} V${BASE + 12}`} className="trav-drop" />
            <rect
              x={x(i) - 4}
              y={y(s.depth) - 4}
              width={8}
              height={8}
              className="trav-mark"
              style={{ fill: `var(--el-${s.depth})` }}
            />
            {/* The tick carries where the station STARTS — "Aug–Dec 2026"
                reads as "Aug 2026" — and alternate ticks drop to a second
                row. Twelve full ranges side by side ran into each other;
                the full range is in the list directly below. */}
            <text x={x(i)} y={BASE + 30 + (i % 2) * 13} textAnchor="middle" className="trav-date">
              {tick(s.date)}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="t-legend trav-caption">
        Elevation is the step up in complexity at each station · spaced by order, not by date
      </figcaption>
    </figure>
  );
}

export function Traverse() {
  const ref = useRef<HTMLDivElement>(null);
  const { animate: allowed } = useMotionPrefs();

  useEffect(() => {
    const root = ref.current;
    if (!root || !allowed) return;
    const spine = root.querySelector<HTMLElement>("[data-spine]");
    if (!spine) return;

    utils.set(spine, { scaleY: 0 });

    // The list's own height, cached by the engine and refreshed on
    // resize, so the two thresholds below are exact rather than a
    // guess at how tall a traverse happens to be. Nothing in the
    // callback reads layout.
    const box = watchRect(root);

    const release = linkRange(root, "cover", (p, frame) => {
      const h = box.rect.height;
      const vh = frame.viewport;
      const total = h + vh;
      // Starts when the first station is 85% up the viewport, finishes
      // when the last one has reached the middle — so the line is
      // drawn by the reader and is full before they leave the section.
      const a = (0.15 * vh) / total;
      const b = (h + 0.45 * vh) / total;
      const k = Math.min(1, Math.max(0, (p - a) / Math.max(0.0001, b - a)));
      spine.style.transform = `scaleY(${k.toFixed(4)})`;
    });

    return () => {
      release();
      box.release();
      utils.set(spine, { scaleY: 1 });
    };
  }, [allowed]);

  return (
    <Chapter
      id="traverse"
      station="13"
      title="Traverse"
      lede="Dated from commit history. The elevation bands encode the step up in complexity at each station, not how much time passed between them."
    >
      <Profile />

      <div ref={ref} className="relative">
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 h-full w-[1.5px]"
          style={{ background: "var(--line)" }}
        />
        <span
          data-spine=""
          aria-hidden="true"
          className="absolute top-0 left-0 h-full w-[1.5px] origin-top"
          style={{ background: "var(--mark)" }}
        />

        <Stagger as="ol" className="trav-list relative m-0 list-none p-0">
          {traverse.map((station) => (
            <li
              key={`${station.date}-${station.title}`}
              data-cell=""
              className="trav-station relative pl-7"
            >
              <span
                aria-hidden="true"
                className="absolute top-[0.55rem] left-[-5px] block h-2 w-2"
                style={{
                  background: `var(--el-${station.depth})`,
                  boxShadow: "0 0 0 3px var(--bg-0)",
                }}
              />
              <span className="trav-when">
                <span className="t-legend" style={{ color: "var(--ink-lo)" }}>
                  {station.date}
                </span>
                <ElevationBar
                  depth={station.depth}
                  orientation="horizontal"
                  className="max-w-[52px]"
                />
              </span>
              <span className="trav-what">
                <span
                  className="block font-[family-name:var(--font-display)] text-[1.12rem] font-bold"
                  style={{ fontVariationSettings: '"wdth" 100', color: "var(--ink-hi)" }}
                >
                  {station.title}
                </span>
                <span
                  className="measure mt-1 block text-[0.93rem]"
                  style={{ color: "var(--ink-md)" }}
                >
                  {station.detail}
                </span>
              </span>
            </li>
          ))}
        </Stagger>
      </div>
    </Chapter>
  );
}
