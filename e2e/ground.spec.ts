import { expect, test, type Locator, type Page } from "@playwright/test";
import { sectionLinks } from "../src/components/site/sections";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { expectStableUnderResize } from "./support/resize";

/*
 * The ground (Take D 1; docs/design/DESIGN.md "Section headings" and "Motion"): the section heading, scroll assembly and
 * the held scene, on /fixtures/parts, with the shared checks every surface slice reuses (support/resize.ts,
 * support/reduced-motion.ts, support/forced-colors.ts). Measured at 390 and 1440, either side of the wide breakpoint.
 */
const fixture = "/fixtures/parts";

test.beforeEach(({}, info) => {
  test.skip(!/-(390|1440)-/.test(info.project.name), "Measured at 390 and 1440");
});

const wide = (page: Page) => page.viewportSize()!.width >= 1025;

/** What scroll assembly has written on an element. */
const assembly = (target: Locator) =>
  target.evaluate((element) => ({ a: element.style.getPropertyValue("--a"), state: element.getAttribute("data-asm-state") }));

/** Scrolls so that `y` px from the top of `target` sits `at` (0 to 1) down the screen. */
const bring = (target: Locator, at: number, y = 0) =>
  target.evaluate(
    (element, [at, y]) => window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top + y - window.innerHeight * at, behavior: "instant" }),
    [at, y] as const,
  );

