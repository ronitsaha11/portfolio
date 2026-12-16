import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * ChronicleDB — one record, from command to recovery.
 *
 * Three bands, top to bottom, in the order the stages run. A command
 * becomes events with time handed in rather than read. One event
 * becomes a record, and the byte layout drawn here is the real one from
 * `log/record.go`: a 28-byte header of offset, length, CRC32C, logical
 * time, schema and key length, then the key and the payload. Under it,
 * the one line that matters in a storage engine — the difference
 * between appended and promised.
 *
 * The bottom band is drawn, not measured: three segments, a compaction
 * leaving gaps where offsets used to be, a snapshot, a torn tail cut
 * back to the last valid record, and the replay that rebuilds state
 * from the snapshot forward.
 *
 * Stages, in the scene's order:
 *   0 command  1 decide  2 stamp  3 chain  4 frame  5 sync (gate)
 *   6 roll and compact  7 snapshot  8 recover  9 replay
 */

/** Header fields at 9px a byte, so the widths are the real proportions. */
const PX = 9;
const HEADER = [
  { name: "offset", bytes: 8, range: "0–7" },
  { name: "len", bytes: 4, range: "8–11" },
  { name: "crc32c", bytes: 4, range: "12–15", crc: true },
  { name: "time", bytes: 8, range: "16–23" },
  { name: "", bytes: 2, range: "24" },
  { name: "", bytes: 2, range: "26" },
];

const CYCLE = ["command", "decide", "stamp t", "chain"];

export function ChronicledbArt() {
  let x = 16;
  const fields = HEADER.map((f) => {
    const at = x;
    x += f.bytes * PX;
    return { ...f, x: at, w: f.bytes * PX };
  });
  const headerEnd = x;

  return (
    <PlateSvg h={420}>
      {/* ---- the cycle ---- */}
      <T x={16} y={20} k="legend">
        A command becomes events
      </T>
      {CYCLE.map((label, i) => (
        <g key={label}>
          <Box x={16 + i * 94} y={28} w={86} h={28} s={i}>
            <T x={59 + i * 94} y={46} anchor="middle">
              {label}
            </T>
          </Box>
          {i < 3 ? <Wire d={`M${102 + i * 94} 42 H${110 + i * 94}`} s={i + 1} /> : null}
        </g>
      ))}
      <T x={204} y={70} tone="lo" s={2}>
        time is injected — never read
      </T>

      {/* ---- one record ---- */}
      <T x={16} y={92} k="legend" s={4}>
        One record · 28-byte header
      </T>
      {fields.map((f) => (
        <Box key={f.range} x={f.x} y={100} w={f.w} h={30} s={4} tone={f.crc ? "mark" : "ink"}>
          {f.name ? (
            <T x={f.x + f.w / 2} y={119} anchor="middle" tone={f.crc ? "mark" : "ink"}>
              {f.name}
            </T>
          ) : null}
        </Box>
      ))}
      <Box x={headerEnd} y={100} w={52} h={30} s={4} dashed>
        <T x={headerEnd + 26} y={119} anchor="middle">
          key
        </T>
      </Box>
      <Box x={headerEnd + 52} y={100} w={384 - headerEnd - 52} h={30} s={4} dashed>
        <T x={(headerEnd + 52 + 384) / 2} y={119} anchor="middle">
          payload
        </T>
      </Box>
      {fields.map((f) => (
        <T key={`r-${f.range}`} x={f.x + 2} y={144} tone="lo" s={4}>
          {f.range}
        </T>
      ))}
      <T x={233} y={156} tone="lo" s={4}>
        schema · key len
      </T>

      {/* ---- appended is not promised ---- */}
      <Box x={16} y={172} w={150} h={30} s={5}>
        <T x={91} y={191} anchor="middle">
          appended · page cache
        </T>
      </Box>
      <Wire d="M166 187 H190" s={5} />
      <Gate x={200} y={187} s={5} />
      <Wire d="M210 187 H234" head={{ x: 234, y: 187, dir: "right" }} s={5} />
      <Box x={234} y={172} w={150} h={30} s={5} tone="measured">
        <T x={309} y={191} anchor="middle" tone="measured">
          synced · promised
        </T>
      </Box>
      <T x={200} y={220} anchor="middle" tone="lo" s={5}>
        sync · batch · os — decided once per append
      </T>

      {/* ---- segments ---- */}
      <T x={16} y={244} k="legend" s={6}>
        Segments
      </T>
      {[0, 1, 2].map((seg) => {
        const sx = 16 + seg * 124;
        const active = seg === 2;
        return (
          <g key={seg}>
            <Box x={sx} y={252} w={120} h={34} s={6} dashed={active}>
              <T x={sx + 4} y={300} tone="lo">
                {active ? "active" : "sealed"}
              </T>
            </Box>
            {Array.from({ length: 6 }, (_, c) => {
              const gap = seg === 1 && (c === 1 || c === 3);
              const torn = active && c === 5;
              if (gap) {
                return (
                  <rect
                    key={c}
                    x={sx + 6 + c * 18.5}
                    y={260}
                    width={14}
                    height={18}
                    className="pl-box pl-dashed pl-nofill"
                    data-span="6-9"
                    data-rest="on"
                  />
                );
              }
              if (torn) return null;
              return (
                <rect key={c} x={sx + 6 + c * 18.5} y={260} width={14} height={18} className="pl-cell" style={{ fillOpacity: 0.32 }} />
              );
            })}
          </g>
        );
      })}
      <T x={140} y={314} tone="lo" span="6-9" rest>
        compacted · offsets kept as gaps
      </T>

      {/* the torn tail, cut back */}
      <g data-span="8-9" data-rest="on">
        <rect x={264 + 5 * 18.5} y={260} width={14} height={18} className="pl-box pl-dashed pl-t-mark pl-nofill" />
        <path d={`M${262 + 5 * 18.5} 248 V292`} className="pl-wire pl-t-mark" />
      </g>
      <T x={384} y={330} anchor="end" tone="mark" span="8-9" rest>
        torn tail · truncated, reported
      </T>

      {/* the snapshot, and the replay from it */}
      <g data-s={7}>
        <path d="M184 252 V236" className="pl-wire pl-t-measured" />
        <path d="M184 236 L196 240 L184 244 Z" className="pl-gate" />
      </g>
      <T x={202} y={240} tone="measured" s={7}>
        snapshot · next offset
      </T>
      <Wire d="M184 286 V358 H210" head={{ x: 210, y: 358, dir: "right" }} tone="measured" s={9} />
      <Box x={210} y={344} w={174} h={28} s={9} tone="measured">
        <T x={297} y={362} anchor="middle" tone="measured">
          projection, rebuilt
        </T>
      </Box>

      <T x={16} y={392} k="legend">
        Header layout from log/record.go
      </T>
      <T x={16} y={408} k="legend">
        Recovery drawn as an illustration
      </T>
    </PlateSvg>
  );
}
