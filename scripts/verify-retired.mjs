// Fails when something retired is written anywhere in the source, the stylesheets, the scripts or the specs: the old
// Subpage header and its classes, the Fastener and its tape token, the quiet index's parts (R-32: the row, closer
// looks, the margin, reveal words, the 44 px habit and day tiles, the old mini and full passes, the Stretch shell and
// tokens), and the retired faces (Bricolage Grotesque, JetBrains Mono and DM Mono). Documents are exempt: the glossary
// and the design history keep the words as history.
//
// Passes and pictures (Take D 1) brings back three names the quiet index used: the pen (the opening's pen underline and
// other pen marks), objects (each picture's object) and pins (found objects pinned to the Staff pass). They are free
// again: `Pen`, `ProjectObject` and `PassPins` are no longer banned.
//
// Close-out (Take D 13) bans the passes and panels parts this build replaced: the Panel and its header, the project
// panel and its optical bezel, the panels grid, chips, the comparison rows and paired measures, the section title, the
// panel that rose into view, and the panel's wells. The next-page panel's surface (`panelSurface`, `.panel.surface`)
// stays: it is how a long-form page ends.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const self = "scripts/verify-retired.mjs";
// A class, not the `data-stretch-header` attribute that still marks the shared header.
const retired = [
  [/SubpageHeader|subpage-header/, "the Subpage header (the shared header with `inner` replaced it)"],
  [/\.stretch-header|stretch-cs-home/, "the Stretch header's classes"],
  [/[Ff]astener|stretch-tape/, "the Fastener and its tape token"],
  [/\bqi-[a-z]/, "a quiet index class (qi-*)"],
  [/components\/quiet\//, "the quiet index's components"],
  [/quiet-(index|long-form|opening|forced-colors)\.css/, "a quiet index stylesheet"],
  [/stretch-(shell|tokens|type|resume)\b|--stretch-|data-stretch-shell/, "the Stretch shell, its tokens, its hook or the old Résumé stylesheet"],
  [/CloserLook|closer-look|RevealWord|reveal-word|data-look-(tap|slot)|MarginPlacement|ScrollHold/, "a closer look, the margin or a reveal word"],
  [/habit-number|HabitNumber|TodayTile|CalendarTile|MiniPass|FullPass|finished-pass/, "a 44 px habit or day tile, or the old mini or full pass"],
  [/DM_Mono|--font-dm-mono/, "DM Mono"],
  [/Bricolage_Grotesque|--font-bricolage|Bricolage Fallback/, "Bricolage Grotesque"],
  [/JetBrains_Mono|--font-jetbrains-mono/, "JetBrains Mono"],
  [/#2340ff/i, "the retired Stretch cobalt (#2340ff; today's cobalt is #2443d6)"],
  [/\bPanelHead\b|(?<![\w-])panel__(head|name|meta)\b|<Panel[\s>/]|import \{[^}]*\bPanel\b[^}]*\} from "@\/components\/parts\/panel"/, "the passes and panels Panel or its header (a long-form page ends on NextPanel)"],
  [/\bProjectPanel\b|project-panel|\bprojects\.css|\bproject__[a-z]|\bproject--(wide|text)\b|className=\{?[`"]project[\s"`]|(?:^|[\s,>+~])\.project\s*[{,]/, "the passes and panels project panel"],
  [/optical-bezel|OpticalBezel|--bezel-/, "the project panel's optical bezel"],
  [/\bpanels--|className=\{?[`"]panels\b|(?:^|[\s,>+~])\.panels\s*[{,]/, "the passes and panels panels grid"],
  [/chip--source|className=\{?[`"]chips?\b|(?:^|[\s,>+~])\.chips?\s*[{,]/, "the passes and panels chips"],
  [/className=\{?[`"][^"`]*\bcmps?\b|(?:^|[\s,>+~])\.cmps?\s*[{,]|cmp--after|MeasurePair|measure-pair|measure--rate/, "a passes and panels comparison row or paired measure"],
  [/section__title|story-fig__panel/, "the passes and panels section title or figure panel"],
  [/data-rise|--well\b|--well-border/, "the passes and panels rise into view or a panel's well"],
];

const files = execFileSync("git", ["ls-files", "src", "scripts", "e2e", "playwright.config.ts"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(tsx?|mjs|css|json|svg)$/.test(file) && file !== self);

const problems = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      for (const [pattern, what] of retired) if (pattern.test(line)) problems.push(`${file}:${index + 1} mentions ${what}`);
      if (/[Bb]ricolage|JetBrains/i.test(line) && !file.startsWith("e2e/")) problems.push(`${file}:${index + 1} names a retired face (Bricolage Grotesque or JetBrains Mono)`);
    });
}

if (problems.length) {
  console.error(`verify:retired found retired pieces still in use:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`verify:retired: no retired header, Fastener, quiet index part, passes and panels part or retired face in ${files.length} files`);
