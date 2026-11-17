import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * PratiBimb — what is allowed to leave.
 *
 * The one idea the project turns on is that a value can be useful to a
 * planner without being known to it. So the picture is two cards with
 * the same three rows: what the person sees on the left of the gate,
 * and what the reasoner is handed on the right of it. Read the rows
 * across and the argument is made — the shape survives, the content
 * does not.
 *
 * The three sample rows are the repository README's own example,
 * character for character. They are masked there too.
 *
 * Stages, in the scene's order:
 *   0 observe  1 perceive  2 sanitize  3 verify (egress gate)
 *   4 reason   5 plan      6 validate  7 refresh
 *   8 re-hydrate  9 act  10 verify result  11 repeat or ask
 */

const ROWS = [
  { label: "Applicant", value: "Rajesh Kumar", token: "<PII:NAME:1>" },
  { label: "Aadhaar", value: "XXXX XXXX XXXX", token: "<PII:AADHAAR:1>" },
  { label: "Mobile", value: "+91 XXXXXXXXXX", token: "<PII:PHONE:1>" },
];

export function PratibimbArt() {
  return (
    <PlateSvg h={470}>
      <T x={16} y={22} k="legend">
        On the device
      </T>
      <T x={384} y={22} k="legend" anchor="end">
        Reasoner
      </T>

      {/* The boundary. Everything to the right of it is untrusted with
          respect to anything personal. */}
      <path d="M284 32 V356" className="pl-wire pl-dashed pl-t-lo" />

      {/* ---- the page ---- */}
      <Box x={16} y={36} w={252} h={104} s={0}>
        <T x={26} y={54} k="legend">
          The page
        </T>
        {ROWS.map((r, i) => (
          <g key={r.label}>
            <T x={26} y={78 + i * 22} tone="lo">
              {r.label}
            </T>
            <T x={112} y={78 + i * 22}>
              {r.value}
            </T>
          </g>
        ))}
      </Box>
      {/* perceive: every value is found and typed, on the device */}
      {ROWS.map((r, i) => (
        <rect
          key={r.label}
          x={106}
          y={66 + i * 22}
          width={152}
          height={17}
          className="pl-detect"
          data-span="1-11"
          data-rest="on"
        />
      ))}
      <T x={258} y={54} anchor="end" tone="measured" span="10-11">
        ✓ result verified
      </T>

      {/* ---- the handoff ---- */}
      <Wire d="M142 140 V170" head={{ x: 142, y: 170, dir: "down" }} s={2} />
      <Box x={16} y={170} w={252} h={104} s={2}>
        <T x={26} y={188} k="legend">
          Handoff · what may leave
        </T>
        {ROWS.map((r, i) => (
          <g key={r.label}>
            <T x={26} y={212 + i * 22} tone="lo">
              {r.label}
            </T>
            <T x={112} y={212 + i * 22} tone="measured">
              {r.token}
            </T>
          </g>
        ))}
      </Box>

      {/* ---- egress gate ---- */}
      <Wire d="M268 222 H276" s={3} />
      <Gate x={284} y={222} s={3} />
      <T x={284} y={246} k="legend" anchor="middle" tone="mark" s={3}>
        Gate
      </T>
      <Wire d="M292 222 H304" head={{ x: 304, y: 222, dir: "right" }} s={4} />

      {/* ---- the reasoner: structure, never content ---- */}
      <Box x={304} y={170} w={80} h={104} dashed s={4}>
        <T x={312} y={188} k="legend">
          Sees
        </T>
        <T x={312} y={210}>
          role
        </T>
        <T x={312} y={228}>
          type
        </T>
        <T x={312} y={246}>
          position
        </T>
        <T x={312} y={264} tone="lo">
          no value
        </T>
      </Box>

      {/* ---- the plan comes back, and is not trusted ---- */}
      <Wire d="M344 274 V298" head={{ x: 344, y: 298, dir: "down" }} s={5} />
      <Box x={304} y={298} w={80} h={30} s={5}>
        <T x={344} y={317} anchor="middle">
          plan · JSON
        </T>
      </Box>
      <Wire d="M304 313 H292" s={6} />
      <Gate x={284} y={313} s={6} />
      <Wire d="M276 313 H268" head={{ x: 268, y: 313, dir: "left" }} s={7} />

      <Box x={176} y={298} w={92} h={30} s={7}>
        <T x={222} y={317} anchor="middle">
          refresh
        </T>
      </Box>
      <Wire d="M176 313 H160" head={{ x: 160, y: 313, dir: "left" }} s={8} />
      <Box x={16} y={298} w={144} h={30} s={8}>
        <T x={88} y={317} anchor="middle">
          vault · re-hydrate
        </T>
      </Box>

      {/* act: the real value goes back into the page, and only there */}
      <Wire d="M16 313 H7 V88 H16" head={{ x: 16, y: 88, dir: "right" }} s={9} />

      <T x={16} y={352} k="legend" s={11}>
        ↻ Repeat, or stop and ask the person
      </T>

      {/* ---- the two rules the whole pipeline exists to hold ---- */}
      <path d="M16 372 H384" className="pl-wire pl-t-lo" />
      <T x={16} y={394} k="legend" tone="mark">
        Invariant
      </T>
      <T x={16} y={414}>
        Nothing crosses the wire until VERIFY passes.
      </T>
      <T x={16} y={432}>
        Nothing executes until VALIDATE and REFRESH pass.
      </T>
      <T x={16} y={458} k="legend">
        Sample rows · from the repository README
      </T>
    </PlateSvg>
  );
}
