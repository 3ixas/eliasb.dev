// The two-way copy gate (docs/review/2026-12-07-copy-deck/TAKE-D-COPY.md, "The gate" and S12), switched on one deck
// surface at a time. For a surface that is on, it fails both ways: on a visitor-facing string that is missing from that
// surface's section of the live deck (docs/content/redesign-copy.md), and on a deck line that has left the source. It also
// fails on words written straight into the surface's components rather than read from its typed content modules, since
// those are the strings the deck could never see.
//
// The deck's format for a surface that is on: its section is the `## <surface>` heading's, as TAKE-D-COPY.md names it, and
// its words are in tables with a `Copy` column. A Copy cell holds only the copy: its strings parted by ` · `, `{braces}`
// around live values, and nothing else (notes go in the Where column). `- Name: words` bullets count as lines too.
import ts from "typescript";

/**
 * The text of a deck's `## heading` section, up to the next `## `; null when there is none. Each `### ` subsection named
 * in `without` is left out, up to the next `### ` or the section's end: rows a later slice switches on with its surface.
 */
export function deckSection(markdown, heading, without = []) {
  const lines = markdown.split("\n");
  const start = lines.findIndex((line) => line === `## ${heading}`);
  if (start === -1) return null;
  const end = lines.findIndex((line, index) => index > start && line.startsWith("## "));
  let skipping = false;
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .filter((line) => {
      if (line.startsWith("### ")) skipping = without.includes(line.slice(4));
      return !skipping;
    })
    .join("\n");
}

/** The surfaces TAKE-D-COPY.md deals with: its `## ` headings before its "Settled with Elias" record. */
export function deckSurfaces(markdown) {
  const headings = markdown.split("\n").filter((line) => line.startsWith("## ")).map((line) => line.slice(3));
  return headings.slice(0, headings.indexOf("Settled with Elias"));
}

const cells = (line) => line.split("|").slice(1, -1).map((cell) => cell.trim());

/**
 * Every line of copy a deck section lists: each string of every Copy cell and every bullet, parted on ` · `. A part
 * that is only live values (`{Jul 2025}`) holds nothing fixed to check, and as a pattern would match anything, so it
 * is left out; a fixed figure (`−40%`) is copy like any word.
 */
export function deckLines(section) {
  const lines = [];
  let copyColumn = -1;
  for (const line of section.split("\n")) {
    if (!line.startsWith("|")) {
      copyColumn = -1;
      const bullet = line.match(/^- [^:]+: (.+)$/)?.[1];
      if (bullet) lines.push(...bullet.split(" · "));
      continue;
    }
    const row = cells(line);
    if (copyColumn === -1) {
      copyColumn = row.indexOf("Copy");
      if (copyColumn === -1) copyColumn = -2;
      continue;
    }
    if (copyColumn < 0 || row.every((cell) => /^-+$/.test(cell))) continue;
    lines.push(...row[copyColumn].split(" · ").map((part) => part.trim()));
  }
  return lines.map((line) => line.replace(/\*/g, "").trim()).filter((line) => hasCopy(line.replace(/\{[^}]*\}/g, "")));
}

/** A deck line as a whole-string pattern: its `{live values}` match any text, and nothing else may differ. */
const pattern = (line) => new RegExp(`^${line.split(/\{[^}]*\}/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]+?")}$`);

/** The attributes whose words a visitor reads or hears. */
const spokenAttributes = new Set(["alt", "title", "placeholder", "label", "aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "aria-placeholder"]);
/** Copy is anything with a letter or a figure in it ("Work", "−40%", "404"); punctuation alone ("—", " · ") is not. */
const hasCopy = (text) => /[\p{L}\p{N}]/u.test(text);

/**
 * Words written straight into a component: JSX text, or a string given as a JSX child or a spoken attribute, including
 * a string either side of a condition (`a ? "Yes" : copy.no`, `copy.x ?? "Fallback"`) and a template literal's text. A
 * string passed to a call (`format("en-GB")`) is an argument, not words, so it is left alone.
 */
export function hardCodedStrings(path, source) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const at = (node) => `${path}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`;
  /** The words an expression would show as they stand: its string literals and template text, through conditions and `+`. */
  const words = (node) => {
    if (!node) return [];
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text];
    if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.flatMap((span) => [...words(span.expression), span.literal.text])];
    if (ts.isParenthesizedExpression(node)) return words(node.expression);
    if (ts.isConditionalExpression(node)) return [...words(node.whenTrue), ...words(node.whenFalse)];
    const either = [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.PlusToken];
    if (ts.isBinaryExpression(node) && either.includes(node.operatorToken.kind)) return [...words(node.left), ...words(node.right)];
    return [];
  };
  const record = (node, texts) => texts.filter(hasCopy).forEach((text) => found.push([at(node), text.trim()]));
  const visit = (node) => {
    if (ts.isJsxText(node) && hasCopy(node.text)) found.push([at(node), node.text.trim()]);
    if (ts.isJsxExpression(node) && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))) record(node, words(node.expression));
    if (ts.isJsxAttribute(node) && spokenAttributes.has(node.name.getText(file))) {
      const value = node.initializer && ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      record(node, words(value));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/**
 * What is wrong with one surface that is on: `section` is its deck section (null when the deck has none), `strings` every
 * visitor-facing string its source gives (its typed modules' words and its built strings), and `files` its components'
 * source by path. Source strings are parted on ` · ` as the deck's cells are, and each part must be a whole deck line
 * (its live values aside), and each deck line a whole part: a word or figure dropped or added on either side fails.
 * Punctuation alone is not copy.
 */
export function twoWayProblems({ surface, section, strings, files }) {
  if (section === null) return [`${surface}: the gate is on, but docs/content/redesign-copy.md has no "## ${surface}" section`];
  const lines = deckLines(section).map((line) => ({ line, matches: pattern(line) }));
  // A part that is only live values holds nothing fixed to check, on either side.
  const parts = strings.flatMap((text) => text.split(" · ").map((part) => part.trim())).filter((part) => hasCopy(part.replace(/\{[^}]*\}/g, "")));
  const problems = [];
  for (const part of new Set(parts)) {
    if (!lines.some(({ matches }) => matches.test(part))) problems.push(`${surface}: "${part}" is in the source but missing from the deck`);
  }
  for (const { line, matches } of lines) {
    if (!parts.some((part) => matches.test(part))) problems.push(`${surface}: the deck line "${line}" has left the source`);
  }
  for (const [path, source] of Object.entries(files)) {
    for (const [where, text] of hardCodedStrings(path, source)) problems.push(`${surface}: ${where} writes "${text}" in the component; read it from the surface's content module`);
  }
  return problems;
}
