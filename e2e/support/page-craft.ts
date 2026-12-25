import type { Page } from "@playwright/test";

/*
 * What a page's small details measure as, for page-craft.spec.ts. Every reader returns sentences naming the text or part at
 * fault and by how much, so a failure says what to look at. They read a page at rest: `atRest` walks to the foot first, so
 * everything that assembles, loads or draws on the way down has done so.
 */

/** Every kind of page: each long-form page has objects of its own, so all of them are read. */
export const pages = [
  "/",
  "/work/bnp-paribas",
  "/work/joveen",
  "/work/optegra",
  "/things-i-make",
  "/things-i-make/threshold",
  "/things-i-make/argus-risk",
  "/things-i-make/flowtime",
  "/resume",
  "/nothing-here",
] as const;

export const rolePages = pages.filter((route) => route.startsWith("/work/"));
export const casePages = pages.filter((route) => route.startsWith("/things-i-make/"));

/** The page's corner sizes (DESIGN.md "Controls"): boxes, pictures and buttons, then thumbnails and small controls. */
const BOX = 12;
const SMALL = 6;
const BUTTON_HEIGHT = 44;

/**
 * Boxes that may hide what passes their sides though they are not as wide as the screen. A new one fails until it is taken
 * away or named here with its reason.
 */
const frames = [
  [".plate__pic", "a framed picture: its scene is cropped by its frame"],
  [".crop, .crop__in", "an enlarged piece of a page on the archive, cut to its own edges"],
  [".field", "a framed picture on a long-form page"],
  [".lb__pane", "the lightbox's glass: the films are lit only where they pass over it"],
  [".pass__card, .visitor__face, .guest__glare", "a pass holds its photo and light inside its card"],
  [".next-panel", "the next page's panel holds its colour inside its corners"],
  [".story-open__meta, .dot-line", "a line of parts hides the dot that would start a line"],
] as const;

/** Text that lies under other text by design. */
const layered = [
  [".sw", "Argus Risk's tags hang from bars whose words pass behind them"],
  [".leaf-face", "Off the clock's calendar leaves lie on each other"],
] as const;

/** Parts that must keep clear of the words beside them, and by how many pixels. A pair is only read where both are shown side by side. */
const clearances = [
  { route: "/work/joveen", words: ".story-open__lede", part: ".lb__curl", gap: 24 },
  { route: "/work/joveen", words: ".story-open .results", part: ".lb__curl", gap: 24 },
  { route: "/things-i-make/threshold", words: ".ja__where, .ja__big", part: ".gj__tag", gap: 16 },
] as const;

export async function atRest(page: Page, route: string) {
  await page.goto(route);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const step = innerHeight * 0.7;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  });
}

/** Boxes on the page, other than the screen itself, that cut off whatever passes their sides. */
export const sideClips = (page: Page) =>
  page.evaluate(
    (allowed) => {
      // The page without the room it keeps for a scrollbar.
      const screen = document.body.getBoundingClientRect().width;
      const problems: string[] = [];
      for (const box of document.querySelectorAll<HTMLElement>("main, main :not(canvas, img, video, input, select, svg, svg *)")) {
        const { overflowX } = getComputedStyle(box);
        if (overflowX !== "clip" && overflowX !== "hidden") continue;
        if (!box.checkVisibility({ visibilityProperty: true })) continue;
        const { left, right, width } = box.getBoundingClientRect();
        // Small windows inside an object (a lens's half, a digit's roll) are how it is drawn.
        if (width < Math.min(600, screen * 0.6) || width >= screen - 1 || (left <= 1 && right >= screen - 1)) continue;
        // Named boxes only: one drawn inside a named frame still answers for itself.
        if (allowed.some((selector) => box.matches(selector))) continue;
        problems.push(`<${box.localName} class="${box.className}"> is ${Math.round(width)} px wide and cuts off what passes its sides; only the screen's edge may.`);
      }
      return problems;
    },
    frames.map(([selector]) => selector),
  );

