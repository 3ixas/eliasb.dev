"use client";

import { useState } from "react";
import type { SectionAnchor } from "@/components/site/sections";
import { useSectionInView } from "@/components/site/use-section-in-view";

type Props = { home: boolean; label: string; sections: readonly { id: SectionAnchor; label: string }[] };

/** The sections the header leaves to the page's foot (SiteFoot). They still count as read, so no other link claims them. */
const atTheFoot: readonly SectionAnchor[] = ["how-i-work", "off-the-clock"];

/** The header's links to the homepage's sections (DESIGN.md "The header"). On the homepage they mark the section in view. */
export function SectionLinks({ home, label, sections }: Props) {
  const [ids] = useState(() => sections.map(({ id }) => id));
  const current = useSectionInView(ids, home);
  return (
    <nav aria-label={label} className="site-nav">
      <ul>
        {sections
          .filter(({ id }) => !atTheFoot.includes(id))
          .map(({ id, label: name }) => (
            <li key={id} data-to={id}>
              <a href={home ? `#${id}` : `/#${id}`} aria-current={current === id ? "location" : undefined}>
                <span>{name}</span>
              </a>
            </li>
          ))}
      </ul>
    </nav>
  );
}
