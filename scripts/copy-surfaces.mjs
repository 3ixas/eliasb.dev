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
import { foundLine, objectName, receiptCopy } from "../src/content/stretch/finds.ts";
import { opening } from "../src/content/stretch/opening.ts";
import { passName } from "../src/content/stretch/pass-name.ts";
import { roleStories } from "../src/content/stretch/role-stories.ts";
import { simulationCopy } from "../src/content/stretch/simulation-copy.ts";
import { sayHello, siteCopy } from "../src/content/stretch/site-copy.ts";
import { passBackNote, passRecords } from "../src/content/stretch/staff-pass.ts";
import { workObjects } from "../src/content/stretch/work-picture-facts.ts";
import { storyLink, workPictures } from "../src/content/stretch/work-pictures.ts";

const { titleHome, description, menu, header, greeting } = siteCopy;
const menuLabel = (id) => menu.find((item) => item.id === id).label;
const workSlugs = Object.keys(workObjects);
// The words of the simulation that Work's BNP Paribas picture shows; its heading, caption and controls are the Role story's.
const { start, end, price, again, paths, spread } = simulationCopy;

export const copySurfaces = {
  // The shell (Take D 2): the header, the titles and the new-tab name; the Staff pass (Take D 3), its name and its back;
  // the finds (Take D 4), each object's name and the line read on finding it. The 404's rows are Take D 10's; "Still to
  // switch on" holds the share cards' and the larger view's, for the slices that build them.
  "Site-wide": {
    on: true,
    modules: { titleHome, description, menu, header, greeting },
    built: [siteCopy.title("{Page}"), header.londonTime("{14:28}"), siteCopy.newTab("{host label}"), passName("bnp-paribas"), passBackNote("{Jul 2025}", "{now}", "{0}"),
      objectName("{subject}", false),
      objectName("{subject}", true),
      foundLine("{chip}", 1),
      foundLine("{data file}", 7),
    ],
    files: [
      "src/components/site/site-header.tsx",
      "src/components/site/header-bar.tsx",
      "src/components/site/section-links.tsx",
      "src/components/site/site-greeting.tsx",
      "src/components/site/greeting-scene.tsx",
      "src/components/site/eclipse-toggle.tsx",
      "src/components/parts/staff-pass.tsx",
      "src/components/parts/pass-back.tsx",
      "src/components/parts/turnable.tsx",
    ],
    without: ["404", "Still to switch on"],
  },
  // Take D 4: the opening, Work's three pictures and their drawn backs, and the receipt.
  Opening: {
    on: true,
    modules: { opening: { headline: opening.headline, support: opening.support } },
    built: [menuLabel("work"), menuLabel("say-hello")],
    files: ["src/components/site/opening.tsx"],
  },
  Work: {
    on: true,
    modules: { workPictures, simulation: { start, end, price, again, paths, spread } },
    built: [
      ...workSlugs.flatMap((slug) => [passRecords[slug].short, roleStories[slug].role, roleStories[slug].dates, storyLink(passRecords[slug].short)]),
      ...workSlugs.flatMap((slug) => [objectName(workObjects[slug].subject, false), objectName(workObjects[slug].subject, true)]),
      ...[0.012, -0.012, 0].map(simulationCopy.formatPrice),
      simulationCopy.settled("{1,000}", 0.012, 0.871),
      simulationCopy.settled("{10}", 0, 0.871),
    ],
    files: ["src/components/site/work.tsx", "src/components/site/work-figures.tsx", "src/components/site/work-backs.tsx", "src/components/site/bnp-engine.tsx"],
  },
  "Things I make": { on: false },
  "Where I’m headed and the four habits": { on: false },
  "Off the clock": { on: false },
  Receipt: {
    on: true,
    modules: { seed: receiptCopy.seed },
    built: [receiptCopy.paths("{0}"), ...[0, 3, 7].map(receiptCopy.found), receiptCopy.flags("{0}")],
    files: ["src/components/site/receipt.tsx"],
  },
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
