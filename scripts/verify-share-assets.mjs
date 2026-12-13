// Fails when a committed share-card still in public/share/ is missing or out of date with what draws it (a Staff pass's
// content, or an object's page source and content), or when any share card's text fails WCAG 2.2 AA (4.5:1) against its
// field. Runs without a browser or server as part of `pnpm check`; the rendered cards are measured in e2e/share-cards.spec.ts.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { catalogue, featuredSlugs, projects } from "../src/content/projects.ts";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories.ts";
import { sharePage as sharePageColours } from "../src/content/share.ts";
import { contrastRatio } from "../src/content/stretch/story.ts";
import {
  RENDER_VERSION,
  SHARE_MANIFEST_PATH,
  expectedShareAssets,
  pngDimensions,
  newestYear,
  shareAssetProblems,
  yearTagName,
} from "./share-assets-fingerprint.mjs";

function readDiskPngSize(relativePath) {
  const url = new URL(`../${relativePath}`, import.meta.url);
  if (!existsSync(url)) return null;
  return pngDimensions(readFileSync(url), relativePath);
}

const manifestUrl = new URL(`../${SHARE_MANIFEST_PATH}`, import.meta.url);
const manifest = existsSync(manifestUrl) ? JSON.parse(readFileSync(manifestUrl, "utf8")) : null;
const expected = expectedShareAssets();
const filesOnDisk = new Map();
for (const [name, spec] of Object.entries(expected)) {
  const size = readDiskPngSize(spec.file);
  if (size) filesOnDisk.set(name, size);
}

const problems = shareAssetProblems(manifest, expected, filesOnDisk);
if (problems.length) {
  console.error(
    `Share card assets are out of date:\n  ${problems.join("\n  ")}\nRun \`pnpm share:assets\` against a running site and commit public/share/.`,
  );
  process.exit(1);
}

// Every share card's text pair holds WCAG 2.2 AA normal text (>= 4.5:1) against its field.
const cardPairs = [
  ["homepage ink", sharePageColours.ink, sharePageColours.field],
  ["homepage cobalt", sharePageColours.cobalt, sharePageColours.field],
  ["Things I make second line", sharePageColours.quiet, sharePageColours.field],
  ...roleStorySlugs.map((slug) => [`role story "${slug}"`, roleStories[slug].panel.ink, roleStories[slug].panel.field]),
  ...featuredSlugs.map((slug) => {
    const panel = projects.find((entry) => entry.slug === slug)?.panel;
    assert.ok(panel, `Featured project "${slug}" has panel colours`);
    return [`case study "${slug}"`, panel.ink, panel.field];
  }),
];
for (const [label, ink, field] of cardPairs) {
  const ratio = contrastRatio(ink, field);
  assert.ok(ratio >= 4.5, `Share card ${label} (${ink} on ${field}) is ${ratio.toFixed(2)}:1; it needs 4.5:1.`);
}

// Self-tests: prove a changed pass role, changed object content, a changed object stylesheet, changed site tokens, a new
// newest year, a missing PNG, a wrong size, a missing box or anchor, a version mismatch and an unexpected entry all fail.
const repoRead = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url));
const problemsWith = (changed, files = filesOnDisk, recorded = manifest) => shareAssetProblems(recorded, changed, files).join("\n");

assert.match(
  problemsWith(expectedShareAssets({ stories: { ...roleStories, "bnp-paribas": { ...roleStories["bnp-paribas"], role: "Principal engineer" } } })),
  /pass-bnp-paribas\.png is stale/,
  "A changed Role story role must flag its pass PNG as stale",
);

assert.match(
  problemsWith(expectedShareAssets({ read: (path) => (path === "src/components/parts/pass-clip.tsx" ? Buffer.from("/* changed clip */") : repoRead(path)) })),
  /pass-optegra\.png is stale/,
  "A changed pass clip must flag the pass PNGs as stale",
);

assert.match(
  problemsWith(expectedShareAssets({ read: (path) => (path === "src/components/site/work-dials.tsx" ? Buffer.from("/* changed dial */") : repoRead(path)) })),
  /dial-flowtime\.png is stale/,
  "A changed dial must flag its still as stale",
);

const changedObjects = problemsWith(expectedShareAssets({ read: (path) => (path === "src/app/things-objects.css" ? Buffer.from("/* changed objects */") : repoRead(path)) }));
for (const name of ["jar-home", "argus-stream", "dial-flowtime"]) {
  assert.match(changedObjects, new RegExp(`${name}\\.png is stale`), `A changed things-objects.css must flag ${name}.png as stale`);
}

assert.match(
  problemsWith(expectedShareAssets({ read: (path) => (path === "src/app/tokens.css" ? Buffer.from("/* changed tokens */") : repoRead(path)) })),
  /pass-bnp-paribas\.png is stale[\s\S]*tag-\d{4}\.png is stale/,
  "A changed tokens.css must flag the pass and year-tag PNGs as stale",
);

const { year } = newestYear();
const nextYear = [...catalogue, { ...catalogue[0], slug: "next-year", year: year + 1 }];
assert.match(problemsWith(expectedShareAssets({ list: nextYear })), new RegExp(`${yearTagName(year + 1).replace(".", "\\.")} is missing`), "A new newest year must ask for its tag");

const missingFile = new Map(filesOnDisk);
missingFile.delete("jar-home.png");
assert.match(problemsWith(expected, missingFile), /jar-home\.png does not exist/, "A missing share asset must fail the check");

const wrongSize = new Map(filesOnDisk);
wrongSize.set("pass-joveen.png", { width: 1, height: 1 });
assert.match(problemsWith(expected, wrongSize), /pass-joveen\.png is 1×1/, "A mismatched PNG dimension must fail the check");

const tagName = yearTagName(year);
const unanchored = { ...manifest.assets[tagName] };
delete unanchored.anchor;
assert.match(
  problemsWith(expected, filesOnDisk, { ...manifest, assets: { ...manifest.assets, [tagName]: unanchored } }),
  /has no anchor/,
  "A year tag without its anchor must fail the check",
);

const unboxed = { ...manifest.assets["jar-home.png"] };
delete unboxed.box;
assert.match(
  problemsWith(expected, filesOnDisk, { ...manifest, assets: { ...manifest.assets, "jar-home.png": unboxed } }),
  /jar-home\.png has no box/,
  "An object still without its box must fail the check",
);

assert.match(problemsWith(expected, filesOnDisk, { ...manifest, version: RENDER_VERSION + 1 }), /render version/, "A manifest render-version mismatch must fail the check");

assert.match(
  problemsWith(expected, filesOnDisk, { ...manifest, assets: { ...manifest.assets, "pass-ghost.png": { width: 1, height: 1, fingerprint: "x" } } }),
  /unexpected asset "pass-ghost\.png"/,
  "An unexpected manifest entry must fail the check",
);

console.log(`Share asset checks passed: ${Object.keys(expected).length} PNGs fresh and ${cardPairs.length} card colour pairs >= 4.5:1 AA.`);