/** Words, or parts of them, that a box hides, and words printed across other words. */
export const spoiltText = (page: Page) =>
  page.evaluate(
    (allowed) => {
      type Box = { left: number; top: number; right: number; bottom: number };
      const problems: string[] = [];
      const lines: (Box & { element: Element; text: string })[] = [];
      const walker = document.createTreeWalker(document.querySelector("main")!, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const element = node.parentElement!;
        const text = node.data.trim().replace(/\s+/g, " ").slice(0, 60);
        // Words set along a path have one box for a whole curve, which says nothing about where they are.
        if (!text || element.closest("script, style, noscript, option, title, desc, textPath")) continue;
        if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          if (rect.width < 3 || rect.height < 5) continue;
          const seen: Box = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
          let hiddenBy: Element | undefined;
          for (let box: Element | null = element; box && box !== document.body; box = box.parentElement) {
            const style = getComputedStyle(box);
            const edge = box.getBoundingClientRect();
            // One pixel square: words kept for a screen reader.
            if (edge.width <= 2) {
              hiddenBy = undefined;
              seen.right = seen.left;
              break;
            }
            if (style.overflowX !== "visible" && (edge.left > seen.left || edge.right < seen.right)) {
              seen.left = Math.max(seen.left, edge.left);
              seen.right = Math.min(seen.right, edge.right);
              hiddenBy = box;
            }
            if (style.overflowY !== "visible" && (edge.top > seen.top || edge.bottom < seen.bottom)) {
              seen.top = Math.max(seen.top, edge.top);
              seen.bottom = Math.min(seen.bottom, edge.bottom);
              hiddenBy = box;
            }
          }
          const lost = Math.max(rect.width - (seen.right - seen.left), rect.height - (seen.bottom - seen.top));
          if (hiddenBy && lost > 4) problems.push(`"${text}" is cut off by <${hiddenBy.localName} class="${hiddenBy.getAttribute("class") ?? ""}">.`);
          if (seen.right - seen.left < 3 || seen.bottom - seen.top < 3) continue;
          // The room above and below the letters is not the letters.
          const slack = (seen.bottom - seen.top) * 0.22;
          lines.push({ ...seen, top: seen.top + slack, bottom: seen.bottom - slack, element, text });
        }
      }
      lines.forEach((a, index) => {
        if (allowed.some((selector) => a.element.closest(selector))) return;
        for (const b of lines.slice(index + 1)) {
          // The same words drawn twice are one engraved word and its highlight.
          if (a.text === b.text || a.element.contains(b.element) || b.element.contains(a.element)) continue;
          const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (across > 2 && down > 1) problems.push(`"${a.text}" and "${b.text}" are printed across each other.`);
        }
      });
      return [...new Set(problems)];
    },
    layered.map(([selector]) => selector),
  );

/** Words closer than their clearance to the object beside them. */
export const crowdedText = (page: Page, route: string) =>
  page.evaluate(
    (pairs) =>
      pairs.flatMap(({ words, part, gap }) => {
        const parts = [...document.querySelectorAll(part)].map((element) => element.getBoundingClientRect());
        const texts = [...document.querySelectorAll(words)];
        if (!parts.length || !texts.length) return [`Nothing matches ${parts.length ? words : part}: update page-craft.ts.`];
        const found = new Set<string>();
        for (const element of texts) {
          const range = document.createRange();
          range.selectNodeContents(element);
          for (const line of range.getClientRects()) {
            if (line.width < 3) continue;
            for (const box of parts) {
              const beside = line.bottom > box.top && line.top < box.bottom;
              const space = Math.max(box.left - line.right, line.left - box.right);
              if (beside && space < gap) found.add(`"${element.textContent!.trim().slice(0, 40)}" is ${Math.round(space)} px from ${part}; it needs ${gap}.`);
            }
          }
        }
        return [...found];
      }),
    clearances.filter((pair) => pair.route === route),
  );

