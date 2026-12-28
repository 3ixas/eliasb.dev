import type { ReactNode } from "react";

/**
 * A section's heading (DESIGN.md "Section headings"): its `h2` (the Work archive's title, an `h1`), beside a small
 * drawing on a long-form page and alone on the homepage. Styles are in ground.css and calm.css.
 */
export function SectionHeading({ id, mark, className, level = 2, children }: { id: string; mark?: ReactNode; className?: string; level?: 1 | 2; children: ReactNode }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <Heading id={id} className={className ? `section-heading ${className}` : "section-heading"}>
      {mark && (
        <span className="section-heading__mark" aria-hidden="true">
          {mark}
        </span>
      )}
      <span className="section-heading__words">{children}</span>
    </Heading>
  );
}
