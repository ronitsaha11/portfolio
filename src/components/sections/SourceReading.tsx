"use client";

import type { ReactNode } from "react";
import { Chapter } from "@/components/layout/Chapter";
import { Reveal } from "@/components/primitives/Reveal";
import { Stagger } from "@/components/primitives/Stagger";
import { Legend } from "@/components/primitives/Legend";
import { LinkButton } from "@/components/primitives/Button";
import { terramindSource } from "@/data/scenes";

/**
 * Thirty seconds of a real file, annotated.
 *
 * This is the section no template portfolio has, because it requires
 * the code to actually be defensible — and it requires the excerpt to
 * match the file. An earlier version of this page did not: the line
 * numbers were written from memory and every one was wrong, the guard
 * clauses were missing, and it described seven repositories where the
 * file constructs nine. Anyone who followed the link could see it in
 * about four seconds. The lines below were read back out of the
 * committed file.
 *
 * THE HIGHLIGHTING IS A FEW LINES AND NOT A LIBRARY.
 *
 * A syntax highlighter is a parser, a grammar per language and a theme
 * — several hundred kilobytes to colour eleven lines of Python. What
 * the reader needs is to tell a keyword from a name at a glance, so
 * that is all this does: three classes of token, split by one
 * expression, rendered as ordinary spans. It never sets HTML from a
 * string, and anything it does not recognise is left exactly as it
 * was, so the text on the page is still the text in the file.
 *
 * ON A PHONE THE NOTE GOES UNDER ITS LINE, NOT BESIDE IT.
 *
 * Three columns do not fit in 390 pixels. Shrinking them gave a table
 * that scrolled sideways with a column of notes nobody could reach, so
 * below the tablet breakpoint each row is a line of code with its
 * annotation set beneath it — the same table, the same order, still a
 * table to a screen reader.
 */

const KEYWORDS = new Set([
  "class",
  "def",
  "async",
  "await",
  "if",
  "else",
  "return",
  "not",
  "is",
  "None",
  "True",
  "False",
  "self",
  "import",
  "from",
  "with",
  "try",
  "except",
  "raise",
]);

/** Split on identifiers and string literals; leave everything else alone. */
const TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_][A-Za-z0-9_]*)/g;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    const word = m[0];
    if (at > last) out.push(code.slice(last, at));
    const cls =
      word.startsWith('"') || word.startsWith("'")
        ? "src-str"
        : KEYWORDS.has(word)
          ? "src-kw"
          : /^[A-Z]/.test(word)
            ? "src-type"
            : "";
    out.push(
      cls ? (
        <span key={key++} className={cls}>
          {word}
        </span>
      ) : (
        word
      ),
    );
    last = at + word.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export function SourceReading() {
  return (
    <Chapter
      id="source"
      station="11"
      title="Reading the code"
      lede="One real file from TerraMind, with the reasoning attached. Nothing here is simplified for the page — the line numbers are the file's own, and the link goes to those lines at the commit they were read from."
    >
      <Reveal>
        <div className="plate src overflow-hidden">
          <div className="src-head">
            <span className="t-mono src-path">{terramindSource.path}</span>
            <Legend>Python · TerraMind AI · at {terramindSource.commit}</Legend>
          </div>

          <div className="src-scroll" data-instrument="">
            <Stagger as="table" className="src-table">
              <caption className="sr-only">
                Annotated source of the Unit of Work implementation
              </caption>
              {/* Real headers, visually hidden: the table is genuinely
                  tabular, and without them every cell is header-less. */}
              <thead className="sr-only">
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col">Source</th>
                  <th scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {terramindSource.lines.map((line) => (
                  <tr key={line.n} className="src-row" data-noted={line.note ? "" : undefined}>
                    <th scope="row" className="t-mono src-n">
                      {line.n}
                    </th>
                    <td className="t-mono src-code">{highlight(line.code)}</td>
                    <td className="src-note">
                      {line.note ? (
                        <span data-cell="" className="src-note-inner">
                          {line.note}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Stagger>
          </div>
        </div>
      </Reveal>

      <Reveal delay={60} className="mt-6">
        <LinkButton href={terramindSource.href} rank="ghost">
          Read the whole file
        </LinkButton>
      </Reveal>
    </Chapter>
  );
}
