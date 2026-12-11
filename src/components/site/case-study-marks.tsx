import type { CSSProperties, ReactNode } from "react";
import type { CaseStudySectionKey } from "@/content/stretch/case-study";
import type { CaseStudySlug } from "@/content/projects";

/** The order a piece of a drawing arrives in as its heading assembles (ground.css reads it as --k). */
const at = (k: number) => ({ "--k": k }) as CSSProperties;

/** "On paper" is the same sheet on every study, its pencil in the project's colour. */
const paper = (pencil: string) => (
  <svg viewBox="0 0 48 36" focusable="false">
    <g className="mark" style={at(0)}>
      <rect className="mark--paper" x="6" y="2" width="26" height="32" rx="2.5" />
      <rect className="mark--line" x="10.5" y="9" width="15" height="2.2" rx="1.1" />
      <rect className="mark--line" x="10.5" y="15" width="17" height="2.2" rx="1.1" />
      <rect className="mark--line" x="10.5" y="21" width="11" height="2.2" rx="1.1" />
    </g>
    <path className={`mark ${pencil}`} style={at(1)} d="M42.5 6.5l3 3-14 14-4.4 1.4 1.4-4.4z" />
  </svg>
);

/**
 * Each case study chapter's own small drawing beside its heading (DESIGN.md "Section headings"), from the prototypes
 * (stories/final/threshold.html, argus-risk.html and flowtime.html), in the project's colours (case-study.css).
 * Decoration beside the heading's words: SectionHeading hides it from assistive technology.
 */
