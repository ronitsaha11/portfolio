import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * Stealth F.R.I.D.A.Y. — where the shared part ends and mine begins.
 *
 * The most important line on this plate is the kind of line. The agent
 * core is drawn dashed and in the attribution colour because it is a
 * shared codebase and not Ronit's; everything drawn solid is his. A
 * reader who takes away only the outline styles has the ownership
 * right, which is the claim that most needs to survive a glance.
 *
 * The dashboard's four fields are drawn as empty gauges on purpose.
 * They are the fields the real dashboard shows, and nothing is
 * connected to this page, so printing a value in any of them would be
 * a fake reading on a site whose one rule is that there are none.
 *
 * Stages, in the scene's order:
 *   0 agent core (shared)  1 state bridge (gate)  2 dashboard
 *   3 control API  4 automation tools
 */

/** A fixed trace, so the plate is the same on every build. */
const WAVE = Array.from({ length: 29 }, (_, i) => {
  const x = 16 + i * 4;
  const env = Math.sin((i / 28) * Math.PI);
  const y = 42 + Math.sin(i * 1.15) * 9 * env + Math.sin(i * 0.37) * 4 * env;
  return `${i ? "L" : "M"}${x} ${y.toFixed(1)}`;
}).join("");

const FIELDS = ["State", "Last command", "Active module", "Health"];

export function FridayArt() {
  return (
    <PlateSvg h={470}>
      <T x={16} y={22} k="legend">
        Voice in · processed on this machine
      </T>
      <path d={WAVE} className="pl-wire pl-t-mark" data-s={0} />

      {/* ---- shared ---- */}
      <Wire d="M72 58 V72" head={{ x: 72, y: 72, dir: "down" }} s={0} />
      <Box x={16} y={72} w={160} h={156} dashed tone="attributed" s={0}>
        <T x={26} y={90} k="legend" tone="attributed">
          Agent core · shared
        </T>
        {["wake listener", "planner", "executor"].map((label, i) => (
          <g key={label}>
            <rect x={28} y={102 + i * 40} width={136} height={26} className="pl-box pl-nofill" />
            <T x={96} y={119 + i * 40} anchor="middle">
              {label}
            </T>
          </g>
        ))}
      </Box>

      {/* ---- the bridge ---- */}
      <path d="M204 60 V330" className="pl-wire pl-dashed pl-t-lo" />
      <Wire d="M176 150 H196" s={1} />
      <Gate x={204} y={150} s={1} />
      <Wire d="M212 150 H232" head={{ x: 232, y: 150, dir: "right" }} s={1} />
      <T x={204} y={52} k="legend" anchor="middle" tone="mark" s={1}>
        State bridge
      </T>
      {/* a whole snapshot each time, never a delta */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={197 + i * 3}
          y={170 + i * 9}
          width={14}
          height={7}
          className="pl-box"
          data-s={1}
        />
      ))}

      {/* ---- mine ---- */}
      <Box x={232} y={72} w={152} h={156} s={2}>
        <T x={242} y={90} k="legend" tone="measured">
          Dashboard · mine
        </T>
        {FIELDS.map((f, i) => (
          <g key={f}>
            <T x={242} y={114 + i * 28} k="legend">
              {f}
            </T>
            <rect x={242} y={120 + i * 28} width={132} height={4} className="pl-gauge" />
          </g>
        ))}
      </Box>

      <Box x={232} y={244} w={152} h={86} s={3}>
        <T x={242} y={262} k="legend" tone="measured">
          Control API · mine
        </T>
        <T x={242} y={284}>
          start the agent
        </T>
        <T x={242} y={302}>
          read its status
        </T>
        <T x={242} y={320}>
          mint a session token
        </T>
      </Box>
      <Wire d="M232 287 H130 V228" head={{ x: 130, y: 228, dir: "up" }} s={3} />

      <Wire d="M60 228 V352" head={{ x: 60, y: 352, dir: "down" }} s={4} />
      <Box x={16} y={352} w={368} h={70} s={4}>
        <T x={26} y={370} k="legend" tone="measured">
          Automation tools · mine
        </T>
        {["browser", "network", "system"].map((label, i) => (
          <g key={label}>
            <rect x={28 + i * 118} y={382} width={108} height={26} className="pl-box pl-nofill" />
            <T x={82 + i * 118} y={399} anchor="middle">
              {label}
            </T>
          </g>
        ))}
      </Box>

      {/* ---- the key ---- */}
      <path d="M16 448 H44" className="pl-wire" />
      <T x={52} y={452} k="legend">
        Mine
      </T>
      <path d="M112 448 H140" className="pl-wire pl-dashed pl-t-attributed" />
      <T x={148} y={452} k="legend">
        Shared
      </T>
      <T x={384} y={452} k="legend" anchor="end">
        Illustration
      </T>
    </PlateSvg>
  );
}
