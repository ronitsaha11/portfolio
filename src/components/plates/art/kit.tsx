import type { ReactNode } from "react";

/**
 * The drawing kit every plate is made from.
 *
 * One hand for every diagram. A plate that invents its own box, its own
 * arrow and its own label size is a plate from a different site, so
 * the vocabulary is fixed here and a diagram is only an arrangement of
 * it: a `Box` is a part of a system, a `Wire` is something passing
 * between two parts, a `Gate` is a boundary that can refuse, and the
 * three text roles are the page's own three typefaces.
 *
 * Nothing in here carries a colour. Every stroke and fill is a class
 * resolved against the design tokens in `globals.css`, which is what
 * lets the same drawing sit on the night ground and on the field
 * notebook without a second copy of it.
 *
 * The coordinate space is 400 wide. That is narrow on purpose: at a
 * phone's width the drawing is scaled by about 0.85, and the smallest
 * text in it was sized so that it is still legible there rather than
 * sized for a monitor and shrunk.
 */

export const PLATE_W = 400;

type Tone = "ink" | "mark" | "measured" | "attributed" | "lo";

const toneClass: Record<Tone, string> = {
  ink: "",
  mark: " pl-t-mark",
  measured: " pl-t-measured",
  attributed: " pl-t-attributed",
  lo: " pl-t-lo",
};

interface Staged {
  /** The stage this part belongs to. */
  s?: number;
  /** "a-b": the stages this part exists during. */
  span?: string;
  /** Whether a spanned part shows when no stage is selected. */
  rest?: boolean;
  /** Arrives a beat after its stage begins. */
  late?: boolean;
}

function staged({ s, span, rest, late }: Staged) {
  return {
    "data-s": s,
    "data-span": span,
    "data-rest": span && rest ? "on" : undefined,
    "data-late": late ? "" : undefined,
  };
}

export function Box({
  x,
  y,
  w,
  h,
  dashed,
  tone = "ink",
  fill = true,
  children,
  ...st
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  dashed?: boolean;
  tone?: Tone;
  fill?: boolean;
  children?: ReactNode;
} & Staged) {
  return (
    <g {...staged(st)} className="pl-part">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        className={`pl-box${dashed ? " pl-dashed" : ""}${fill ? "" : " pl-nofill"}${toneClass[tone]}`}
      />
      {children}
    </g>
  );
}

export function T({
  x,
  y,
  k = "mono",
  tone = "ink",
  anchor,
  children,
  ...st
}: {
  x: number;
  y: number;
  /** legend: wide caps. mono: data. label: a name. */
  k?: "legend" | "mono" | "label";
  tone?: Tone;
  anchor?: "middle" | "end";
  children: ReactNode;
} & Staged) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={`pl-${k}${toneClass[tone]}`} {...staged(st)}>
      {children}
    </text>
  );
}

/** A path something travels along. `head` puts an arrow at its end. */
export function Wire({
  d,
  head,
  dashed,
  tone = "ink",
  ...st
}: {
  d: string;
  /** Arrowhead: where it points and where its tip is. */
  head?: { x: number; y: number; dir: "up" | "down" | "left" | "right" };
  dashed?: boolean;
  tone?: Tone;
} & Staged) {
  const a = 4;
  let tip = "";
  if (head) {
    const { x, y, dir } = head;
    tip =
      dir === "right"
        ? `M${x - a} ${y - a} L${x} ${y} L${x - a} ${y + a}`
        : dir === "left"
          ? `M${x + a} ${y - a} L${x} ${y} L${x + a} ${y + a}`
          : dir === "down"
            ? `M${x - a} ${y - a} L${x} ${y} L${x + a} ${y - a}`
            : `M${x - a} ${y + a} L${x} ${y} L${x + a} ${y + a}`;
  }
  return (
    <g {...staged(st)} className="pl-part">
      <path d={d} className={`pl-wire${dashed ? " pl-dashed" : ""}${toneClass[tone]}`} />
      {tip ? <path d={tip} className={`pl-wire${toneClass[tone]}`} /> : null}
    </g>
  );
}

/** A boundary that can say no. Drawn as the same diamond the ladder uses. */
export function Gate({ x, y, r = 8, ...st }: { x: number; y: number; r?: number } & Staged) {
  return (
    <path
      d={`M${x} ${y - r} L${x + r} ${y} L${x} ${y + r} L${x - r} ${y} Z`}
      className="pl-gate"
      {...staged(st)}
    />
  );
}

/** The frame every plate shares: its size and nothing else. */
export function PlateSvg({ h, children }: { h: number; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${PLATE_W} ${h}`}
      className="pl-svg"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      {children}
    </svg>
  );
}
