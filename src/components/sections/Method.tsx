"use client";

import { Chapter } from "@/components/layout/Chapter";
import { Stagger } from "@/components/primitives/Stagger";
import { principles } from "@/data/principles";

/**
 * The method, set as a manifesto rather than as four cards.
 *
 * A grid of equal boxes says "here are four features". These are not
 * features, they are positions, and a position is a sentence — so each
 * one is set as a line you could quote, at a size that makes it the
 * thing on the screen, with its numeral hung in the margin the way a
 * clause number is.
 *
 * THE RIGHT-HAND COLUMN IS THE POINT OF THE SECTION.
 *
 * Anybody can write "I record the results that go against me". What
 * makes it a claim rather than a mood is the file it points at, so the
 * proof is not a footer under the paragraph: it is a column of its
 * own, joined to its principle by a rule, and it is the only thing on
 * the row set in the accent. Principle on the left, evidence on the
 * right, and a line between them — which is the shape of the whole
 * site in one row.
 */
export function Method() {
  return (
    <Chapter
      id="method"
      station="10"
      title="Method"
      lede="Four principles, each with the artifact that proves it. These are not aspirations — every one is visible in a commit history someone else can read, and one of them is about recording the results that went against me."
    >
      <Stagger as="ol" className="method m-0 list-none p-0">
        {principles.map((p, i) => (
          <li key={p.id} data-cell="" className="method-row">
            <span aria-hidden="true" className="t-mono method-num">
              {String(i + 1).padStart(2, "0")}
            </span>

            <div className="method-claim">
              <h3 className="method-title">{p.title}</h3>
              <p className="method-body">{p.body}</p>
            </div>

            <div className="method-proof">
              <span className="t-legend method-proof-label">Proven by</span>
              <ul className="m-0 flex list-none flex-col p-0">
                {p.provenBy.map((x) => (
                  <li key={x.href}>
                    <a
                      href={x.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="method-proof-link"
                    >
                      <span className="t-mono">{x.label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </Stagger>
    </Chapter>
  );
}
