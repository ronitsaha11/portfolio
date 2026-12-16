"use client";

import { Chapter } from "@/components/layout/Chapter";
import { Stagger } from "@/components/primitives/Stagger";
import { capabilities } from "@/data/capabilities";
import { registry } from "@/data/registry";

/**
 * The capability map. Every entry links to the file that proves it —
 * no percentage bars, no star ratings, no logo wall.
 *
 * WHERE EACH TOOL WAS USED IS READ OFF ITS OWN EVIDENCE LINK.
 *
 * A skills list answers "what do you know". The more useful question
 * is "where did you use it", and the answer was already in the data:
 * every entry's link points into a repository, so the repository is
 * the system it was used in. Nobody typed the tag beside an entry —
 * `systemOf` derives it from the href — which means an entry cannot
 * claim a system its evidence does not live in, and a new entry gets
 * its tag for free.
 *
 * The link-checking gate is what keeps this section honest. Seven of
 * these entries used to point at files that had never existed in the
 * repository they claimed; they were plausible paths someone had
 * written from memory, and nothing checked them until `verify:links`
 * requested every one and got a 404.
 */

const SYSTEMS: [needle: string, name: string][] = [
  ["/TerramindAI", "TerraMind"],
  ["/HealthTrack", "HealthTrack"],
  ["/EcoShare", "EcoShare"],
  ["/Stealth-FRIDAY", "F.R.I.D.A.Y"],
  ["/cartograph", "Cartograph"],
  ["/pratibimb", "PratiBimb"],
  ["/ecobites", "EcoBites"],
  ["/portfolio", "This site"],
  ["/ChronicleDB", "ChronicleDB"],
  ["/FurnitureOps", "FurnitureOps"],
];

function systemOf(href: string): string {
  return SYSTEMS.find(([needle]) => href.includes(needle))?.[1] ?? "";
}

export function Instruments() {
  // How many entries each system accounts for, in the order the systems
  // first appear — a tally of the evidence, not a ranking of anything.
  const tally = new Map<string, number>();
  for (const group of capabilities) {
    for (const item of group.items) {
      const sys = systemOf(item.href);
      if (sys) tally.set(sys, (tally.get(sys) ?? 0) + 1);
    }
  }

  return (
    <Chapter
      id="instruments"
      station="12"
      title="Instruments"
      lede={`${registry.capabilities} entries, and every one links to the file that proves it. Nothing appears here that isn't in code I wrote, and every link is requested on each build.`}
    >
      <dl className="instr-tally" aria-label="Entries by system">
        {[...tally.entries()].map(([name, n]) => (
          <div key={name} className="instr-tally-cell">
            <dt className="t-legend">{name}</dt>
            <dd className="t-mono">{n}</dd>
          </div>
        ))}
      </dl>

      <Stagger className="instr">
        {capabilities.map((group) => (
          <section key={group.group} data-cell="" className="instr-band" aria-label={group.group}>
            <header className="instr-band-head">
              <h3 className="instr-band-name">{group.group}</h3>
              <span className="t-mono instr-band-count">
                {String(group.items.length).padStart(2, "0")}
              </span>
            </header>

            <ul className="instr-items">
              {group.items.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="instr-item"
                  >
                    <span className="t-mono instr-item-name">{item.name}</span>
                    <span className="instr-item-note">{item.note}</span>
                    <span className="t-legend instr-item-sys">{systemOf(item.href)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Stagger>
    </Chapter>
  );
}
