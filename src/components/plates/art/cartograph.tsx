import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * Cartograph — one relationship, followed all the way down.
 *
 * NOT AN ILLUSTRATION. Every name, file, line number, edge kind,
 * confidence and provenance below is the output of `cartograph trace
 * enqueueConnectionTest` on Apache Airflow at commit 9b43d6a, as
 * printed in the project's README. Nothing was invented to make the
 * picture work, which is the only honest way to draw a tool whose
 * whole claim is that it does not guess.
 *
 * What the drawing adds is the thing a terminal cannot show: that the
 * path crosses a boundary between languages with no shared symbol
 * table, and that each hop arrives carrying its own evidence.
 *
 * Stages, in the scene's order:
 *   0 source  1 symbol graph  2 canonical route  3 HTTP boundary
 *   4 handler  5 ORM model  6 table
 */

export function CartographArt() {
  return (
    <PlateSvg h={486}>
      {/* ---- TypeScript ---- */}
      <Box x={16} y={24} w={368} h={52} s={0}>
        <T x={28} y={46} k="label">
          enqueueConnectionTest
        </T>
        <T x={28} y={64} tone="lo">
          function · services.gen.ts:834
        </T>
        <T x={372} y={46} k="legend" anchor="end">
          TypeScript
        </T>
      </Box>
      <T x={28} y={94} tone="lo" s={1}>
        symbols · imports · call sites — observed syntax only
      </T>

      {/* ---- the canonical route both sides are reduced to ---- */}
      <Box x={16} y={106} w={368} h={28} s={2}>
        <T x={28} y={124}>
          POST /api/v2/connections/enqueue-test
        </T>
        <T x={372} y={124} k="legend" anchor="end">
          Route
        </T>
      </Box>

      {/* ---- the cross-language join ---- */}
      <Wire d="M40 134 V192" head={{ x: 40, y: 192, dir: "down" }} s={3} />
      <path d="M16 162 H384" className="pl-wire pl-dashed pl-t-lo" data-s={3} />
      <Gate x={40} y={162} s={3} />
      <T x={60} y={154} k="label" tone="mark" s={3}>
        HTTP-CALL
      </T>
      <T x={60} y={180} s={3}>
        confidence 0.98 · route-matcher
      </T>
      <T x={372} y={154} k="legend" anchor="end" s={3}>
        Language boundary
      </T>

      {/* ---- Python ---- */}
      <Box x={16} y={192} w={368} h={52} s={4}>
        <T x={28} y={214} k="label">
          enqueue_connection_test
        </T>
        <T x={28} y={232} tone="lo">
          function · connections.py:383
        </T>
        <T x={372} y={214} k="legend" anchor="end">
          Python
        </T>
      </Box>

      <Wire d="M40 244 V292" head={{ x: 40, y: 292, dir: "down" }} s={5} />
      <T x={60} y={263} k="label" tone="mark" s={5}>
        ORM-ACCESS
      </T>
      <T x={60} y={281} s={5}>
        confidence 0.80 · orm-resolution
      </T>

      <Box x={16} y={292} w={368} h={52} s={5}>
        <T x={28} y={314} k="label">
          ConnectionTestRequest
        </T>
        <T x={28} y={332} tone="lo">
          class · connection_test.py:82
        </T>
        <T x={372} y={314} k="legend" anchor="end">
          ORM model
        </T>
      </Box>

      <Wire d="M40 344 V392" head={{ x: 40, y: 392, dir: "down" }} s={6} />
      <T x={60} y={363} k="label" tone="mark" s={6}>
        QUERIES
      </T>
      <T x={60} y={381} s={6}>
        confidence 0.80 · orm-resolution
      </T>

      {/* ---- data ---- */}
      <Box x={16} y={392} w={368} h={40} s={6} tone="measured">
        <T x={28} y={417} k="label">
          connection_test_request
        </T>
        <T x={372} y={417} k="legend" anchor="end">
          Table
        </T>
      </Box>

      <T x={16} y={456} k="legend">
        Real output · cartograph trace
      </T>
      <T x={16} y={474} k="legend">
        Apache Airflow at commit 9b43d6a
      </T>
    </PlateSvg>
  );
}
