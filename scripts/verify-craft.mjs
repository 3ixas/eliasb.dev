import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// The craft bar's numbers, read from the CSS (docs/design/DESIGN.md, "Controls" and "Motion"). It cannot judge feel, so it
// holds only what a value can prove: the one focus ring, the two timing curves and the length of every feedback
// transition. Under a second, and nothing in it can flake.

const SPRING = 'cubic-bezier(.3,1.5,.4,1)';
const OUT = 'cubic-bezier(.22,1,.36,1)';
const FEEDBACK_MS = [100, 250];

/**
 * The one ring (DESIGN.md "Controls"): 2 px cobalt at 3 px offset, taking a field's ink where it sits on a field. The page-wide
 * rule in shell.css gives it to anything without its own; parts.css gives it to the controls.
 */
const RING = { colour: 'var(--cobalt)', offset: '3px', page: ':where([data-site] :focus-visible)', controls: ':where(.pill, .button, .text-link, .row):focus-visible' };

/** Selectors whose focus ring differs, and exactly how. */
const ringExceptions = [
  { selector: '.zoom__close:focus-visible', colour: '#fff', why: 'the Close button sits on a dark scrim' },
  { selector: '.resume__sheet :focus-visible', colour: 'var(--sheet-focus)', why: 'the Résumé sheet is paper with its own ink' },
  { selector: '.resume__obj:focus-visible .resume__obj-in', colour: 'var(--sheet-focus)', why: "a Résumé object's ring goes round the drawing, not its touch box, on the sheet's paper" },
  { selector: '.handle:focus-visible', colour: '#fff', why: "a picture's object sits on the picture's own light and dark; a near-black halo rings the white" },
  { selector: '.sc-obj:focus-visible', colour: '#fff', why: "an archive scene's object sits on the scene's own light and dark, as a picture's object does; a near-black halo rings the white" },
  { selector: '.essay .field :focus-visible', colour: 'var(--fi)', why: "a Role story's scene sits on its employer's colour, where cobalt would not hold 3:1" },
  { selector: '.key--field:focus-visible', colour: '#060a14', why: "Argus Risk's New event sits on its picture's blue, where cobalt would not hold 3:1" },
  { selector: '.case-field :focus-visible', colour: 'var(--fi)', why: "a case study's opening sits on its project's colour, where cobalt would not hold 3:1" },
  { selector: '.thr-calc :focus-visible', colour: '#2443d6', why: "Threshold's calculator is light paper in both themes, so it keeps the light theme's cobalt" },
];

/**
 * Transitions that are motion, not feedback: things that arrive, fold, glide or swing, each judged by the motion
 * specs and the interruption walk instead. A new transition outside 100 to 250 ms fails until it is brought in or named here.
 */