test.describe("The section heading", () => {
  test("is an h2 named by its words alone, its drawing hidden, in Newsreader 500 at the heading's size", async ({ page }) => {
    await page.goto(fixture);
    for (const { id, label } of sectionLinks) {
      const heading = page.getByRole("heading", { level: 2, name: label, exact: true });
      await expect(heading).toHaveAttribute("id", `heading-${id}`);
      await expect(heading.locator(".section-heading__mark")).toHaveAttribute("aria-hidden", "true");
    }
    const width = page.viewportSize()!.width;
    const type = await page.locator("#heading-work").evaluate((element) => ({ size: Number.parseFloat(getComputedStyle(element).fontSize), weight: getComputedStyle(element).fontWeight }));
    expect(type.size).toBeCloseTo(Math.min(58, Math.max(40, 0.022 * width + 26)), 1);
    expect(type.weight).toBe("500");
  });

  test("marks the section being read, and only that one", async ({ page }) => {
    await page.goto(fixture);
    const held = page.locator("#held");
    await bring(held, 0.3);
    await expect(held).toHaveAttribute("data-here", "");
    await expect(page.locator("[data-section-heading][data-here]")).toHaveCount(1);
    await bring(page.locator("#assembly"), 0.3);
    await expect(page.locator("#assembly")).toHaveAttribute("data-here", "");
    await expect(held).not.toHaveAttribute("data-here");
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

  test("nothing holds: the scene is an ordinary block and what it drives shows its end", async ({ page }) => {
    await page.goto(fixture);
    const hold = page.locator("[data-hold]");
    await expectEndState(
      hold,
      () =>
        hold.evaluate((element) => ({
          scene: getComputedStyle(element.querySelector(".hold__scene")!).position,
          room: getComputedStyle(element.querySelector(".hold__room")!).display,
          readout: element.querySelector("[data-held-readout]")!.textContent,
          held: document.documentElement.hasAttribute("data-held"),
        })),
      { scene: "static", room: "none", readout: "not holding 1.00", held: false },
    );
  });
});

test.describe("With motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test.beforeEach(({}, info) => {
    test.skip(!info.project.name.endsWith("-light"), "Motion is the same in both themes");
  });

  test("a picture assembles as it climbs the screen, finishes near the middle, and stays whole", async ({ page }) => {
    await page.goto(fixture);
    const picture = page.locator('[data-part="assembly-picture"]');
    await expect.poll(() => assembly(picture)).toEqual({ a: "0.000", state: "assembling" });
    // Partway: its top at three quarters of the screen.
    await bring(picture, 0.75);
    await expect.poll(async () => Number((await assembly(picture)).a)).toBeGreaterThan(0);
    await expect.poll(() => assembly(picture).then(({ state }) => state)).toBe("assembling");
    // Its middle at the middle of the screen.
    const height = await picture.evaluate((element) => element.getBoundingClientRect().height);
    await bring(picture, 0.45, height / 2);
    await expect.poll(() => assembly(picture)).toEqual({ a: "1.000", state: "whole" });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    expect(await assembly(picture)).toEqual({ a: "1.000", state: "whole" });
  });

  test("words finish by their own k: at 0.55, once their top is 48.9% of the way down the screen", async ({ page }) => {
    await page.goto(fixture);
    const words = page.locator('[data-part="assembly-words"]');
    // 0.94 − 0.55 × 0.82 of the screen's height.
    await bring(words, 0.5);
    await expect.poll(async () => Number((await assembly(words)).a)).toBeLessThan(1);
    await bring(words, 0.485);
    await expect.poll(() => assembly(words)).toEqual({ a: "1.000", state: "whole" });
  });

  test("from 1025 px the held scene stays in place for 0.8 of a screen while held runs 0 to 1, and the root says so", async ({ page }) => {
    test.skip(!wide(page), "The held scene holds from 1025 px");
    await page.goto(fixture);
    const hold = page.locator("[data-hold]");
    const scene = hold.locator(".hold__scene");
    const readout = hold.locator("[data-held-readout]");
    const room = await hold.locator(".hold__room").evaluate((element) => element.getBoundingClientRect().height);
    expect(room).toBeCloseTo(page.viewportSize()!.height * 0.8, 0);

    // Just before the hold, then a quarter, half and all the way through it.
    await bring(hold, 0.9);
    await expect(readout).toHaveText("holding 0.00");
    const stuck = await hold.evaluate((element) => Number.parseFloat(getComputedStyle(element).getPropertyValue("--hold-top")));
    const top = async () => scene.evaluate((element) => element.getBoundingClientRect().top);
    const start = await page.evaluate(() => window.scrollY);
    await bring(scene, stuck / page.viewportSize()!.height);
    const holdStart = await page.evaluate(() => window.scrollY);
    expect(holdStart).toBeGreaterThan(start);
    for (const part of [0.25, 0.5]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), holdStart + room * part);
      await expect(readout).toHaveText(`holding ${part.toFixed(2)}`);
      expect(await top()).toBeCloseTo(stuck, 0);
      await expect(page.locator("html")).toHaveAttribute("data-held", "");
    }
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), holdStart + room + 40);
    await expect(readout).toHaveText("holding 1.00");
    await expect(page.locator("html")).not.toHaveAttribute("data-held");
    expect(await top()).toBeLessThan(stuck);
  });

  test("narrower than 1025 px nothing holds", async ({ page }) => {
    test.skip(wide(page), "Narrow screens");
    await page.goto(fixture);
    const hold = page.locator("[data-hold]");
    await bring(hold, 0.3);
    await expect(hold.locator("[data-held-readout]")).toHaveText("not holding 1.00");
    await expect(hold.locator(".hold__room")).toHaveCSS("display", "none");
  });

  test("the resize check: what script measured is the same after 25 height changes while scrolling", async ({ page }) => {
    await page.goto(fixture);
    const hold = page.locator("[data-hold]");
    // Partway through the hold on a wide screen, and at the same place on a phone.
    const at = await hold.evaluate((element) => window.scrollY + element.getBoundingClientRect().top - 40);
    await expectStableUnderResize(
      page,
      () =>
        page.evaluate(() => {
          const hold = document.querySelector<HTMLElement>("[data-hold]")!;
          return {
            stuck: hold.style.getPropertyValue("--hold-top"),
            readout: hold.querySelector("[data-held-readout]")!.textContent,
            here: document.querySelector("[data-section-heading][data-here]")?.id ?? null,
            scene: Math.round(hold.querySelector(".hold__scene")!.getBoundingClientRect().top),
          };
        }),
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
    await bring(page.locator("#held"), 0.3);
    await expect(page.locator("#held")).toHaveAttribute("data-here", "");
    await expectMarksShow(page, {
      tiles: { selector: ".section-heading .mark--tile", property: "fill" },
      strands: { selector: ".section-heading [class*='mark--strand'] rect", property: "fill" },
      days: { selector: ".section-heading .mark--day", property: "fill" },
      envelope: { selector: ".section-heading .mark--envelope rect", property: "stroke" },
      line: { selector: ".section-heading[data-here] .section-heading__mark", property: "background-color", pseudo: "::after" },
    });
  });
});
