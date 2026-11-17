import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * EcoShare — one listing, exactly one claim.
 *
 * The system is a marketplace with a short clock on it, and the only
 * rule that really matters is the one drawn at the centre: when two
 * organisations reach for the same surplus, one of them is told yes
 * and the other is told no. Everything above the gate is supply
 * arriving; everything below it is who got it.
 *
 * This is a four-person codebase and eight of its fifty commits are
 * Ronit's, so the plate marks which parts those were rather than
 * leaving the whole flow to be read as his. The reservation logic at
 * the centre is deliberately NOT marked: it is the invariant the
 * system holds, and he did not write it.
 *
 * Stages, in the scene's order:
 *   0 kitchen  1 listing  2 reservation (gate)  3 NGO  4 deployed
 */

export function EcoshareArt() {
  return (
    <PlateSvg h={470}>
      <T x={16} y={22} k="legend">
        Surplus · a few hours of usable life
      </T>

      {/* ---- supply ---- */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Box x={16 + i * 130} y={34} w={108} h={32} s={0}>
            <T x={70 + i * 130} y={54} anchor="middle">
              kitchen
            </T>
          </Box>
          <Wire d={`M${70 + i * 130} 66 V84 H200`} s={0} />
        </g>
      ))}
      <Wire d="M200 84 V102" head={{ x: 200, y: 102, dir: "down" }} s={1} />

      {/* ---- the listing ---- */}
      <Box x={84} y={102} w={232} h={88} s={1}>
        <T x={96} y={120} k="legend" tone="measured">
          Listing · mine
        </T>
        <T x={96} y={142}>
          the Food model
        </T>
        <T x={96} y={160}>
          shared types
        </T>
        <T x={96} y={178}>
          request validators
        </T>
      </Box>

      {/* ---- the gate ---- */}
      <Wire d="M200 190 V214" s={2} />
      <Gate x={200} y={224} r={10} s={2} />
      <T x={218} y={220} k="legend" tone="mark" s={2}>
        Reservation
      </T>
      <T x={218} y={238} s={2}>
        exactly one claim
      </T>

      {/* one party is told yes */}
      <Wire d="M190 224 H110 V266" head={{ x: 110, y: 266, dir: "down" }} tone="measured" s={2} />
      {/* and the other is told no */}
      <Wire d="M200 234 V250 H290 V266" dashed tone="lo" s={2} />
      <T x={290} y={256} anchor="middle" tone="mark" s={2}>
        ×
      </T>

      <Box x={40} y={266} w={140} h={40} s={3}>
        <T x={110} y={284} anchor="middle">
          NGO
        </T>
        <T x={110} y={299} anchor="middle" tone="measured">
          claimed
        </T>
      </Box>
      <Box x={220} y={266} w={140} h={40} dashed s={3}>
        <T x={290} y={284} anchor="middle" tone="lo">
          NGO
        </T>
        <T x={290} y={299} anchor="middle" tone="lo">
          refused
        </T>
      </Box>

      <Wire d="M110 306 V326" head={{ x: 110, y: 326, dir: "down" }} s={3} />
      <Box x={40} y={326} w={320} h={40} s={3}>
        <T x={52} y={344} k="legend" tone="measured">
          NGO dashboard · mine
        </T>
        <T x={52} y={358} tone="lo">
          and the frontend API service behind it
        </T>
      </Box>

      <Wire d="M200 366 V384" s={4} />
      <Box x={40} y={384} w={320} h={40} s={4}>
        <T x={52} y={402} k="legend" tone="measured">
          Deployed · mine
        </T>
        <T x={52} y={416} tone="lo">
          the SPA routing config that got it live
        </T>
      </Box>

      <T x={16} y={452} k="legend">
        8 of 50 commits are mine
      </T>
      <T x={384} y={452} k="legend" anchor="end">
        Illustration
      </T>
    </PlateSvg>
  );
}
