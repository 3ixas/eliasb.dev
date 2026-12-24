/**
 * Facts on one line with a dot between them (docs/design/DESIGN.md "One of each"): every such line on the site is this, so
 * the gaps match. It wraps between facts and never inside one that fits, and a fact that starts a new line leaves its dot
 * behind at the line's clipped left edge, so no dot is left hanging. Styles in shared.css.
 */
export function DotLine({ facts }: { /** The facts, or one string that joins them with " · ". */ facts: string | readonly string[] }) {
  const parts = typeof facts === "string" ? facts.split(" · ") : facts;
  return (
    <span className="dot-line">
      {parts.map((part) => (
        <span key={part} className="dot-line__part">
          {part}
        </span>
      ))}
    </span>
  );
}
