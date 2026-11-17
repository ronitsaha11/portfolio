import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * TerraMind — a request going down, and a raster coming back as shape.
 *
 * Two halves, because the system has two jobs. The top is the backend
 * the scene's stages describe: a request descends through an API that
 * holds no logic, services that own no persistence, and a unit of work
 * that makes nine repositories commit or roll back as one. The bottom
 * is what all of that is for — a tile becomes a mask, and a mask
 * becomes geometry a database can hold.
 *
 * THE TILE IS DRAWN, NOT MEASURED, and the plate says so on its face.
 * The cell values are a fixed pattern chosen to give the outline
 * something to trace; they are not a satellite scene and no statistic
 * is printed against them. The one formula on the plate is the
 * definition of NDVI, which is arithmetic rather than a result.
 *
 * The outline, though, is computed here from the mask exactly the way
 * polygonisation works: an edge is drawn wherever a cell inside the
 * class meets a cell outside it. Change the mask and the polygon
 * follows, because nobody typed the polygon.
 *
 * Stages, in the scene's order:
 *   0 API  1 services  2 unit of work (gate)  3 job platform
 *   4 inference  5 geospatial
 */

const CELL = 18;
const GX = 16;
const GY = 290;

/** 1 = inside the segmented class. Fixed, so every build draws the same tile. */
const MASK = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 1, 1, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 1, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

/** A per-cell tone for the raw tile, so it reads as imagery and not as a table. */
function shade(r: number, c: number): number {
  const v = Math.sin(r * 1.7 + c * 0.9) * 0.5 + Math.cos(r * 0.6 - c * 1.3) * 0.5;
  return 0.1 + ((v + 1) / 2) * 0.22;
}

function inside(r: number, c: number): boolean {
  return MASK[r]?.[c] === 1;
}

/** Every edge between a cell in the class and one outside it. */
function outline(): string {
  const d: string[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (!inside(r, c)) continue;
      const x = GX + c * CELL;
      const y = GY + r * CELL;
      if (!inside(r - 1, c)) d.push(`M${x} ${y}h${CELL}`);
      if (!inside(r + 1, c)) d.push(`M${x} ${y + CELL}h${CELL}`);
      if (!inside(r, c - 1)) d.push(`M${x} ${y}v${CELL}`);
      if (!inside(r, c + 1)) d.push(`M${x + CELL} ${y}v${CELL}`);
    }
  }
  return d.join("");
}

export function TerramindArt() {
  return (
    <PlateSvg h={486}>
      <T x={16} y={22} k="legend">
        A request, descending
      </T>

      {/* ---- the backend ---- */}
      <Box x={16} y={34} w={368} h={30} s={0}>
        <T x={28} y={53} k="label">
          API
        </T>
        <T x={372} y={53} anchor="end" tone="lo">
          versioned routers · no business logic
        </T>
      </Box>
      <Wire d="M40 64 V74" s={1} />
      <Box x={16} y={74} w={368} h={30} s={1}>
        <T x={28} y={93} k="label">
          Services
        </T>
        <T x={372} y={93} anchor="end" tone="lo">
          orchestration · no persistence
        </T>
      </Box>
      <Wire d="M40 104 V114" s={2} />
      <Box x={16} y={114} w={368} h={52} s={2}>
        <Gate x={30} y={133} r={6} />
        <T x={44} y={137} k="label">
          Unit of Work
        </T>
        <T x={372} y={137} anchor="end" tone="lo">
          9 repositories · 1 session
        </T>
        <T x={44} y={156} tone="measured">
          commit
        </T>
        <T x={100} y={156} tone="lo">
          or
        </T>
        <T x={122} y={156} tone="mark">
          rollback
        </T>
        <T x={372} y={156} anchor="end" tone="lo">
          as one
        </T>
      </Box>

      {/* ---- a job is a row, not a hope ---- */}
      <T x={16} y={192} k="legend" s={3}>
        Job · a row in the database
      </T>
      {["queued", "running", "done"].map((label, i) => (
        <g key={label}>
          <Box x={16 + i * 128} y={202} w={112} h={28} s={3}>
            <T x={72 + i * 128} y={220} anchor="middle" tone={i === 2 ? "measured" : "ink"}>
              {label}
            </T>
          </Box>
          {i < 2 ? (
            <Wire
              d={`M${128 + i * 128} 216 H${144 + i * 128}`}
              head={{ x: 144 + i * 128, y: 216, dir: "right" }}
              s={3}
            />
          ) : null}
        </g>
      ))}

      {/* ---- the tile ---- */}
      <T x={16} y={272} k="legend">
        Tile → mask → geometry
      </T>
      <g>
        {MASK.map((row, r) =>
          row.map((_, c) => (
            <rect
              key={`${r}-${c}`}
              x={GX + c * CELL}
              y={GY + r * CELL}
              width={CELL - 1}
              height={CELL - 1}
              className="pl-cell"
              style={{ fillOpacity: shade(r, c) }}
            />
          )),
        )}
      </g>
      {/* inference: the class is found */}
      <g data-span="4-5" data-rest="on">
        {MASK.map((row, r) =>
          row.map((v, c) =>
            v ? (
              <rect
                key={`${r}-${c}`}
                x={GX + c * CELL}
                y={GY + r * CELL}
                width={CELL - 1}
                height={CELL - 1}
                className="pl-cell-on"
              />
            ) : null,
          ),
        )}
      </g>
      {/* geospatial: the mask becomes a polygon */}
      <path d={outline()} className="pl-trace" data-span="5-5" data-rest="on" />

      <T x={184} y={304} k="legend" s={4}>
        Inference
      </T>
      <T x={184} y={322} s={4}>
        a provider registry —
      </T>
      <T x={184} y={338} s={4}>
        a second model is a
      </T>
      <T x={184} y={354} s={4}>
        registration, not a rewrite
      </T>

      <T x={184} y={384} k="legend" s={5}>
        Geospatial
      </T>
      <T x={184} y={402} s={5}>
        mask → polygon → PostGIS
      </T>
      <T x={184} y={420} s={5}>
        NDVI = (NIR − Red) / (NIR + Red)
      </T>
      <T x={184} y={436} s={5} tone="lo">
        zonal statistics per polygon
      </T>

      <T x={16} y={470} k="legend">
        Illustration · not satellite output
      </T>
    </PlateSvg>
  );
}
