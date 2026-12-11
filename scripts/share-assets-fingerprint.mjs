// Fingerprints the inputs that produce the committed share-card stills in public/share/ (DESIGN.md "Share cards and
// favicon"): the three Staff passes, and the four objects the other cards carry, each captured from its Take D page
// (Threshold's jar, Argus Risk's price ticks and Flowtime's dial from the homepage, and the newest year's tag from the
// Work archive). Shared by scripts/render-share-assets.mjs and scripts/verify-share-assets.mjs.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { catalogue, projectIndex } from "../src/content/projects.ts";
import { argusPositions } from "../src/content/stretch/argus-provenance.ts";
import { breakMinutes, focusRange } from "../src/content/stretch/flowtime-break.ts";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories.ts";
import { passHang, passRecords, passStatus } from "../src/content/stretch/staff-pass.ts";
import { thingsPictures } from "../src/content/stretch/things-pictures.ts";

export const SHARE_ASSET_DIR = "public/share";
export const SHARE_MANIFEST_PATH = `${SHARE_ASSET_DIR}/manifest.json`;
export const RENDER_VERSION = 2;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Parses width and height from a PNG header, throwing when the buffer is not a valid PNG. */
export function pngDimensions(bytes, label = "image") {
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error(`${label} is not a valid PNG`);
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

const repoFile = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url));
const sha256 = (parts) => {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part);
  return hash.digest("hex");
};

/** The newest year on the Work archive's timeline and its projects, newest first, as the archive orders them. */
export function newestYear(list = catalogue) {
  const year = Math.max(...list.map((project) => project.year));
  return { year, slugs: projectIndex(list, []).filter((project) => project.year === year).map((project) => project.slug) };
}

/** The share card's file name for the newest year's tag, so a new year asks for a new still. */
export const yearTagName = (year) => `tag-${year}.png`;

const homepageObjects = ["src/app/tokens.css", "src/app/things.css", "src/app/things-objects.css", "src/components/site/things-plates.tsx"];

/**
 * The objects captured from their pages: where each is, what to leave out of the picture, and the files and content
 * that draw it. The capture records the object's own box in the still (`frame`, the target unless named: its shadow
 * aside), which a card places it by; `anchor` asks it to record where a point inside the object lands too (the year
 * tag's loop, which the card's string meets).
 */
function objectStills({ list, read }) {
  const newest = newestYear(list);
  return [
    {
      name: "jar-home.png",
      path: "/",
      target: ".plate--d .plate__pic .jar",
      sources: [...homepageObjects, "src/components/site/savings-jar.tsx"],
      data: thingsPictures.threshold.jar,
    },
    {
      name: "argus-stream.png",
      path: "/",
      target: ".plate--e .stream__tags",
      hide: [".plate--e .stream__tags li:nth-child(n + 3)"],
      frame: ".plate--e .stream__tags li:nth-child(-n + 2)",
      sources: [...homepageObjects, "src/components/site/price-tick.tsx"],
      data: argusPositions.slice(0, 2),
    },
    {
      name: "dial-flowtime.png",
      path: "/",
      target: ".plate--f .plate__pic .dial",
      // Its ticks are drawn once the page has hydrated.
      ready: ".plate--f .plate__pic .dial line:nth-child(20)",
      sources: [...homepageObjects, "src/components/site/work-dials.tsx"],
      data: { session: thingsPictures.flowtime.session, rest: breakMinutes(thingsPictures.flowtime.session), most: focusRange.max },
    },
    {
      name: yearTagName(newest.year),
      path: "/things-i-make",
      target: `#yr-${newest.year}`,
      frame: `#yr-${newest.year} .yr__card`,
      anchor: { within: `#yr-${newest.year} .yr__swing`, left: "50%", top: "0px" },
      sources: ["src/app/tokens.css", "src/app/archive.css", "src/components/site/work-archive.tsx", "src/components/site/archive-layout.ts"],
      data: newest,
    },
  ].map((still) => ({
    kind: "object",
    ...still,
    file: `${SHARE_ASSET_DIR}/${still.name}`,
    fingerprint: sha256([String(RENDER_VERSION), ...still.sources.map(read), JSON.stringify(still.data)]),
  }));
}

/** Expected share-card stills and the SHA-256 fingerprint of the source each one was rendered from. */
export function expectedShareAssets({
  stories = roleStories,
  records = passRecords,
  hangs = passHang,
  list = catalogue,
  read = repoFile,
} = {}) {
  const passTemplate = [
    String(RENDER_VERSION),
    read("public/profile/elias-evening-pass.webp"),
    read("src/components/parts/staff-pass.tsx"),
    read("src/components/parts/pass-clip.tsx"),
    read("src/app/fixtures/share-passes/page.tsx"),
    read("src/app/pass.css"),
    read("src/app/tokens.css"),
  ];

  const assets = {};

  for (const slug of roleStorySlugs) {
    const story = stories[slug];
    const record = records[slug];
    const hang = hangs[slug];
    const data = JSON.stringify({
      slug,
      short: record.short,
      lanyard: record.lanyard,
      role: story.role,
      dates: story.dates,
      panel: story.panel,
      hang,
      status: passStatus(hang.state),
    });
    assets[`pass-${slug}.png`] = {
      kind: "pass",
      slug,
      file: `${SHARE_ASSET_DIR}/pass-${slug}.png`,
      fingerprint: sha256([...passTemplate, data]),
    };
  }

  for (const still of objectStills({ list, read })) assets[still.name] = still;

  return assets;
}

/** Pure staleness check, returning one sentence per problem; empty when every committed still matches live inputs. */
export function shareAssetProblems(manifest, expected, filesOnDisk) {
  const problems = [];
  if (!manifest || typeof manifest !== "object" || !manifest.assets || typeof manifest.assets !== "object") {
    return [`${SHARE_MANIFEST_PATH} is missing or unreadable.`];
  }
  if (manifest.version !== RENDER_VERSION) {
    problems.push(`${SHARE_MANIFEST_PATH} is render version ${manifest.version}, expected ${RENDER_VERSION}.`);
  }
  for (const [name, spec] of Object.entries(expected)) {
    const recorded = manifest.assets[name];
    if (!recorded) {
      problems.push(`${spec.file} is missing from ${SHARE_MANIFEST_PATH}.`);
      continue;
    }
    if (recorded.fingerprint !== spec.fingerprint) {
      problems.push(`${spec.file} is stale: its ${spec.kind} content changed since it was rendered.`);
    }
    if (spec.kind === "object" && !recorded.box) {
      problems.push(`${spec.file} has no box in ${SHARE_MANIFEST_PATH}.`);
    }
    if (spec.anchor && !recorded.anchor) {
      problems.push(`${spec.file} has no anchor in ${SHARE_MANIFEST_PATH}.`);
    }
    const disk = filesOnDisk.get(name);
    if (!disk) {
      problems.push(`${spec.file} does not exist on disk.`);
    } else if (disk.width !== recorded.width || disk.height !== recorded.height) {
      problems.push(`${spec.file} is ${disk.width}×${disk.height}, but ${SHARE_MANIFEST_PATH} records ${recorded.width}×${recorded.height}.`);
    }
  }
  for (const name of Object.keys(manifest.assets)) {
    if (!(name in expected)) problems.push(`${SHARE_MANIFEST_PATH} lists unexpected asset "${name}".`);
  }
  return problems;
}