const motionTransitions = [
  ['.site-header__bar', 'the header goes away on the way down and returns on the way up (DESIGN.md "The header")'],
  ['.theme-control svg', 'the Eclipse turns a little under a hovering pointer'],
  ['.say-hello__drawing', "a Say hello object lifts on a spring under hover or focus"],
  ['.scene__moon', 'the late scene arrives'],
  ['.eclipse__', 'the Eclipse flips the theme'],
  ['.pass', 'a staff pass leans on hover (DESIGN.md "Motion")'],
  ['.pass__sheen', 'a staff pass catches the light'],
  ['[data-grow] .bar', 'bars to scale grow from the left'],
  ['.roll__strip', 'a figure rolls its digits to its value'],
  ['.roll__face > span', 'the digits a rolling figure gains fade in'],
  ['[data-grow] .measure--ms', 'a latency fills in its own time'],
  ['[data-grow] :is(.measure--days', 'working days arrive a square at a time, minutes a tick at a time'],
  ['.sim__plot[data-armed] .sim__bin i[data-landed]', "the simulation's endpoints land as dots"],
  ['.sim__plot[data-armed] .sim__price[data-pricing]', "the simulation's price follows the mean so far and settles"],
  ['.sf__items-lit', "a thousand code items are reviewed a row at a time"],
  ['::view-transition-group(zoom-shot)', 'a screenshot grows from where it sits and returns there (DESIGN.md "Motion")'],
  ['::view-transition-group(.route-title)', 'a panel title carries across to its page (DESIGN.md "Motion")'],
  ['::view-transition-group(.route-title-swap)', 'a short panel name crossfades into a longer page title (DESIGN.md "Motion")'],
  [':root[data-theme-changing]', 'the theme changes'],
  ['.section-heading__mark::after', "the current section's cobalt line draws under its heading (DESIGN.md \"Section headings\")"],
  ['.guest__side', "the visitor's pass turns over on its strap"],
  ['.copy-button__room', 'Copy rolls up and Copied rolls in under it, as on a departure board'],
  ['.handle', "a picture's object moves aside as the picture turns, on a spring (DESIGN.md \"Pictures\")"],
  ['.plate__pic::after', 'a picture catches the light where the pointer is, and lets it go'],
  ['.plate__pic--threshold .plate__shot', "Threshold's screens give way to each other as its link is built"],
  ['.jar__fill', "Threshold's jar fills a month at a time, on a spring"],
  ['.gj__hop', "the lid of Threshold's glass jar lifts clear for its notes, or leans off it when nothing more is needed (calm climb)"],
  ['.book__box', "Off the clock's book turns a little to its pointer (calm climb)"],
  ['.ticket', "Off the clock's ticket is drawn up a little from its ground (calm climb)"],
  ['.print__paper', "Off the clock's print comes up large from where it leans, and goes back (calm climb)"],
  ['.stream__tags li', "an Argus Risk tick tips on its string as it goes stale, on a spring"],
  ['.tag__ring .tag__left', "a tick's ring empties a second at a time"],
  ['.thr-jar__', "a case study's jar fills a month at a time and its line moves to the upfront cost"],
  ['.arg-tags li', "an Argus Risk tick tips on its string as it goes stale, on a spring"],
  ['.arg-tag__ring .arg-tag__left', "a tick's ring empties a second at a time"],
  ['.pencil svg', "the pencil on Threshold's picture leans in to write and lifts away"],
  ['.writ > *', "what the pencil wrote and the note it covers give way to each other"],
  ['.hw, .hw-n', "a phrase of Where I'm headed's lead takes its strand's colour as the strand lights"],
  [':root[data-v="1"] body .headed__parts > li > :is(h3, p, a)', "a part of Where I'm headed comes forward with its cord, at the cord's pace"],
  ['.fs__branch', "BNP Paribas's Role story's flag: the ink leaves one path and runs the other as the switch is thrown (calm climb)"],
  ['.yr__head::before', "a year's air comes up behind its tag as the archive's strand reaches it"],
  ['.yr__tiles i', "a year's tile takes its project's colour as the archive's strand reaches it"],
  ['.tl__ties', "a project's knot fills and its stitch draws as the archive's strand reaches it"],
  ['.resume__art', "a Résumé object lifts, tips or turns on a spring under a hover or its text link's focus"],
  ['.tro-dp__note', "Threshold's deposit notes are laid on their weeks, or lifted off them, a note at a time"],
  ['.fsx__div', "Flowtime's card-index divider lifts out of its box, or drops back, under a press of its tab"],
];

const normal = (value) => value.replace(/\s+/g, '').replace(/(^|[^\d])0\./g, '$1.');
const cssFiles = () => readdirSync('src/app').filter((name) => name.endsWith('.css')).map((name) => `src/app/${name}`);
const readCss = () => Object.fromEntries(cssFiles().map((path) => [path, readFileSync(path, 'utf8')]));

/** Every rule that holds only declarations, with the innermost selector, wherever an at-rule wraps it. */
function* rules(css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selector, body] of bare.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations = Object.fromEntries(body.split(';').map((text) => text.split(/:(.*)/s)).filter(([, value]) => value !== undefined).map(([name, value]) => [name.trim(), value.trim()]));
    yield { selector: selector.trim().replace(/\s+/g, ' '), declarations };
  }
}

