import type { Scene } from "../types";

/**
 * ChronicleDB.
 *
 * Every figure below is from a committed decision note or a committed
 * results file in the repository, and every link is pinned to the
 * commit those files were read at. The project's own discipline is
 * that a claim names the command that verifies it; the readings here
 * name the note that records the run.
 *
 * What is deliberately NOT claimed: any durability property that
 * depends on write ordering (not verified, and the repository says so),
 * anything about multiple writers or nodes (out of scope in v0), and
 * the `sync` throughput as a durability number (it is measured on a
 * virtualised disk, which the comparison note itself points out).
 */

const REPO = "https://github.com/ronitsaha11/ChronicleDB";
const SHA = "ea1b6339b72d1bea9c410672d3ef595fbe53bc18";
const BLOB = `${REPO}/blob/${SHA}`;
const TREE = `${REPO}/tree/${SHA}`;
const M = "2026-12-17";

export const chronicledb: Scene = {
  slug: "chronicledb",
  sceneNumber: 2,
  name: "ChronicleDB",
  subtitle: "A deterministic event store, verified under real power cuts",
  category: "Storage · Simulation",
  tier: "flagship",

  oneLiner:
    "An embedded Go engine that stores immutable events, replays them deterministically and recovers state across crashes and power loss — where every bug the simulator finds reproduces from a single integer seed.",

  status:
    "v0, tagged v0.2.0, single writer on a single node. Milestones M0 to M5 and the power-loss gate are each recorded in a decision note with the command that reproduces them. The public surface carries no stability promise yet.",

  problem:
    "A storage engine is judged by what it does on the worst day: a crash mid-write, a torn tail, a flipped bit, a power cut between a write and its fsync. Those days are rare, timing-dependent and almost impossible to reproduce — the bug that loses data shows up once, in production, and then never again on a developer's machine. Testing a log by running it more is testing the days that do not matter.",

  invariant:
    "Determinism is the product. The core and the log never import a clock, a random source, the OS or the network — a CI script fails the build if they do — so every run is a function of its seed, and a failure found once can be replayed forever.",

  approach:
    "The engine is a library inside the caller's process: a command is validated, a decider turns it into events, an injected clock stamps logical time, a hash chain advances over the same canonical bytes that go to disk, and the events are appended to a segmented log as 28-byte-header records with CRC32C framing. Durability is decided once per append — sync, batch or OS — and snapshots record a projection with the next unread offset, written by temp file, rename and directory sync. Everything that touches the world is injected, so in tests the world is a simulator: a virtual clock, a SplitMix64 source and a crashable POSIX-modelled filesystem that injects crashes, torn writes, short writes, fsync failures, bit flips and backwards clock jumps. A failing run is minimised to the shortest seed that still fails and committed to a regression corpus, and a replay debugger can step, scrub and diff it against the same seed with no faults.",

  hardPart: {
    title: "The simulator was optimistic, and only a real disk could say how",
    body:
      "After four milestones of simulated crashes, the log was cut off from real power on ext4: a loop device opened with direct I/O, background writeback made lazy so more was at risk, the writer killed and the block device snapshotted immediately, with a control round that had to fail. The first twenty cuts passed — because 64 MiB segments meant a short run never rolled. With small segments the very first cut failed: a durable record was gone from the middle of the log, with records on both sides of it. Rolling in OS mode sealed a segment without syncing it, and Sync only ever touched the active one. Simulation had missed it for two reasons, and the second is the one worth keeping. The workload had only ever run in one durability mode; and the simulated filesystem brought a crashed file back short and clean, while real ext4 brings it back longer than its contents with zeros in the gap. The bug was in the log. The blind spot was in the model. Both were fixed, and the model now has the crash shape it was missing.",
  },

  limitation:
    "Single writer, single node: replication and consensus are deferred, and delivery is at-least-once, so projections must be idempotent. Write reordering is not verified — every write in the power-cut tests reaches the device in the order it was issued, which real controllers do not promise. The `sync` throughput figures are measured on a containerised Linux disk that is about ten times cheaper per fsync than the macOS host, so they compare the two systems and say nothing about absolute durability cost. Kafka reads small records three to four times faster. The authoritative test run is Linux-only.",

  ownership: "Sole author. All 48 commits, from the first scaffold on 9 November to the v0.2.0 tag.",

  stack: [
    "Go 1.24",
    "CRC32C",
    "Deterministic simulation",
    "SplitMix64",
    "ext4 · xfs power cuts",
    "Docker",
    "Taskfile",
    "Apache Kafka (comparison only)",
  ],

  layers: [
    {
      id: "core",
      name: "Core",
      role: "The command → validate → event → projection cycle, the per-step hash chain and the canonical encoding. Imports no clock, no randomness, no OS.",
      modules: ["core/cycle.go", "core/chain.go", "core/event.go"],
      depth: 4,
    },
    {
      id: "log",
      name: "Log",
      role: "Segments, CRC32C record framing, the sparse index, readers, consumer-group commits, snapshots, compaction and torn-tail recovery.",
      modules: ["log/log.go", "log/record.go", "log/recovery.go"],
      depth: 3,
    },
    {
      id: "runtime",
      name: "Runtime",
      role: "The production filesystem adapter: real files and directory sync behind the same interface the simulator implements.",
      modules: ["runtime/fs.go"],
      depth: 2,
    },
    {
      id: "sim",
      name: "Simulator",
      role: "A virtual clock, a seeded source, deterministic IDs and a crashable filesystem with three crash shapes — clean, extended with zeros, and torn.",
      modules: ["sim/fs.go", "sim/deps.go"],
      depth: 1,
    },
    {
      id: "devtools",
      name: "Harness and replay",
      role: "The fault harness, the invariant checker, the seed minimiser, and the replay debugger that steps, scrubs and diffs a failing seed.",
      modules: [
        "internal/devtools/harness/run.go",
        "internal/devtools/harness/fault.go",
        "internal/devtools/harness/replay.go",
      ],
      depth: 0,
    },
  ],

  signature: {
    formation: "ledger",
    ramp: 2,
    nodes: 144,
    stages: [
      { id: "command", label: "Command", note: "A command arrives and is validated before anything is written." },
      { id: "decide", label: "Decide", note: "The decider turns it into events. It cannot read a clock — it is never handed one." },
      { id: "stamp", label: "Stamp", note: "The cycle stamps logical time from the injected clock, so time is an input, not a side effect." },
      { id: "chain", label: "Chain", note: "A hash chain advances over the canonical encoding — the same bytes that will be on disk." },
      { id: "frame", label: "Frame", note: "Each event becomes a record: a 28-byte header and a CRC32C, appended to the active segment." },
      {
        id: "sync",
        label: "Sync",
        note: "The durability gate. Decided once per append — sync, batch or OS. Only what has been synced is promised to survive.",
        boundary: true,
      },
      { id: "compact", label: "Roll and compact", note: "Segments roll; compaction keeps the newest record per key and leaves the dropped offsets as gaps." },
      { id: "snapshot", label: "Snapshot", note: "A projection and the next unread offset, written by temp file, rename and directory sync." },
      { id: "recover", label: "Recover", note: "On open the tail is scanned. A torn or corrupt tail is truncated and reported, never silently kept." },
      { id: "replay", label: "Replay", note: "The newest snapshot, then a reader at its offset folds the rest into an idempotent projection." },
    ],
  },

  readings: [
    {
      id: "cdb-commits",
      value: "48",
      label: "Commits · sole author",
      detail: "Every commit from the scaffold on 9 November 2026 to the v0.2.0 tag. One contributor.",
      confidence: "measured",
      samples: [
        { label: "Contributors — one entry", href: `${REPO}/graphs/contributors`, kind: "api", measuredAt: M },
        { label: "Commit history", href: `${REPO}/commits/main`, kind: "commit", measuredAt: M },
      ],
    },
    {
      id: "cdb-digest",
      value: "1,000 → 1",
      label: "Seeds → one digest · three platforms",
      detail:
        "A thousand seeds of a 500-command ledger workload fold into a single chain digest, identical on darwin/arm64, linux/arm64 and linux/amd64. 534,626 events folded.",
      confidence: "measured",
      samples: [
        { label: "M1 — the deterministic core", href: `${BLOB}/docs/decisions/m1-deterministic-core.md`, kind: "doc", measuredAt: M },
        { label: "scripts/check-determinism.sh", href: `${BLOB}/scripts/check-determinism.sh`, kind: "code", measuredAt: M },
      ],
    },
    {
      id: "cdb-kafka",
      value: "1.35×",
      label: "Against Kafka · sync mode",
      detail:
        "Both waiting on the same fsync, one record at a time. The first run said 3.2× — wrong, in ChronicleDB's favour, because one fsync per batched append was being compared with one per record. The corrected figure is the published one.",
      confidence: "measured",
      samples: [
        { label: "M5 — the Kafka comparison", href: `${BLOB}/docs/decisions/m5-kafka-comparison.md`, kind: "doc", measuredAt: M },
        { label: "bench/compare.txt", href: `${BLOB}/bench/compare.txt`, kind: "code", measuredAt: M },
      ],
    },
    {
      id: "cdb-powercut",
      value: "2",
      label: "Bugs found by real power cuts",
      detail:
        "A hole in the middle of the log after a roll, then a damaged sealed segment left behind by the first fix — and with them a crash shape the simulator had no way to express. Neither bug was findable by simulation as it stood.",
      confidence: "measured",
      samples: [{ label: "Power loss, finally measured", href: `${BLOB}/docs/decisions/power-loss.md`, kind: "doc", measuredAt: M }],
    },
    {
      id: "cdb-seeds",
      value: "10",
      label: "Regression seeds in the corpus",
      detail: "Each one a minimised failure, replayable from its seed alone, and linked from the note that explains it.",
      confidence: "measured",
      samples: [
        { label: "seeds/", href: `${TREE}/seeds`, kind: "code", measuredAt: M },
        { label: "docs/adopting.md — the five behaviours", href: `${BLOB}/docs/adopting.md`, kind: "doc", measuredAt: M },
      ],
    },
  ],

  decisions: [
    {
      id: "cdb-adr-imports",
      title: "Enforce determinism by what a package may import",
      context:
        "Every guarantee the project makes rests on a run being a pure function of its seed. One call to the wall clock or the global random source anywhere in the core breaks that silently, and the failure it causes may not appear for weeks.",
      options: [
        { option: "Rely on review and convention", rejected: true, reason: "The mistake is one innocent-looking line, and it does not fail any test until a seed stops reproducing." },
        { option: "Wrap time and randomness in helpers and ask people to use them", rejected: true, reason: "Nothing stops the direct import; the helper is only a suggestion." },
        { option: "Fail CI if core or log import time, math/rand, os, net or crypto/rand", rejected: false, reason: "The rule is mechanical, so it holds without anybody remembering it." },
      ],
      decision:
        "The world is injected — a Clock, a Source, an ID generator, a scheduler and a filesystem interface — and `scripts/check-determinism.sh` rejects any forbidden import in the deterministic packages.",
      consequence:
        "Production code has to be handed its dependencies, which is more ceremony. In return the same code runs against a real disk or a simulated one, and a thousand seeds produce one digest on three platforms.",
    },
    {
      id: "cdb-adr-protocol",
      title: "Write the comparison protocol before the backend exists",
      context:
        "Benchmarks against a well-known system are easy to make flattering by accident: a different batch size, a different durability setting, a warm cache on one side.",
      options: [
        { option: "Run both systems and report what comes out", rejected: true, reason: "There is nothing to check the numbers against, so a mismatch in setup goes unseen." },
        { option: "Skip the comparison and publish standalone numbers", rejected: true, reason: "Standalone throughput says nothing about whether the design choices were good ones." },
        { option: "Fix the protocol and the predictions in advance, then score them", rejected: false, reason: "A written equivalence gives the implementation something to be checked against." },
      ],
      decision:
        "M5's protocol and four predictions were committed before the Kafka backend was written. When the first run showed a 3.2× win in sync mode, the protocol's wording was checked against the code and found not to match: one fsync per batched append was being compared with one per record.",
      consequence:
        "The published figure is 1.35×, and one of the four predictions is recorded as wrong and backwards. Kafka winning small-record reads is in the same table as ChronicleDB winning appends.",
    },
    {
      id: "cdb-adr-powercut",
      title: "Cut real power instead of trusting the simulator",
      context:
        "Killing a process is not a power cut: the page cache survives SIGKILL, so bytes appended without fsync are still readable afterwards. The simulator models power loss, but a model is only as good as the crash shapes it knows about.",
      options: [
        { option: "Treat simulated crashes as sufficient", rejected: true, reason: "The simulator can only fail in ways it was told about." },
        { option: "Kill the process and reopen the log", rejected: true, reason: "Measures a crash the page cache survives — not the one the log has to survive." },
        { option: "Power-cut a real ext4 and xfs filesystem, with a control round that must fail", rejected: false, reason: "The only test whose answer is what a real disk actually kept." },
      ],
      decision:
        "`task verify:powercut` runs the log on a direct-I/O loop device with lazy writeback, kills the writer, snapshots the block device and remounts it — under both ext4 and xfs.",
      consequence:
        "It found a hole in the middle of the log that four milestones of simulation had missed, and showed that the simulator's crash model was missing the shape real ext4 produces. Both are fixed; write reordering remains unverified and is stated as such.",
    },
  ],

  links: [
    { label: "REPOSITORY", href: REPO },
    { label: "DOCUMENTATION", href: `${BLOB}/docs/adopting.md` },
    { label: "BENCHMARK", href: `${BLOB}/docs/decisions/m5-kafka-comparison.md` },
    { label: "ROADMAP", href: `${BLOB}/docs/roadmap.md` },
  ],

  year: "2026",
  confidence: "measured",
};
