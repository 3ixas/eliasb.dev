import { expect, test, type Locator } from "@playwright/test";
import { sectionLinks } from "../src/components/site/sections";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { expectStableUnderResize } from "./support/resize";

/*
 * The ground (docs/design/DESIGN.md "Section headings" and "Motion"): the section heading and scroll assembly, on
 * /fixtures/parts, with the shared checks every surface reuses (support/resize.ts, support/reduced-motion.ts,
 * support/forced-colors.ts). Measured at 390 and 1440, either side of the wide breakpoint.
 */
const fixture = "/fixtures/parts";

test.beforeEach(({}, info) => {
  test.skip(!/-(390|1440)-/.test(info.project.name), "Measured at 390 and 1440");
});

/** Scrolls so that `y` px from the top of `target` sits `at` (0 to 1) down the screen. */
const bring = (target: Locator, at: number, y = 0) =>
  target.evaluate(
    (element, [at, y]) => window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top + y - window.innerHeight * at, behavior: "instant" }),
    [at, y] as const,
  );

test.describe("The section heading", () => {
  test("is an h2 named by its words alone, its drawing hidden, in Newsreader, large on the homepage", async ({ page }) => {
    await page.goto(fixture);
    for (const { id, label } of sectionLinks) {
      const heading = page.getByRole("heading", { level: 2, name: label, exact: true });
      await expect(heading).toHaveAttribute("id", `heading-${id}`);
      await expect(heading.locator(".section-heading__mark")).toHaveAttribute("aria-hidden", "true");
    }
    const width = page.viewportSize()!.width;
    await page.goto("/");
    const type = await page.locator("#work h2").evaluate((element) => ({ size: Number.parseFloat(getComputedStyle(element).fontSize), weight: getComputedStyle(element).fontWeight }));
    expect(type.size).toBeCloseTo(Math.min(64, Math.max(36, 0.044 * width)), 0);
    expect(type.weight).toBe("400");
  });

  test("marks the section being read, and only that one", async ({ page }) => {
    await page.goto(fixture);
    const assembly = page.locator("#assembly");
    await expect(assembly).not.toHaveAttribute("data-here");
    await bring(assembly, 0.3);
    await expect(assembly).toHaveAttribute("data-here", "");
    await expect(page.locator("[data-section-heading][data-here]")).toHaveCount(1);
  });
});

test.describe("With reduced motion, the ground is in its end state from the first frame", () => {
  test("every heading's drawing and words are whole, unmasked and in place", async ({ page }) => {
    await page.goto(fixture);
    // Each section's own drawing, so the longest (the week's seven days) is held to its end as well as the shortest.
    for (const { id } of sectionLinks) {
      const heading = page.locator(`#heading-${id}`);
      await expectEndState(
        heading,
        () =>
          heading.evaluate((element) => {
            const transformOf = (target: Element) => getComputedStyle(target).transform.replace("matrix(1, 0, 0, 1, 0, 0)", "none");
            const words = element.querySelector(".section-heading__words")!;
            const pieces = [...element.querySelectorAll(".mark")];
            return {
              written: element.getAttribute("data-asm-state"),
              heading: transformOf(element),
              mask: getComputedStyle(words).maskImage,
              drawn: pieces.length > 0,
              unfinished: pieces.map((piece) => `${getComputedStyle(piece).opacity} ${transformOf(piece)}`).filter((piece) => piece !== "1 none"),
            };
          }),
        { written: null, heading: "none", mask: "none", drawn: true, unfinished: [] },
      );
    }
  });

  test("a picture and words have assembled", async ({ page }) => {
    await page.goto(fixture);
    for (const part of ["assembly-picture", "assembly-words"]) {
      const target = page.locator(`[data-part="${part}"]`);
      await expectEndState(
        target,
        () => target.evaluate((element) => ({ written: element.getAttribute("data-asm-state"), opacity: getComputedStyle(element).opacity })),
        { written: null, opacity: "1" },
      );
    }
  });
});

test.describe("With motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test.beforeEach(({}, info) => {
    test.skip(!info.project.name.endsWith("-light"), "Motion is the same in both themes");
  });

  /** Rests with a part just under the window, where it is posed while the page is still and its animations are laid. */
  const under = (part: Locator) => bring(part, 1.3);
  /** How far in a part is, 0 to 1. */
  const shown = (part: Locator) => part.evaluate((element) => Number(getComputedStyle(element).opacity));

  for (const part of ["assembly-picture", "assembly-words"]) {
    test(`${part} comes in as it climbs the screen, is whole near the middle, and goes back the way it came`, async ({ page }) => {
      await page.goto(fixture);
      const target = page.locator(`[data-part="${part}"]`);
      await under(target);
      await expect.poll(() => shown(target)).toBeLessThan(0.05);
      await bring(target, 0.75);
      await expect.poll(() => shown(target)).toBeGreaterThan(0.05);
      expect(await shown(target)).toBeLessThan(1);
      // A picture is whole as it stands in the middle, so a tall one's top is a little higher than a line of words' is.
      await bring(target, part === "assembly-picture" ? 0.2 : 0.35);
      await expect.poll(() => shown(target)).toBe(1);
      await under(target);
      await expect.poll(() => shown(target)).toBeLessThan(0.05);
    });
  }

  test("nothing is restyled as the page scrolls: no part is written to", async ({ page }) => {
    await page.goto(fixture);
    const picture = page.locator('[data-part="assembly-picture"]');
    await under(picture);
    await expect.poll(() => shown(picture)).toBeLessThan(0.05);
    const writes = await page.evaluate(async () => {
      let count = 0;
      const watcher = new MutationObserver((records) => (count += records.length));
      watcher.observe(document.querySelector('[data-part="assembly-picture"]')!, { attributes: true, subtree: true });
      const from = document.querySelector('[data-part="assembly-picture"]')!.getBoundingClientRect().top + scrollY - innerHeight;
      for (let step = 0; step <= 20; step++) {
        window.scrollTo({ top: from + step * 30, behavior: "instant" });
        await new Promise((done) => requestAnimationFrame(done));
      }
      watcher.disconnect();
      return count;
    });
    expect(writes).toBe(0);
  });

  test("the resize check: what script measured is the same after 25 height changes while scrolling", async ({ page }) => {
    await page.goto(fixture);
    const picture = page.locator('[data-part="assembly-picture"]');
    await under(picture);
    await expect.poll(() => shown(picture)).toBeLessThan(0.05);
    const at = await picture.evaluate((element) => window.scrollY + element.getBoundingClientRect().top - innerHeight * 0.3);
    await expectStableUnderResize(
      page,
      async () => ({ here: await page.evaluate(() => document.querySelector("[data-section-heading][data-here]")?.id ?? null), shown: (await shown(picture)).toFixed(1) }),
      { at },
    );
  });
});

test.describe("Forced colours", () => {
  test.use({ forcedColors: "active" });
  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("a heading's drawing keeps its pieces and the section being read keeps its line", async ({ page }) => {
    await page.goto(fixture);
    await bring(page.locator("#assembly"), 0.3);
    await expect(page.locator("#assembly")).toHaveAttribute("data-here", "");
    await expectMarksShow(page, {
      tiles: { selector: ".section-heading .mark--tile", property: "fill" },
      strands: { selector: ".section-heading [class*='mark--strand'] rect", property: "fill" },
      days: { selector: ".section-heading .mark--day", property: "fill" },
      envelope: { selector: ".section-heading .mark--envelope rect", property: "stroke" },
      line: { selector: ".section-heading[data-here] .section-heading__mark", property: "background-color", pseudo: "::after" },
    });
  });
});
