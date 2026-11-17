"use client";

import { Chapter } from "@/components/layout/Chapter";
import { Reveal } from "@/components/primitives/Reveal";
import { Stagger } from "@/components/primitives/Stagger";
import { site } from "@/data/site";
import { registry } from "@/data/registry";

/**
 * The page resolves here.
 *
 * Everything above this point is evidence. This is the one section
 * that asks for something, so it is set the way the hero is set: one
 * line at display size, and under it the one action that matters,
 * large enough that nobody has to look for it. The address IS the
 * call to action — it is selectable, copyable and a link, which is
 * three more things than a button labelled "Contact" manages.
 *
 * No contact form. Forms lose messages, need a backend this site does
 * not otherwise have, and give the visitor no receipt. An address they
 * can copy is strictly better for both sides.
 *
 * The lattice behind this section is the `converge` formation: every
 * node on the page drawn into one helix. The hero opened on a sphere
 * of separate stations; this is the same set of nodes, resolved.
 */

const external = (href: string) =>
  /^https?:\/\//i.test(href) || /\.pdf($|[?#])/i.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

export function Contact() {
  const channels = [
    { label: "GitHub", value: site.githubHandle, href: site.github },
    { label: "LinkedIn", value: "saha-ronit", href: site.linkedin },
    { label: "Résumé", value: "PDF", href: site.resume },
  ];

  return (
    <Chapter id="contact" station="14" title="Contact" lede={site.availability + "."}>
      {/* Six systems behind you, every figure on them linked to what
          it was measured from — stated as a count derived from the
          data layer, so it cannot drift from what the page contains. */}
      <Reveal variant="fade">
        <p className="t-legend m-0 mb-10 flex flex-wrap items-center gap-3" style={{ color: "var(--measured)" }}>
          All systems documented
          <span aria-hidden="true" className="h-px min-w-8 flex-1" style={{ background: "var(--line)" }} />
          <span style={{ color: "var(--ink-lo)" }}>
            {registry.scenes} systems · {registry.readings} readings · {registry.samples} ground samples
          </span>
        </p>
      </Reveal>

      <div className="contact">
        <Reveal>
          {/* The words are the ones this section has always used; only
              the size changed. */}
          <p className="contact-call">I&apos;m looking for backend, systems or platform work.</p>
          <p className="measure mt-6 text-[1.02rem]" style={{ color: "var(--ink-md)" }}>
            If you&apos;re building something where the infrastructure between a model and a user
            is the interesting part — or where somebody has to decide what the system is allowed to
            know — that&apos;s the conversation I want.
          </p>
        </Reveal>

        <Reveal delay={60}>
          <a href={`mailto:${site.email}`} className="contact-mail">
            <span className="t-legend contact-mail-label">Write to me</span>
            <span className="contact-mail-address">{site.email}</span>
          </a>
        </Reveal>

        <Stagger as="ul" className="contact-channels m-0 list-none p-0">
          {channels.map((c) => (
            <li key={c.label} data-cell="">
              <a href={c.href} {...external(c.href)} className="contact-channel">
                <span className="t-legend contact-channel-label">{c.label}</span>
                <span className="t-mono contact-channel-value">{c.value}</span>
                <span aria-hidden="true" className="contact-channel-arrow">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </Stagger>
      </div>
    </Chapter>
  );
}
