import type { CSSProperties, ReactNode } from "react";
import type { SectionAnchor } from "@/components/site/sections";

/** The order a piece of a miniature arrives in as its heading assembles (ground.css reads it as --k). */
const at = (k: number) => ({ "--k": k }) as CSSProperties;

/** A miniature's frame: 48 × 36, drawn in the section's own colours (ground.css), never named. */
const Miniature = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 48 36" focusable="false">
    {children}
  </svg>
);

/** Three overlapping tiles in three subjects' fields, as Work and Things I make lay their pictures out. */
const Tiles = ({ fields }: { fields: readonly [string, string, string] }) => (
  <Miniature>
    <rect className={`mark mark--tile mark--${fields[0]}`} style={at(0)} x="1" y="2" width="26" height="15" rx="4" />
    <rect className={`mark mark--tile mark--${fields[1]}`} style={at(1)} x="21" y="11" width="26" height="15" rx="4" />
    <rect className={`mark mark--tile mark--${fields[2]}`} style={at(2)} x="7" y="20" width="26" height="15" rx="4" />
  </Miniature>
);

/** Off the clock's training week: seven days, today first and in ink. */
const week = [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, x: 2 + day * 6.5, tall: day % 2 === 0 }));

/**
 * The small drawing of each homepage section (DESIGN.md "Section headings"), from the prototype (take-d/index.html):
 * the same miniature the menu draws beside the section's link, so a heading and the way around agree. Each is decoration
 * beside its heading's words, so it is hidden from assistive technology where it is placed.
 */
export const sectionMarks: Record<SectionAnchor, ReactNode> = {
  work: <Tiles fields={["bnp", "joveen", "optegra"]} />,
  "things-i-make": <Tiles fields={["threshold", "argus", "flowtime"]} />,
  // Where I'm headed: its three strands, each ending in a knot.
  "how-i-work": (
    <Miniature>
      <g className="mark mark--strand-0" style={at(0)}>
        <rect x="2" y="6" width="38" height="4" rx="2" />
        <circle cx="41" cy="8" r="3.6" />
      </g>
      <g className="mark mark--strand-1" style={at(1)}>
        <rect x="2" y="16" width="26" height="4" rx="2" />
        <circle cx="29" cy="18" r="3.6" />
      </g>
      <g className="mark mark--strand-2" style={at(2)}>
        <rect x="2" y="26" width="33" height="4" rx="2" />
        <circle cx="36" cy="28" r="3.6" />
      </g>
    </Miniature>
  ),
  "off-the-clock": (
    <Miniature>
      {week.map(({ day, x, tall }) => (
        <rect key={day} className={day === 0 ? "mark mark--day mark--today" : "mark mark--day"} style={at(day)} x={x} y={tall ? 8 : 11} width="4.4" height={tall ? 20 : 14} rx="2" />
      ))}
    </Miniature>
  ),
  // Say hello: an envelope.
  "say-hello": (
    <Miniature>
      <g className="mark mark--envelope" style={at(0)}>
        <rect x="2" y="3" width="44" height="30" rx="5" />
        <path d="M4 6l20 15L44 6" />
      </g>
    </Miniature>
  ),
};
