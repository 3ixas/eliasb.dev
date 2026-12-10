"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { archiveYears, type ArchiveKey } from "@/components/site/archive-layout";
import { useStrand } from "@/components/site/archive-strand";
import type { ProjectCategory } from "@/content/projects";
import { workArchive } from "@/content/stretch/site-copy";

/** One project on the timeline: its plate, already rendered by the server, and what places and filters it. */
export type ArchiveItem = { slug: string; key: ArchiveKey; year: number; category: ProjectCategory; plate: ReactNode };

/** The strand's ink, coloured along its length by the projects it passes (useStrand writes its stops). */
const INK = "tl-ink";

/** A year's air: a pale wash of its first two projects' colours behind its tag. */
const air = (keys: readonly ArchiveKey[]) => {
  const [first, second = first] = keys;
  return { "--g1": `var(--c-${first})`, "--g2": `var(--c-${second})`, "--l1": `var(--l-${first})`, "--l2": `var(--l-${second})` } as CSSProperties;
};

/**
 * The Work archive's timeline (DESIGN.md "The Work archive"): newest year first, each year a `section` labelled by its
 * tag, a drawn paper card that is its `h2`, with a tile for each of its projects; then its projects, the first four in
 * full and the rest hung in rows (from 1025 px; narrower they fall back into the lanes). Pictures sit in lanes that
 * alternate sides. One strand runs through it all (useStrand).
 *
 * With more than `workArchive.filtersAfter` projects, All, Products, Systems and Experiments appear above it: a filter
 * keeps the timeline, and a year with nothing left leaves with its projects. The server's HTML is the whole timeline,
 * so the page reads the same before any script runs.
 */
export function ArchiveTimeline({ items }: { items: readonly ArchiveItem[] }) {
  const [category, setCategory] = useState<ProjectCategory | null>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const filtered = items.length > workArchive.filtersAfter;
  const shown = category ? items.filter((item) => item.category === category) : items;
  useStrand(timeline, shown.map(({ slug }) => slug).join(" "));

  let position = 0;
  let rows = 0;
  const entry = (item: ArchiveItem) => (
    <div key={item.slug} className="entry" data-entry="" data-key={item.key} data-lane={position++ % 2 ? "l" : "r"}>
      {item.plate}
    </div>
  );

  return (
    <>
      {filtered && (
        <div className="archive__filters" role="group" aria-label={workArchive.filtersLabel}>
          {workArchive.filters.map((filter) => (
            <button key={filter.label} type="button" className="pill pill--outline" aria-pressed={category === filter.category} onClick={() => setCategory(filter.category)}>
              {filter.label}
            </button>
          ))}
        </div>
      )}
      <div ref={timeline} className="tl">
        <svg className="tl__line" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={INK} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1" />
          </defs>
          <path className="tl__bed" />
          <path className="tl__ink" stroke={`url(#${INK})`} />
          <g className="tl__ties" />
          <g className="tl__pin">
            <path d="M0 14v12" stroke="#9a9ca3" strokeWidth="2" strokeLinecap="round" />
            <path d="M-9 12c0-3 2.4-4.6 4.4-5.4V-.6C-6.4-1.4-7.6-2.8-7.6-4.6-7.6-6.8-3.6-8 0-8s7.6 1.2 7.6 3.4c0 1.8-1.2 3.2-3 4v7.2c2 .8 4.4 2.4 4.4 5.4z" fill="#c2412d" stroke="#5b1a10" strokeWidth="1" />
            <path d="M-4.4-5.2c1.4-.9 3.4-1.3 5.6-1.1" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </g>
          <circle className="tl__end" r="4.5" />
        </svg>
        {archiveYears(shown).map((year) => (
          <section key={year.year} className="yr" aria-labelledby={`yr-${year.year}`} style={air(year.entries.map(({ key }) => key))}>
            <div className="yr__head" data-yr="">
              <h2 className="yr__tag" id={`yr-${year.year}`}>
                <span className="yr__swing">
                  <span className="yr__card">
                    <span className="yr__n">{year.year}</span>
                    <span className="yr__tiles" aria-hidden="true">
                      {year.entries.map(({ slug, key }) => (
                        <i key={slug} className={`t--${key}`} />
                      ))}
                    </span>
                  </span>
                </span>
              </h2>
            </div>
            {year.full.map(entry)}
            {year.rows.map((row) => (
              <div key={row[0].slug} className={`yr__row yr__row--${row.length} yr__row--${rows++ % 2 ? "b" : "a"}`} data-row="">
                {row.map(entry)}
              </div>
            ))}
          </section>
        ))}
      </div>
      {filtered && (
        <p className="sr-only" role="status">
          {workArchive.count(shown.length)}
        </p>
      )}
    </>
  );
}
