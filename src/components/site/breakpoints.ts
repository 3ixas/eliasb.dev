/**
 * The site's three breakpoints as media queries, written as DESIGN.md "Layout" writes them, for script. tokens.css and
 * the stylesheets write the same queries; a part that needs its own width keeps it local.
 */
export const breakpoints = {
  /** Pictures and their words side by side, the held scene, the archive's rows. Narrow is `max-width: 1024px`. */
  wide: "(min-width: 1025px)",
  /** The header's section links go behind the menu. */
  menu: "(max-width: 899px)",
  /** A phone. */
  phone: "(max-width: 720px)",
} as const;
