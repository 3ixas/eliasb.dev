// Each surface of the Take D copy deck (docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md), in its order, and whether the
// two-way copy gate (copy-gate.mjs) is on for it. A surface's slice switches its own surface on in its pull request, once
// its rows are in docs/content/redesign-copy.md under the same heading:
//
//   "Work": {
//     on: true,
//     modules: { work },                       // the typed content modules its words come from
//     built: [work.count("{n}")],              // strings built from live values, filled with the deck's placeholders
//     files: ["src/components/site/work.tsx"], // the components that show them, which must write no words themselves
//   },
//
// Close-out requires every surface on.
export const copySurfaces = {
  "Site-wide": { on: false },
  Opening: { on: false },
  Work: { on: false },
  "Things I make": { on: false },
  "Where I’m headed and the four habits": { on: false },
  "Off the clock": { on: false },
  Receipt: { on: false },
  "Say hello": { on: false },
  "Work archive (`/things-i-make`)": { on: false },
  "Case studies": { on: false },
  "Role stories": { on: false },
  Résumé: { on: false },
  "Machine surfaces": { on: false },
};