/** Buttons off the one height or corner, and pictures and boxes off the page's corners. Drawn objects keep their own. */
export const mismatchedParts = (page: Page) =>
  page.evaluate(
    ({ box, small, height }) => {
      const problems = new Set<string>();
      const shown = (element: Element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const radius = (element: Element) => parseFloat(getComputedStyle(element).borderTopLeftRadius);
      const name = (element: Element) => `"${element.textContent!.trim().replace(/\s+/g, " ").slice(0, 24)}" (${element.localName}.${element.classList[0] ?? ""})`;
      for (const button of document.querySelectorAll<HTMLElement>("main :is(button, a, select)")) {
        if (!shown(button) || !button.textContent!.trim()) continue;
        const style = getComputedStyle(button);
        const outlined = style.borderTopStyle !== "none" && parseFloat(style.borderTopWidth) > 0 && style.borderTopColor !== "rgba(0, 0, 0, 0)";
        const filled = style.backgroundColor !== "rgba(0, 0, 0, 0)";
        // A button's size: anything larger is a card, a panel or an object that can be pressed.
        if ((!outlined && !filled) || button.offsetHeight > 60 || button.offsetHeight < 28 || radius(button) === 0) continue;
        if (button.offsetHeight !== height) problems.add(`${name(button)} is ${button.offsetHeight} px tall; a button is ${height}.`);
        if (radius(button) !== box) problems.add(`${name(button)} has ${radius(button)} px corners; a button has ${box}.`);
      }
      for (const image of document.querySelectorAll<HTMLImageElement>('main :is([class*="thumb"], .panel, .zoom, a:not([class]) > img)')) {
        // A round thumb is a slider's handle.
        if (!shown(image) || radius(image) >= image.offsetWidth / 2 || getComputedStyle(image).borderTopLeftRadius.endsWith("%")) continue;
        const wanted = image.offsetWidth < 100 ? small : box;
        if (radius(image) !== wanted)
          problems.add(`A ${image.offsetWidth} by ${image.offsetHeight} px box (${image.localName}.${image.classList[0] ?? ""}) has ${radius(image)} px corners; at its size they are ${wanted}.`);
      }
      return [...problems];
    },
    { box: BOX, small: SMALL, height: BUTTON_HEIGHT },
  );

/** Headings and paragraphs of the page's own text that start a few pixels off each other, or, on a phone, off the page's edge. */
export const strayEdges = (page: Page) =>
  page.evaluate(() => {
    const phone = innerWidth < 600;
    const edges = new Map<number, string>();
    for (const element of document.querySelectorAll<HTMLElement>(
      "main :is(h1, .section-heading, .essay__lead, .essay__prose > p, .story-open__lede, .story-open__meta, .essay__decision > .essay__words)",
    )) {
      if (!element.checkVisibility({ visibilityProperty: true }) || element.closest("figure")) continue;
      const left = Math.round(element.getBoundingClientRect().left * 10) / 10;
      if (!edges.has(left)) edges.set(left, element.textContent!.trim().replace(/\s+/g, " ").slice(0, 30));
    }
    const sorted = [...edges].sort(([a], [b]) => a - b);
    const near = phone ? 60 : 20;
    return sorted.slice(1).flatMap(([left, text], index) => {
      const [before, other] = sorted[index];
      return left - before > 0.5 && left - before < near ? [`"${text}" starts ${(left - before).toFixed(1)} px right of "${other}"; they should share an edge.`] : [];
    });
  });

/** Slanted words, which DESIGN.md's type rules leave out. Handwriting is a face of its own and stays upright too. */
export const slantedText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main *")]
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue!.trim()))
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && getComputedStyle(element).fontStyle !== "normal")
      .map((element) => `"${element.textContent!.trim().slice(0, 40)}" is in italics.`),
  );

/** Facts whose dot was typed between them. DotLine draws it, so it goes when the line breaks there; a receipt's head and the flag sheet's labels are printed on drawings, on one line. */
export const typedDots = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main *")]
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.nodeValue!.includes("·")))
      .filter((element) => element.checkVisibility({ visibilityProperty: true }) && !element.closest("svg, script, style, .tro-rc__head, .fs"))
      .map((element) => `"${element.textContent!.trim().slice(0, 50)}" has a dot typed in it; use DotLine.`),
  );

/** The footer's rows: the first thing on each hangs no more than 6 px off the page's edge, and the gaps along it are the same. */
export const unevenFoot = (page: Page) =>
  page.evaluate(() => {
    const edge = document.querySelector(".site-header__name")!.getBoundingClientRect().left;
    const drawing = document.querySelector(".site-foot .greeting svg")!.getBoundingClientRect();
    const words = document.querySelector(".site-foot .greeting__words")!.getBoundingClientRect();
    const links = [...document.querySelectorAll(".site-foot a")].map((link) => link.getBoundingClientRect());
    const row = [words, ...links].filter((box) => Math.abs(box.top + box.height / 2 - (links[0].top + links[0].height / 2)) < 12);
    const gaps = row.slice(1).map((box, index) => Math.round(box.left - row[index].right));
    const problems: string[] = [];
    if (new Set(gaps).size > 1) problems.push(`The gaps along the foot are ${gaps.join(", ")} px.`);
    if (words.left - drawing.right > 12) problems.push(`The greeting's words are ${Math.round(words.left - drawing.right)} px from its drawing.`);
    if (Math.abs(drawing.left - edge) > 6) problems.push(`The greeting's drawing is ${Math.round(drawing.left - edge)} px off the page's edge.`);
    return problems;
  });
