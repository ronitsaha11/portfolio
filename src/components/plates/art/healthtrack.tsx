import { Box, Gate, PlateSvg, T, Wire } from "./kit";

/**
 * HealthTrack — what a reboot does to a schedule.
 *
 * A reminder app is easy to draw as a phone with a notification on it,
 * and that drawing would say nothing. The engineering is the part
 * nobody sees: Android discards every pending alarm when the device
 * restarts, so a schedule that lives only in the alarm manager is a
 * schedule that silently stops existing.
 *
 * So the plate is a time axis with a reboot through the middle of it.
 * The alarms after the line are drawn twice — once as the hollow marks
 * the OS threw away, and once as the solid marks recomputed from Room,
 * which arrive a beat later because that is the order it happens in.
 * The recovery is a full recomputation and not a diff, and the caption
 * under the axis says why: the thing you would diff against is a
 * belief that is no longer true.
 *
 * Stages, in the scene's order:
 *   0 presentation  1 domain  2 scheduling (gate)  3 data
 *   4 after a reboot
 */

const AXIS_Y = 356;
const REBOOT_X = 196;
const BEFORE = [56, 128];
const AFTER = [252, 320];

function Pin({ x, hollow }: { x: number; hollow?: boolean }) {
  return (
    <g>
      <path d={`M${x} ${AXIS_Y} V${AXIS_Y - 26}`} className={hollow ? "pl-wire pl-dashed pl-t-lo" : "pl-wire"} />
      <circle
        cx={x}
        cy={AXIS_Y - 31}
        r={5}
        className={hollow ? "pl-pin pl-pin-lost" : "pl-pin"}
      />
    </g>
  );
}

export function HealthtrackArt() {
  return (
    <PlateSvg h={470}>
      <T x={16} y={22} k="legend">
        Four layers, one direction
      </T>

      <Box x={16} y={34} w={368} h={30} s={0}>
        <T x={28} y={53} k="label">
          Presentation
        </T>
        <T x={372} y={53} anchor="end" tone="lo">
          Compose · no scheduling logic
        </T>
      </Box>
      <Wire d="M40 64 V74" s={1} />
      <Box x={16} y={74} w={368} h={30} s={1}>
        <T x={28} y={93} k="label">
          Domain
        </T>
        <T x={372} y={93} anchor="end" tone="lo">
          state machine · no Android imports
        </T>
      </Box>
      <Wire d="M40 104 V114" s={2} />
      <Box x={16} y={114} w={368} h={48} s={2}>
        <Gate x={30} y={132} r={6} />
        <T x={44} y={136} k="label">
          Scheduling
        </T>
        <T x={372} y={136} anchor="end" tone="lo">
          receivers enqueue, never work
        </T>
        <T x={44} y={153}>
          AlarmManager → receiver → WorkManager
        </T>
      </Box>
      <Wire d="M40 162 V172" s={3} />
      <Box x={16} y={172} w={368} h={30} s={3} tone="measured">
        <T x={28} y={191} k="label">
          Data
        </T>
        <T x={372} y={191} anchor="end" tone="lo">
          Room · the source of truth
        </T>
      </Box>

      {/* ---- the time axis ---- */}
      <T x={16} y={244} k="legend">
        Pending alarms, over time
      </T>
      <path d={`M16 ${AXIS_Y} H384`} className="pl-wire" />
      {[16, 108, 200, 292, 384].map((x) => (
        <path key={x} d={`M${x} ${AXIS_Y} v5`} className="pl-wire pl-t-lo" />
      ))}

      {BEFORE.map((x) => (
        <Pin key={x} x={x} />
      ))}

      {/* the schedule as it was believed to be */}
      <g data-span="0-3">
        {AFTER.map((x) => (
          <Pin key={x} x={x} />
        ))}
      </g>

      {/* ---- the reboot ---- */}
      <g data-span="4-4" data-rest="on">
        <path d={`M${REBOOT_X} 262 V${AXIS_Y + 12}`} className="pl-wire pl-dashed pl-t-mark" />
        <T x={REBOOT_X} y={256} k="legend" anchor="middle" tone="mark">
          Reboot
        </T>
        {/* what the OS threw away */}
        {AFTER.map((x) => (
          <Pin key={x} x={x} hollow />
        ))}
      </g>

      {/* what is rebuilt, from the only thing that survived */}
      <g data-span="4-4" data-rest="on" data-late="">
        <path
          d={`M330 202 C330 250 ${AFTER[1]! + 14} 268 ${AFTER[1]! + 14} 300`}
          className="pl-wire pl-t-measured"
        />
        {AFTER.map((x) => (
          <g key={x}>
            <path d={`M${x + 14} ${AXIS_Y} V${AXIS_Y - 40}`} className="pl-wire pl-t-measured" />
            <circle cx={x + 14} cy={AXIS_Y - 45} r={5} className="pl-pin pl-pin-new" />
          </g>
        ))}
        <T x={384} y={292} anchor="end" tone="measured">
          recomputed from Room
        </T>
      </g>

      <T x={16} y={392} span="4-4" rest>
        Android discards every pending alarm on restart.
      </T>
      <T x={16} y={410} span="4-4" rest>
        The worker rebuilds the whole schedule, not a diff —
      </T>
      <T x={16} y={428} span="4-4" rest tone="lo">
        the thing to diff against is no longer true.
      </T>

      <T x={16} y={456} k="legend">
        Illustration · not a device trace
      </T>
    </PlateSvg>
  );
}
