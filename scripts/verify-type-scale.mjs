// Every size in src/app/*.css, in `font-size` or in the `font` shorthand, must be one the check can vouch for
// (docs/design/DESIGN.md, "Type"). Page text under 24 px is a type token from tokens.css; from 24 px, display type may be
// a px size or a clamp(). Print on an object may be any size, in the object's own unit. Nothing is under 13 px.
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../src/app/", import.meta.url);
/** Under this, text uses the steps; from it, display type may be fluid. */
const displayFrom = 24;
/** Nothing a visitor reads is smaller (DESIGN.md "Type", "One floor"). */
const floor = 13;

const problems = [];

// The scale: every --type-* token tokens.css defines, at every width it is set for.
// A token is a px size of at least the floor, or a clamp() whose least size is at least the floor.
const typeTokens = new Set();
readFileSync(new URL("tokens.css", dir), "utf8").split("\n").forEach((line, index) => {
  const [, name, value] = line.match(/^\s*(--type-[\w-]+):\s*([^;]+);/) ?? [];
  if (!name) return;
  typeTokens.add(name);
  if (/^var\(--type-[\w-]+\)$/.test(value.trim())) return;
  const least = Number(value.trim().match(/^(?:clamp\(\s*)?(\d*\.?\d+)px/)?.[1]);
  if (!(least >= floor)) problems.push(`tokens.css:${index + 1} ${name}: ${value.trim()} is not a px size or clamp() of at least ${floor} px`);
});
// The scale's steps, by name (DESIGN.md "Type"). A step added to or taken from tokens.css is added to or taken from this
// list in the same change, so the count always follows the tokens. Close-out retires the steps only the old surfaces read.
const scale = [
  "heading", "opening", "title", "section", "panel", "figure", "prose", "takeaway", "aside", "lede", "lead", "quote",
  "row", "hello", "name", "link", "body", "ui", "note", "small", "label",
].map((step) => `--type-${step}`);
const missing = scale.filter((name) => !typeTokens.has(name));
const extra = [...typeTokens].filter((name) => !scale.includes(name));
if (missing.length) problems.push(`tokens.css lacks ${missing.join(", ")}, which the scale names`);
if (extra.length) problems.push(`tokens.css defines ${extra.join(", ")}, which the scale in verify-type-scale.mjs does not name`);

/**
 * Print on an object is drawn to the object, in its own unit (`--u`, `cqi`, `em` of a card), so it may be any size from the
 * floor up. These stylesheets draw objects; every other one sets the page, whose text stays on the steps.
 */
const objects = new Set([
  "argus-objects", "flowtime-objects", "guest-pass", "jar", "joveen-objects", "lightbox", "optegra-objects", "pass", "plotter", "price-line",
  "role-story-objects", "scarf", "still-life", "swing-tags", "threshold-objects", "trial-lens", "wind-up-timer",
].map((name) => `${name}.css`));

/** The least size a value can come to in px, or undefined where it follows a unit this can't resolve. */
const least = (size) => {
  const px = size.match(/^(?:(?:clamp|max)\(\s*)?(\d*\.?\d+)px/)?.[1];
  return px === undefined ? undefined : Number(px);
};

for (const file of readdirSync(dir).filter((name) => name.endsWith(".css"))) {
  readFileSync(new URL(file, dir), "utf8").split("\n").forEach((line, index) => {
    // The size in `font-size`, or in the `font` shorthand: what stands before the line height or the face.
    const size = (line.match(/^\s*font-size:\s*([^;]+);/)?.[1] ?? line.match(/^\s*font:\s*(?:(?:italic|normal|\d{3})\s+)*((?:[\w-]+\((?:[^()]|\([^()]*\))*\)|[\d.]+[a-z%]+))\s*(?:\/|var|[A-Z"'])/)?.[1])?.trim();
    if (!size || size === "0" || size === "inherit") return;
    const at = `${file}:${index + 1} font-size: ${size}`;
    const token = size.match(/^var\((--type-[\w-]+)\)$/)?.[1];
    if (token) {
      if (!typeTokens.has(token)) problems.push(`${at} uses ${token}, which is not a type token`);
      return;
    }
    const px = least(size);
    if (px !== undefined && px < floor) problems.push(`${at} can fall under the ${floor} px floor`);
    else if (!objects.has(file) && !(px >= displayFrom)) problems.push(`${at} is page text off the steps`);
  });
}

if (problems.length) {
  console.error(`${problems.join("\n")}\nUse a --type-* token from tokens.css.`);
  process.exit(1);
}
console.log(`Type scale check passed: every font-size is a type token (${typeTokens.size}, none under ${floor} px), a display size of ${displayFrom} px or more, or print on an object.`);
