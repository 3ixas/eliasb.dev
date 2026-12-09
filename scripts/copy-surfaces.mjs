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
import { passName } from "../src/content/stretch/pass-name.ts";
import { sayHello, siteCopy } from "../src/content/stretch/site-copy.ts";
import { passBackNote } from "../src/content/stretch/staff-pass.ts";

const { titleHome, description, menu, header, greeting } = siteCopy;

export const copySurfaces = {
  // The shell (Take D 2): the header, the titles and the new-tab name; the Staff pass (Take D 3), its name and its back.
  // The 404's rows are Take D 10's; "Still to switch on" holds the finds', the share cards' and the larger view's, for
  // the slices that build them.
  "Site-wide": {
    on: true,
    modules: { titleHome, description, menu, header, greeting },
    built: [siteCopy.title("{Page}"), header.londonTime("{14:28}"), siteCopy.newTab("{host label}"), passName("bnp-paribas"), passBackNote("{Jul 2025}", "{now}", "{0}")],
    files: [
      "src/components/site/site-header.tsx",
      "src/components/site/header-bar.tsx",
      "src/components/site/section-links.tsx",
      "src/components/site/site-greeting.tsx",
      "src/components/site/greeting-scene.tsx",
      "src/components/site/eclipse-toggle.tsx",
      "src/components/parts/staff-pass.tsx",
      "src/components/parts/pass-back.tsx",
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
