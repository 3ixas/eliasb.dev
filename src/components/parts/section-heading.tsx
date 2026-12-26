import type { ReactNode } from "react";

/**
 * A section's heading (DESIGN.md "Section headings"): its `h2` (the Work archive's title, an `h1`) in Newsreader 500 beside a small drawing
 * on a long-form page, a chapter's own, and alone on the homepage. It assembles as it arrives (its drawing a
 * piece at a time, then its words ink in from the left) and carries a cobalt line under its drawing while its section
 * is the one being read. `ScrollAssembly` drives both; without it, without script and with reduced motion the heading
 * is whole from the first frame. Styles are in ground.css.
 */
export function SectionHeading({ id, mark, className, level = 2, children }: { id: string; mark?: ReactNode; className?: string; level?: 1 | 2; children: ReactNode }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <Heading id={id} className={className ? `section-heading ${className}` : "section-heading"} data-asm="0.4" data-section-heading="">
      {mark && (
        <span className="section-heading__mark" aria-hidden="true">
          {mark}
        </span>
      )}
      <span className="section-heading__words">{children}</span>
    </Heading>
  );
}
