// Fingerprints the inputs that produce the committed share-card stills in public/share/ (DESIGN.md "Share cards and
// favicon"): the three Staff passes, and the three objects the other cards carry, each captured from its own page
// (Threshold's jar, Argus Risk's swing tag and Flowtime's timer; Things I make's card holds all three). The Résumé's small
// stills of them (public/work/objects) are cut from the same captures. Shared by scripts/render-share-assets.mjs and scripts/verify-share-assets.mjs.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories.ts";
import { passHang, passRecords, passStatus } from "../src/content/stretch/staff-pass.ts";

export const SHARE_ASSET_DIR = "public/share";
export const SHARE_MANIFEST_PATH = `${SHARE_ASSET_DIR}/manifest.json`;
export const RENDER_VERSION = 3;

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

/** Where the Résumé's stills live, and how tall each is. */
export const RESUME_STILL_DIR = "public/work/objects";
export const RESUME_STILL_HEIGHT = 420;

const drawn = (parts, styles) => ["src/app/tokens.css", ...styles.map((name) => `src/app/${name}.css`), ...parts.map((name) => `src/components/site/${name}`)];

/**
 * The objects captured from their pages: where each is, what to leave out of the picture, and the files that draw it. The
 * capture records the object's own box in the still (`frame` within it, or the whole: its shadow aside), which a card
 * places it by. `room` widens the shot where a part reaches further than a shadow does, and `resume` names the Résumé's
 * still of the same object.
 */
function objectStills({ read }) {
  return [
    {
      name: "jar.png",
      path: "/things-i-make/threshold",
      target: ".case-jar__stands",
      // Its lid's card swings at the side of the page's own words; the jar alone is the object here.
      hide: [".gj__tag", ".gj__string", ".gj__hang"],
      resume: "jar.webp",
      sources: drawn(["glass-jar.tsx", "glass-jar-build.ts", "jar-layers.tsx", "jar-geometry.ts", "savings-jar-parts.tsx"], ["jar"]),
    },
    {
      name: "swing-tag.png",
      path: "/things-i-make/argus-risk",
      target: ".sw__hung:has(.sw__card)",
      frame: ".sw__card",
      room: { top: 130 },
      resume: "tag.webp",
      sources: drawn(["swing-tags.tsx", "swing-tags-build.ts", "swing-tags-parts.tsx"], ["swing-tags"]),
    },
    {
      name: "timer.png",
      path: "/things-i-make/flowtime",
      target: ".case-timer__stands",
      resume: "timer.webp",
      sources: drawn(["wind-up-timer.tsx", "wind-up-timer-build.ts", "wind-up-timer-parts.tsx", "timer-layers.tsx"], ["wind-up-timer"]),
    },
  ].map((still) => ({
    kind: "object",
    ...still,
    file: `${SHARE_ASSET_DIR}/${still.name}`,
    fingerprint: sha256([String(RENDER_VERSION), ...still.sources.map(read)]),
  }));
}

/** Expected share-card stills and the SHA-256 fingerprint of the source each one was rendered from. */
export function expectedShareAssets({
  stories = roleStories,
  records = passRecords,
  hangs = passHang,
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

  for (const still of objectStills({ read })) assets[still.name] = still;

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
    if (spec.resume && !filesOnDisk.has(spec.resume)) {
      problems.push(`${RESUME_STILL_DIR}/${spec.resume} does not exist on disk.`);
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
