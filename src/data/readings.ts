import type { Reading } from "./types";

const M = "2026-09-20";
/** Re-counted from the repository on this date. */
const M3 = "2026-12-17";
const GH = "https://github.com/ronitsaha11";

/**
 * The four readings in the Position section — the site's opening claim,
 * stated as measurements rather than adjectives.
 *
 * Two of the four are deliberately `attributed`. Most of the recent work
 * is shared, and an opening section that quietly counted team commits as
 * sole authorship would undercut the only thing this site is selling.
 */
export const positionReadings: Reading[] = [
  {
    id: "pos-depth",
    value: "475",
    label: "Files · one system · one author",
    detail:
      "TerraMind AI, built end to end alone: layered backend, job platform, model registry and a globe rendering engine. It was 562 files in August; a cleanup pass removed the rest.",
    confidence: "measured",
    samples: [
      { label: "ronitsaha11/TerramindAI", href: `${GH}/TerramindAI`, kind: "api", measuredAt: M3 },
      { label: "Contributors → one entry", href: `${GH}/TerramindAI/graphs/contributors`, kind: "api", measuredAt: M3 },
    ],
  },
  {
    id: "pos-langs",
    value: "6",
    label: "Languages shipped in production code",
    detail:
      "Python, TypeScript, Kotlin, Java, Rust and Go — each in a system that runs, not a tutorial.",
    confidence: "measured",
    samples: [
      { label: "TerramindAI · Python, TypeScript", href: `${GH}/TerramindAI`, kind: "code", measuredAt: M },
      { label: "HealthTrack · Kotlin", href: `${GH}/HealthTrack`, kind: "code", measuredAt: M },
      { label: "ecobites · Java, Spring Boot", href: `${GH}/ecobites-food-waste-management`, kind: "code", measuredAt: M },
      { label: "Cartograph · Rust", href: "https://github.com/Rexy-5097/cartograph/commits/main?author=ronitsaha11", kind: "commit", measuredAt: M },
      { label: "ChronicleDB · Go", href: `${GH}/ChronicleDB`, kind: "code", measuredAt: M3 },
    ],
  },
  {
    id: "pos-review",
    value: "107 / 251",
    label: "Merged pull requests · reviewed work",
    detail:
      "Across PratiBimb and Cartograph, the two systems built with other people. One hundred and seven of the merged pull requests on those repositories are mine — the rest are not, which is the point of showing the denominator.",
    confidence: "attributed",
    samples: [
      { label: "PratiBimb · merged PRs, mine", href: `${GH}/pratibimb/pulls?q=is%3Apr+is%3Amerged+author%3Aronitsaha11`, kind: "api", measuredAt: M3 },
      { label: "Cartograph · merged PRs, mine", href: "https://github.com/Rexy-5097/cartograph/pulls?q=is%3Apr+is%3Amerged+author%3Aronitsaha11", kind: "api", measuredAt: M3 },
    ],
  },
  {
    id: "pos-span",
    value: "25",
    label: "Months · static page to systems work",
    detail:
      "First commit November 2024 was a static HTML page. December 2026 is a deterministic storage engine verified under real power cuts, a Rust architecture engine and an on-device privacy pipeline that runs end to end.",
    confidence: "measured",
    samples: [
      { label: "CARCRAFTERS · Nov 2024", href: `${GH}/CARCRAFTERS/commits/main`, kind: "commit", measuredAt: M3 },
      { label: "ChronicleDB · Dec 2026", href: `${GH}/ChronicleDB/commits/main`, kind: "commit", measuredAt: M3 },
    ],
  },
];
