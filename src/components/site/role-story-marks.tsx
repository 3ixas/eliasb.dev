import type { CSSProperties, ReactNode } from "react";
import type { RoleStoryChapter, RoleStorySlug } from "@/content/stretch/role-story";

/** The order a piece of a drawing arrives in as its heading assembles (ground.css reads it as --k). */
const at = (k: number) => ({ "--k": k }) as CSSProperties;

/**
 * Each Role story chapter's own small drawing beside its heading (DESIGN.md "Section headings"), from the prototypes
 * (take-d/bnp.html, stories/final/joveen.html and optegra.html), in the employer's colours (role-story.css). Decoration
 * beside the heading's words: SectionHeading hides it from assistive technology.
 */
export const chapterMarks: Record<RoleStorySlug, Record<RoleStoryChapter, ReactNode>> = {
  "bnp-paribas": {
    "the-role": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="9" y="3" width="30" height="31" rx="4" />
        </g>
        <path className="mark mark--bnp" style={at(1)} d="M9 7a4 4 0 0 1 4-4h22a4 4 0 0 1 4 4v6H9z" />
        <g className="mark mark--line" style={at(2)}>
          <rect x="13" y="18" width="8" height="11" rx="1.6" />
          <rect x="24" y="19.5" width="11" height="2.6" rx="1.3" />
          <rect x="24" y="24.5" width="8" height="2.6" rx="1.3" />
        </g>
      </svg>
    ),
    "the-problems": (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--wire" style={at(0)} d="M7 10 19 24 31 10" />
        <circle className="mark mark--bnp" style={at(0)} cx="7" cy="10" r="4" />
        <circle className="mark mark--bnp" style={at(1)} cx="19" cy="24" r="4" />
        <circle className="mark mark--bnp" style={at(1)} cx="31" cy="10" r="4" />
        <circle className="mark mark--orphan" style={at(2)} cx="41" cy="27" r="4" />
      </svg>
    ),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--wire" style={at(0)} d="M5 30 14 25 23 20 32 15 41 10" />
        <rect className="mark mark--bnp" style={at(0)} x="1.5" y="26.5" width="7" height="7" rx="1.8" />
        <rect className="mark mark--bnp" style={at(1)} x="10.5" y="21.5" width="7" height="7" rx="1.8" />
        <rect className="mark mark--bnp" style={at(2)} x="19.5" y="16.5" width="7" height="7" rx="1.8" />
        <rect className="mark mark--bnp" style={at(3)} x="28.5" y="11.5" width="7" height="7" rx="1.8" />
        <rect className="mark mark--bnp" style={at(4)} x="37.5" y="6.5" width="7" height="7" rx="1.8" />
      </svg>
    ),
    "what-changed": (
      <svg viewBox="0 0 48 36" focusable="false">
        <rect className="mark mark--soft" style={at(0)} x="1" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(0)} x="5.7" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(0)} x="10.4" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(0)} x="15.1" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(1)} x="19.8" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(1)} x="24.5" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(1)} x="29.2" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(1)} x="33.9" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(2)} x="38.6" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--soft" style={at(2)} x="43.3" y="7" width="3.6" height="7" rx="1" />
        <rect className="mark mark--bnp" style={at(3)} x="1" y="21" width="3.6" height="7" rx="1" />
        <rect className="mark mark--bnp" style={at(3)} x="5.7" y="21" width="3.6" height="7" rx="1" />
      </svg>
    ),
    "what-i-took-with-me": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="5" width="42" height="27" rx="2.5" />
        </g>
        <g className="mark mark--line" style={at(1)}>
          <rect x="8" y="11" width="22" height="2.6" rx="1.3" />
          <rect x="8" y="17" width="16" height="2.6" rx="1.3" />
        </g>
        <circle className="mark mark--bnp" style={at(2)} cx="36" cy="24" r="5.5" />
      </svg>
    ),
  },
  joveen: {
    "the-role": (
      <svg viewBox="0 0 48 36" focusable="false">
        <rect className="mark mark--jov" style={at(0)} x="4" y="25" width="40" height="8" rx="2.5" />
        <rect className="mark mark--jov2" style={at(1)} x="4" y="15" width="40" height="8" rx="2.5" />
        <g className="mark" style={at(2)}>
          <rect className="mark--paper" x="4" y="2" width="40" height="11" rx="2.5" />
          <rect className="mark--line" x="8" y="5.5" width="14" height="2.4" rx="1.2" />
        </g>
      </svg>
    ),
    "the-problems": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="15" y="2" width="18" height="32" rx="4" />
        </g>
        <path className="mark mark--crack" style={at(1)} d="M18 9l7 6-5 4 9 8" />
        <rect className="mark mark--jov" style={at(2)} x="20" y="28.5" width="8" height="2" rx="1" />
      </svg>
    ),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <rect className="mark mark--soft-jov" style={at(0)} x="2" y="13" width="9" height="10" rx="2" />
        <rect className="mark mark--soft-jov" style={at(1)} x="13.5" y="13" width="9" height="10" rx="2" />
        <rect className="mark mark--jov" style={at(2)} x="25" y="13" width="9" height="10" rx="2" />
        <rect className="mark mark--jov" style={at(3)} x="36.5" y="13" width="9" height="10" rx="2" />
      </svg>
    ),
    "what-changed": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <circle className="mark--paper" cx="24" cy="19" r="15" />
          <rect className="mark--line" x="21" y="1" width="6" height="3" rx="1" />
        </g>
        <path className="mark mark--sweep" style={at(1)} d="M24 19V8a11 11 0 0 1 8.4 3.9z" />
        <path className="mark mark--hand" style={at(2)} d="M24 19l6-7" />
      </svg>
    ),
    "what-i-took-with-me": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="5" width="42" height="27" rx="2.5" />
        </g>
        <path className="mark mark--code" style={at(1)} d="M16 12l-6 6.5 6 6.5M32 12l6 6.5-6 6.5" />
        <path className="mark mark--code2" style={at(2)} d="M26.5 10.5l-5 16" />
      </svg>
    ),
  },
  optegra: {
    "the-role": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="4" width="42" height="28" rx="3" />
        </g>
        <rect className="mark mark--opt" style={at(1)} x="3" y="4" width="42" height="8" rx="3" />
        <g className="mark" style={at(2)}>
          <circle className="mark--opt-ring" cx="24" cy="22" r="6" />
          <circle className="mark--opt" cx="24" cy="22" r="2.6" />
        </g>
      </svg>
    ),
    "the-problems": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="5" y="3" width="30" height="30" rx="3" />
          <rect className="mark--line" x="9" y="9" width="18" height="2.4" rx="1.2" />
          <rect className="mark--line" x="9" y="15" width="14" height="2.4" rx="1.2" />
        </g>
        <rect className="mark mark--opt" style={at(1)} x="9" y="24" width="13.6" height="4" rx="2" />
        <path className="mark mark--crack" style={at(2)} d="M33 12l8 4-6 4 9 7" />
      </svg>
    ),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <path className="mark--paper" d="M3 8h17v20H3z" />
          <rect className="mark--line" x="6.5" y="13" width="10" height="2.4" rx="1.2" />
        </g>
        <g className="mark" style={at(1)}>
          <path className="mark--opt" d="M25 8h20v20H25z" />
        </g>
        <path className="mark mark--tick" style={at(2)} d="M30 18.5l4 4 7-8" />
      </svg>
    ),
    "what-changed": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <circle className="mark--paper" cx="24" cy="18" r="15" />
        </g>
        <path className="mark mark--opt-arc" style={at(1)} d="M24 6a12 12 0 1 1-10.4 6" />
        <circle className="mark mark--opt" style={at(2)} cx="24" cy="18" r="5" />
      </svg>
    ),
    "what-i-took-with-me": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="5" width="42" height="27" rx="2.5" />
        </g>
        <path className="mark mark--code" style={at(1)} d="M16 12l-6 6.5 6 6.5M32 12l6 6.5-6 6.5" />
        <rect className="mark mark--opt" style={at(2)} x="21" y="16" width="6" height="5" rx="1.5" />
      </svg>
    ),
  },
};
