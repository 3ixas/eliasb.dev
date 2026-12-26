// Fails when a committed share-card still in public/share/ is missing or out of date with what draws it (a Staff pass's
// content, or an object's page source and content), or when any share card's text fails WCAG 2.2 AA (4.5:1) against its
// field. Runs without a browser or server as part of `pnpm check`; the rendered cards are measured in e2e/share-cards.spec.ts.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { roleStories } from "../src/content/stretch/role-stories.ts";
import { sharePage as sharePageColours } from "../src/content/share.ts";
import { contrastRatio } from "../src/content/stretch/story.ts";
import {
  RENDER_VERSION,
  RESUME_STILL_DIR,
  SHARE_MANIFEST_PATH,
  expectedShareAssets,
  pngDimensions,
  shareAssetProblems,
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
  if (spec.resume && existsSync(new URL(`../${RESUME_STILL_DIR}/${spec.resume}`, import.meta.url))) filesOnDisk.set(spec.resume, true);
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
  ["inner cards' second line", sharePageColours.quiet, sharePageColours.field],
];
for (const [label, ink, field] of cardPairs) {
  const ratio = contrastRatio(ink, field);
  assert.ok(ratio >= 4.5, `Share card ${label} (${ink} on ${field}) is ${ratio.toFixed(2)}:1; it needs 4.5:1.`);
}

// Self-tests: prove a changed pass role, a changed object stylesheet, changed site tokens, a
// missing PNG, a wrong size, a missing box, a version mismatch and an unexpected entry all fail.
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

for (const [name, style] of [["jar", "jar"], ["swing-tag", "swing-tags"], ["timer", "wind-up-timer"]]) {
  assert.match(
    problemsWith(expectedShareAssets({ read: (path) => (path === `src/app/${style}.css` ? Buffer.from("/* changed */") : repoRead(path)) })),
    new RegExp(`${name}\\.png is stale`),
    `A changed ${style}.css must flag ${name}.png as stale`,
  );
}

assert.match(
  problemsWith(expectedShareAssets({ read: (path) => (path === "src/app/tokens.css" ? Buffer.from("/* changed tokens */") : repoRead(path)) })),
  /pass-bnp-paribas\.png is stale[\s\S]*timer\.png is stale/,
  "A changed tokens.css must flag the pass and object PNGs as stale",
);

const missingFile = new Map(filesOnDisk);
missingFile.delete("jar.png");
assert.match(problemsWith(expected, missingFile), /jar\.png does not exist/, "A missing share asset must fail the check");

const noResumeStill = new Map(filesOnDisk);
noResumeStill.delete("timer.webp");
assert.match(problemsWith(expected, noResumeStill), /timer\.webp does not exist/, "A missing Résumé still must fail the check");

const wrongSize = new Map(filesOnDisk);
wrongSize.set("pass-joveen.png", { width: 1, height: 1 });
assert.match(problemsWith(expected, wrongSize), /pass-joveen\.png is 1×1/, "A mismatched PNG dimension must fail the check");

const unboxed = { ...manifest.assets["jar.png"] };
delete unboxed.box;
assert.match(
  problemsWith(expected, filesOnDisk, { ...manifest, assets: { ...manifest.assets, "jar.png": unboxed } }),
  /jar\.png has no box/,
  "An object still without its box must fail the check",
);

assert.match(problemsWith(expected, filesOnDisk, { ...manifest, version: RENDER_VERSION + 1 }), /render version/, "A manifest render-version mismatch must fail the check");

assert.match(
  problemsWith(expected, filesOnDisk, { ...manifest, assets: { ...manifest.assets, "pass-ghost.png": { width: 1, height: 1, fingerprint: "x" } } }),
  /unexpected asset "pass-ghost\.png"/,
  "An unexpected manifest entry must fail the check",
);

console.log(`Share asset checks passed: ${Object.keys(expected).length} PNGs fresh and ${cardPairs.length} card colour pairs >= 4.5:1 AA.`);