const milliseconds = (token) => (token.endsWith('ms') ? parseFloat(token) : parseFloat(token) * 1000);

/** The durations a `transition` shorthand or `transition-duration` declares (the first time in each item; the second is a delay). */
function durationsOf(name, value) {
  if (name === 'transition-duration') return value.split(',').map((item) => milliseconds(item.trim()));
  return splitTop(value).map((item) => milliseconds(item.match(/(?:^|\s)(-?[\d.]+m?s)(?=\s|$)/)?.[1] ?? '0s'));
}

/** Splits on commas outside brackets, so `cubic-bezier(a, b)` stays whole. */
function splitTop(value) {
  const parts = [];
  let depth = 0;
  let start = 0;
  [...value].forEach((char, index) => {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  });
  parts.push(value.slice(start));
  return parts.map((part) => part.trim());
}

/**
 * Calm climb: under the variant the one ring is `--ring`, cobalt (calm-ground.css), and `--ring-on-paper` where the
 * ground is paper in both themes. Anywhere else a rule falls back to the colour it always had, and that is what is held here.
 */
const withoutVariant = (value) => value?.replace(/var\(--ring(?:-on-paper)?, (.+)\)$/, '$1').replace(/var\(--ring\)$/, RING.colour);

/** Everything the CSS gets wrong, as sentences naming the file and selector. */
export function craftProblems(files) {
  const problems = [];
  const allRules = Object.entries(files).flatMap(([path, css]) => [...rules(css)].map((rule) => ({ ...rule, path })));

  // One focus ring.
  for (const selector of [RING.page, RING.controls]) {
    const rule = allRules.find((entry) => entry.selector === selector);
    if (withoutVariant(rule?.declarations.outline) !== `2px solid ${RING.colour}` || rule?.declarations['outline-offset'] !== RING.offset) {
      problems.push(`The focus ring (\`${selector}\`) must be \`outline: 2px solid ${RING.colour}\` at \`outline-offset: ${RING.offset}\`.`);
    }
  }
  for (const { path, selector, declarations } of allRules) {
    if (!selector.includes(':focus-visible')) continue;
    if (!Object.keys(declarations).some((name) => name.startsWith('outline'))) continue;
    if (selector.includes('section[tabindex="-1"]')) {
      if (declarations.outline !== 'none') problems.push(`${path}: \`${selector}\` is the one place the ring may be none.`);
      continue;
    }
    const exception = ringExceptions.find((entry) => selector.endsWith(entry.selector) || selector === entry.selector);
    const width = declarations.outline?.match(/^(\S+) solid (.+)$/);
    const colour = withoutVariant(declarations['outline-color'] ?? width?.[2]);
    const offset = declarations['outline-offset'];
    const expectedColour = exception?.colour ?? RING.colour;
    if (width && width[1] !== '2px') problems.push(`${path}: \`${selector}\` has a ${width[1]} focus ring; the one ring is 2px.`);
    if (declarations['outline-width'] && declarations['outline-width'] !== '2px') problems.push(`${path}: \`${selector}\` has a ${declarations['outline-width']} focus ring; the one ring is 2px.`);
    if (offset !== undefined && offset !== RING.offset) problems.push(`${path}: \`${selector}\` has a focus ring offset of ${offset}; it must be ${RING.offset}.`);
    if (colour !== undefined && colour !== expectedColour) problems.push(`${path}: \`${selector}\` has a ${colour} focus ring; it must be ${expectedColour}${exception ? '' : ' (named exceptions are in verify-craft.mjs)'}.`);
  }

  // The two curves, wherever they are declared.
  for (const { path, selector, declarations } of allRules) {
    if (declarations['--spring'] !== undefined && normal(declarations['--spring']) !== SPRING) problems.push(`${path}: \`${selector}\` sets --spring to ${declarations['--spring']}; it is ${SPRING}.`);
    if (declarations['--out'] !== undefined && normal(declarations['--out']) !== OUT) problems.push(`${path}: \`${selector}\` sets --out to ${declarations['--out']}; it is ${OUT}.`);
  }
  const springs = allRules.filter(({ declarations }) => declarations['--spring'] !== undefined);
  if (springs.length === 0) problems.push('No rule sets --spring.');

  // Feedback transitions are 100 to 250 ms; view-transition groups outside that window must also be named.
  const durationProps = (selector) =>
    selector.includes('::view-transition-group') ? ['transition', 'transition-duration', 'animation-duration'] : ['transition', 'transition-duration'];
  for (const { path, selector, declarations } of allRules) {
    for (const name of durationProps(selector)) {
      const value = declarations[name];
      if (value === undefined || value === 'none') continue;
      if (value.includes('!important')) continue;
      const bad = durationsOf(name, value).filter((ms) => ms !== 0 && (ms < FEEDBACK_MS[0] || ms > FEEDBACK_MS[1]));
      if (bad.length === 0) continue;
      if (motionTransitions.some(([part]) => selector.includes(part))) continue;
      problems.push(`${path}: \`${selector}\` transitions over ${bad.join(' and ')} ms; feedback is ${FEEDBACK_MS[0]} to ${FEEDBACK_MS[1]} ms (a motion that is not feedback is named in verify-craft.mjs).`);
    }
  }
  // A named motion that no longer exists is a stale exception.
  for (const [part] of motionTransitions) {
    if (!allRules.some(({ selector, declarations }) => selector.includes(part) && durationProps(selector).some((prop) => prop in declarations)))
      problems.push(`The motion exception \`${part}\` matches no transition; remove it from verify-craft.mjs.`);
  }

  return problems;
}

