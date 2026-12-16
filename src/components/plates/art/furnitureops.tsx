import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * FurnitureOps — the last chair, two buyers.
 *
 * The whole system exists to answer one situation, so the plate draws
 * that situation: one item left, two buyers reaching for it at once,
 * and one of them retrying because the network said nothing. The retry
 * is dropped before it is queued. At the row lock one buyer gets the
 * chair and the other is told the truth. The audit row is written in
 * the same transaction.
 *
 * This is the queued path. The repository also has a direct route that
 * closes the same race with a compare-and-set instead of a lock, and
 * the plate says so in its footer rather than drawing one path and
 * implying it is the only one.
 *
 * Stages, in the scene's order:
 *   0 buy  1 idempotency  2 queue  3 worker  4 row lock (gate)  5 audit
 */

export function FurnitureopsArt() {
  return (
    <PlateSvg h={430}>
      <T x={16} y={20} k="legend">
        One chair left · stock 1
      </T>

      {/* ---- three requests, two buyers ---- */}
      <Box x={16} y={28} w={112} h={30} s={0}>
        <T x={72} y={47} anchor="middle">
          buyer A
        </T>
      </Box>
      <Box x={144} y={28} w={112} h={30} s={0}>
        <T x={200} y={47} anchor="middle">
          buyer B
        </T>
      </Box>
      <Box x={272} y={28} w={112} h={30} s={0} dashed>
        <T x={328} y={47} anchor="middle" tone="lo">
          B · retried
        </T>
      </Box>

      <Wire d="M72 58 V90" head={{ x: 72, y: 90, dir: "down" }} s={1} />
      <Wire d="M200 58 V90" head={{ x: 200, y: 90, dir: "down" }} s={1} />
      <Wire d="M328 58 V82" dashed tone="lo" s={1} />
      <T x={328} y={84} anchor="middle" tone="mark" s={1}>
        ×
      </T>

      {/* ---- idempotency ---- */}
      <Box x={16} y={90} w={368} h={30} s={1}>
        <T x={28} y={109} k="legend">
          Idempotency key · Redis
        </T>
        <T x={372} y={109} anchor="end" tone="lo">
          duplicate → no-op
        </T>
      </Box>

      {/* ---- the queue ---- */}
      <Wire d="M200 120 V144" head={{ x: 200, y: 144, dir: "down" }} s={2} />
      <Box x={16} y={144} w={368} h={36} s={2}>
        <T x={28} y={166} k="legend">
          Queue
        </T>
        <rect x={250} y={151} width={58} height={22} className="pl-box" />
        <T x={279} y={166} anchor="middle">
          A
        </T>
        <rect x={316} y={151} width={58} height={22} className="pl-box" />
        <T x={345} y={166} anchor="middle">
          B
        </T>
      </Box>
      <T x={16} y={196} tone="lo" s={2}>
        the request returns without touching stock
      </T>

      {/* ---- the worker ---- */}
      <Wire d="M200 180 V210" head={{ x: 200, y: 210, dir: "down" }} s={3} />
      <Box x={16} y={210} w={368} h={30} s={3}>
        <T x={28} y={229} k="legend">
          Worker
        </T>
        <T x={372} y={229} anchor="end" tone="lo">
          retry · circuit breaker · dead-letter queue
        </T>
      </Box>

      {/* ---- the lock ---- */}
      <Wire d="M200 240 V262" s={4} />
      <Gate x={200} y={272} r={10} s={4} />
      <T x={218} y={268} k="legend" tone="mark" s={4}>
        Row lock
      </T>
      <T x={218} y={284} s={4}>
        SELECT … FOR UPDATE
      </T>

      <Wire d="M190 272 H90 V306" head={{ x: 90, y: 306, dir: "down" }} tone="measured" s={4} />
      <Wire d="M200 282 V296 H310 V306" dashed tone="lo" s={4} />

      <Box x={16} y={306} w={148} h={42} s={4}>
        <T x={90} y={324} anchor="middle">
          A · gets the chair
        </T>
        <T x={90} y={340} anchor="middle" tone="measured">
          stock 1 → 0
        </T>
      </Box>
      <Box x={236} y={306} w={148} h={42} s={4} dashed>
        <T x={310} y={324} anchor="middle" tone="lo">
          B · refused
        </T>
        <T x={310} y={340} anchor="middle" tone="mark">
          insufficient stock
        </T>
      </Box>

      {/* ---- audit, same transaction ---- */}
      <Wire d="M90 348 V368" head={{ x: 90, y: 368, dir: "down" }} s={5} />
      <Box x={16} y={368} w={368} h={28} s={5}>
        <T x={28} y={386} k="legend">
          Audit · append-only
        </T>
        <T x={372} y={386} anchor="end" tone="lo">
          same transaction
        </T>
      </Box>

      <T x={16} y={418} k="legend">
        Queued path · direct route: compare-and-set
      </T>
    </PlateSvg>
  );
}
