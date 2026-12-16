import type { Station } from "./types";

/**
 * A traverse is a surveyed sequence of stations, each measured from the
 * last. Dated from commit history — nothing here is rounded or implied.
 */
export const traverse: Station[] = [
  {
    date: "Aug 2024",
    title: "First commit",
    detail: "GitHub account opened. Start of the public record.",
    depth: 0,
  },
  {
    date: "Nov 2024",
    title: "A static page",
    detail:
      "CARCRAFTERS — HTML, CSS and vanilla JavaScript. Worth keeping in the record because the distance from here is the point.",
    depth: 0,
  },
  {
    date: "Apr 2026",
    title: "First architected system",
    detail:
      "HealthTrack. The jump from pages to architecture: Clean Architecture, Hilt, Room, WorkManager, Health Connect, 174 files.",
    depth: 2,
  },
  {
    date: "May 2026",
    title: "Working inside a running system",
    detail:
      "Stealth F.R.I.D.A.Y — a live dashboard and automation layer built around an existing local agent core.",
    depth: 2,
  },
  {
    date: "Jul 2026",
    title: "A codebase with other people in it",
    detail:
      "EcoShare, deployed. Then the same domain rebuilt alone in Spring Boot, and the IBM Node.js and Express certification.",
    depth: 3,
  },
  {
    date: "Jul 2026",
    title: "TerraMind AI",
    detail:
      "Five days and 90 commits to the first cut, sole author; 144 now, with ruff, mypy and pytest gating every push since August. Specification-first and phase-tracked.",
    depth: 4,
  },
  {
    date: "Aug 2026",
    title: "This site",
    detail:
      "Built in public. Its own source is linked in the colophon, and the build fails if a number here loses its sample.",
    depth: 3,
  },
  {
    date: "Aug–Dec 2026",
    title: "Cartograph",
    detail:
      "Six milestones inside a Rust architecture engine someone else started: the desktop app, blast radius, structural diff, the GitHub reviewer, the MCP server and the AI boundary — then the public documentation site and the pass that made every published figure traceable. The first codebase where the review was as much of the work as the code.",
    depth: 4,
  },
  {
    date: "Sep 2026",
    title: "PratiBimb",
    detail:
      "Smart India Hackathon, ISRO problem statement 26171. A two-person team with a frozen constitution, twenty-five security invariants and a spike protocol that pre-registers its accept criteria — including the one that invalidated our own test plan.",
    depth: 4,
  },
  {
    date: "Sep–Oct 2026",
    title: "Pull requests to other people's projects",
    detail:
      "Rocket.Chat, kubeflow's Python SDK and GeomScale's volesti — a setup-wizard fix, form autocomplete, documentation examples and a C++ refactor. All four are still open, not merged, and are listed here as exactly that.",
    depth: 2,
  },
  {
    date: "Sep–Nov 2026",
    title: "FurnitureOps",
    detail:
      "An inventory backend built around one race: the last item and two buyers. A row-locking database function, idempotency keys and a queue worker, deployed on Vercel — with the worker still run by hand.",
    depth: 3,
  },
  {
    date: "Oct–Nov 2026",
    title: "A prototype that runs, and says how far",
    detail:
      "PratiBimb through milestone M21: the extension, a local reasoner on loopback and the execution gate, end to end on one machine and measured there. Still synthetic pages only, still an unadopted visual detector — and the repository says both on its front page.",
    depth: 4,
  },
  {
    date: "Nov–Dec 2026",
    title: "ChronicleDB",
    detail:
      "A storage engine where determinism is the product: a thousand seeds to one digest on three platforms, a simulator that crashes the filesystem on purpose, and then real power cuts on ext4 and xfs — which found a hole in the log, and a crash the simulator could not express.",
    depth: 4,
  },
];