const files = readCss();
const problems = craftProblems(files);
assert.deepEqual(problems, [], `The craft bar does not hold:\n- ${problems.join('\n- ')}`);

// Each check is shown failing on a deliberate break, so a gate that has gone blind is caught here.
const broken = (path, from, to) => {
  assert.ok(files[path].includes(from), `${path} no longer contains ${from}`);
  return { ...files, [path]: files[path].replace(from, to) };
};
const mustFail = (name, changed, pattern) => assert.ok(craftProblems(changed).some((problem) => pattern.test(problem)), `The ${name} check did not fail on its deliberate break`);
mustFail('focus ring width', broken('src/app/shell.css', ':where([data-site] :focus-visible) {\n  outline: 2px solid var(--ring, var(--cobalt));', ':where([data-site] :focus-visible) {\n  outline: 3px solid var(--ring, var(--cobalt));'), /focus ring/);
mustFail('focus ring offset', broken('src/app/zoom.css', '.zoom__dialog .zoom__close:focus-visible {\n  outline-color: #fff;', '.zoom__dialog .zoom__close:focus-visible {\n  outline-color: #fff;\n  outline-offset: 4px;'), /offset/);
mustFail('controls ring offset', broken('src/app/parts.css', '  outline: 2px solid var(--ring, var(--cobalt));\n  outline-offset: 3px;', '  outline: 2px solid var(--ring, var(--cobalt));\n  outline-offset: 2px;'), /focus ring/);
mustFail('field ring colour', broken('src/app/case-study.css', '.case-field :focus-visible {\n  outline-color: var(--fi);', '.case-field :focus-visible {\n  outline-color: var(--cobalt);'), /var\(--fi\)/);
mustFail('spring', broken('src/app/tokens.css', '--spring: cubic-bezier(.3, 1.5, .4, 1);', '--spring: cubic-bezier(.3, 1.4, .64, 1);'), /--spring/);
mustFail('feedback timing', broken('src/app/parts.css', 'transition: background-color 150ms var(--out);', 'transition: background-color 400ms var(--out);'), /400 ms/);
mustFail('view-transition naming', broken('src/app/zoom.css', '::view-transition-group(zoom-shot)', '::view-transition-group(unnamed-shot)'), /280 ms/);

console.log('Craft checks passed: one focus ring, the site curves and feedback within 100 to 250 ms.');