export const caseStudyMarks: Record<CaseStudySlug, Record<CaseStudySectionKey, ReactNode>> = {
  threshold: {
    "where-it-started": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <circle className="mark--thr-o" cx="13" cy="18" r="9" />
          <circle className="mark--hole" cx="13" cy="18" r="3.4" />
        </g>
        <path className="mark mark--thr-s" style={at(1)} d="M21.5 15.6h22v5h-3.5v5h-4.5v-5h-3v4h-4.5v-4h-6.5z" />
      </svg>
    ),
    "written-down-first": paper("mark--thr-s"),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <rect className="mark mark--thr" style={at(0)} x="3" y="22" width="16" height="11" rx="2" />
        <rect className="mark mark--thr" style={at(1)} x="3" y="10" width="16" height="11" rx="2" />
        <rect className="mark mark--paper" style={at(2)} x="29" y="22" width="16" height="11" rx="2" />
      </svg>
    ),
    "how-its-built": (
      <svg viewBox="0 0 48 36" focusable="false">
        <rect className="mark mark--paper" style={at(0)} x="2" y="11" width="44" height="14" rx="7" />
        <rect className="mark mark--thr" style={at(1)} x="6" y="15" width="11" height="6" rx="3" />
        <rect className="mark mark--thr" style={at(2)} x="19" y="15" width="11" height="6" rx="3" />
        <rect className="mark mark--thr" style={at(3)} x="32" y="15" width="10" height="6" rx="3" />
      </svg>
    ),
    "where-it-stands": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="11" y="2" width="26" height="32" rx="2" />
        </g>
        <path className="mark mark--thr-s" style={at(1)} d="M14 4.5l14 3v25l-14 1.5z" />
        <circle className="mark mark--hole" style={at(2)} cx="24.5" cy="19.5" r="1.7" />
      </svg>
    ),
    "whats-next": (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--arc" style={at(0)} d="M37 12.5A14 14 0 1 0 38 23" />
        <path className="mark mark--thr-s" style={at(1)} d="M31.5 4.5l8.5 9.2-11.8 2.2z" />
      </svg>
    ),
  },
  "argus-risk": {
    "where-it-started": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="9" width="28" height="18" rx="3" />
          <rect className="mark--line" x="7" y="16" width="16" height="4" rx="2" />
        </g>
        <g className="mark" style={at(1)}>
          <circle className="mark--arg-ring" cx="37" cy="12" r="8" />
        </g>
        <path className="mark mark--hand" style={at(2)} d="M37 12V7.5M37 12l3 2" />
      </svg>
    ),
    "written-down-first": paper("mark--arg-s"),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--wire-arg" style={at(0)} d="M2 8h44" />
        <rect className="mark mark--arg" style={at(1)} x="5" y="14" width="11" height="15" rx="2.5" />
        <rect className="mark mark--arg" style={at(2)} x="18.5" y="14" width="11" height="15" rx="2.5" />
        <rect className="mark mark--paper" style={at(3)} x="32" y="14" width="11" height="15" rx="2.5" />
      </svg>
    ),
    "how-its-built": (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--wire-arg" style={at(0)} d="M4 18h40" />
        <rect className="mark mark--arg" style={at(1)} x="2" y="12" width="9" height="12" rx="2" />
        <rect className="mark mark--paper" style={at(1)} x="13.5" y="12" width="9" height="12" rx="2" />
        <rect className="mark mark--paper" style={at(2)} x="25.5" y="12" width="9" height="12" rx="2" />
        <rect className="mark mark--arg" style={at(2)} x="37" y="12" width="9" height="12" rx="2" />
      </svg>
    ),
    "where-it-stands": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="4" width="42" height="28" rx="3" />
        </g>
        <path className="mark mark--code" style={at(1)} d="M10 13l6 5-6 5" />
        <rect className="mark mark--arg" style={at(2)} x="20" y="21.5" width="12" height="3" rx="1.5" />
      </svg>
    ),
    "whats-next": (
      <svg viewBox="0 0 48 36" focusable="false">
        <path className="mark mark--arc-arg" style={at(0)} d="M37 12.5A14 14 0 1 0 38 23" />
        <path className="mark mark--arg" style={at(1)} d="M31.5 4.5l8.5 9.2-11.8 2.2z" />
      </svg>
    ),
  },
  flowtime: {
    "where-it-started": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <circle className="mark--paper" cx="20" cy="19" r="14" />
        </g>
        <path className="mark mark--flo-w" style={at(1)} d="M20 19V5a14 14 0 0 1 13.3 9.7z" />
        <path className="mark mark--crack" style={at(2)} d="M38 6l-6 26" />
      </svg>
    ),
    "written-down-first": paper("mark--flo-s"),
    decisions: (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <circle className="mark--paper" cx="24" cy="18" r="15" />
        </g>
        <path className="mark mark--flo" style={at(1)} d="M24 18V3a15 15 0 0 1 14.3 10.4z" />
        <path className="mark mark--flo-w" style={at(2)} d="M24 18l14.3-4.6a15 15 0 0 1 .2 6.8z" />
      </svg>
    ),
    "how-its-built": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="4" width="42" height="28" rx="3" />
        </g>
        <rect className="mark mark--flo" style={at(1)} x="3" y="4" width="42" height="7" rx="3" />
        <g className="mark" style={at(2)}>
          <rect className="mark--flo-w" x="18" y="17" width="12" height="10" rx="2" />
          <path className="mark--flo-loop" d="M20.5 17v-2.5a3.5 3.5 0 0 1 7 0V17" />
        </g>
      </svg>
    ),
    "where-it-stands": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="3" y="5" width="42" height="27" rx="2.5" />
        </g>
        <circle className="mark mark--flo" style={at(1)} cx="17" cy="18.5" r="7" />
        <rect className="mark mark--flo-w" style={at(2)} x="28" y="15" width="12" height="7" rx="2" />
      </svg>
    ),
    "whats-next": (
      <svg viewBox="0 0 48 36" focusable="false">
        <g className="mark" style={at(0)}>
          <rect className="mark--paper" x="2" y="8" width="26" height="18" rx="2.5" />
        </g>
        <g className="mark" style={at(1)}>
          <rect className="mark--paper" x="33" y="5" width="13" height="25" rx="3" />
        </g>
        <path className="mark mark--hand" style={at(2)} d="M22 31c5 2 10 1 14-3" />
      </svg>
    ),
  },
};
