// Each surface of the Take D copy deck (docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md), in its order, and whether the
// two-way copy gate (copy-gate.mjs) is on for it. A surface's slice switches its own surface on in its pull request, once
// its rows are in docs/content/redesign-copy.md under the same heading:
//
//   "Work": {
//     on: true,
//     modules: { work },                       // the typed content modules its words come from
//     built: [work.count("{n}")],              // strings built from live values, filled with the deck's placeholders
//     files: ["src/components/site/work.tsx"], // the components that show them, which must write no words themselves
//     without: ["Later rows"],                 // `### ` subsections of its section that a later slice switches on
//   },
//
// Close-out requires every surface on, with nothing left `without`.
import { sayHello, siteCopy } from "../src/content/stretch/site-copy.ts";

const { titleHome, description, menu, header, greeting } = siteCopy;

export const copySurfaces = {
  // The shell (Take D 2): the header, the titles and the new-tab name. The 404's rows are Take D 10's; "Still to switch
  // on" holds the Staff pass's, the finds', the share cards' and the larger view's, for the slices that build them.
  "Site-wide": {
    on: true,
    modules: { titleHome, description, menu, header, greeting },
    built: [siteCopy.title("{Page}"), header.londonTime("{14:28}"), siteCopy.newTab("{host label}")],
    files: [
      "src/components/site/site-header.tsx",
      "src/components/site/header-bar.tsx",
      "src/components/site/section-links.tsx",
      "src/components/site/site-greeting.tsx",
      "src/components/site/greeting-scene.tsx",
      "src/components/site/eclipse-toggle.tsx",
    ],
    without: ["404", "Still to switch on"],
  },
  Opening: { on: false },
  Work: { on: false },
  "Things I make": { on: false },
  "Where I’m headed and the four habits": { on: false },
  "Off the clock": { on: false },
  Receipt: { on: false },
  "Say hello": {
    on: true,
    modules: { sayHello },
    built: [menu.find(({ id }) => id === "say-hello").label],
    files: ["src/components/site/say-hello.tsx", "src/components/site/copy-button.tsx"],
  },
  "Work archive (`/things-i-make`)": { on: false },
  "Case studies": { on: false },
  "Role stories": { on: false },
  Résumé: { on: false },
  "Machine surfaces": { on: false },
};
