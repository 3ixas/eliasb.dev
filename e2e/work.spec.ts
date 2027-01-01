import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SIM, simulate, statsOf } from "../src/components/site/simulation-model";
import { objectName } from "../src/content/stretch/finds";
import { homeGlance } from "../src/content/stretch/glance";
import { roleStories } from "../src/content/stretch/role-stories";
import { simulationCopy } from "../src/content/stretch/simulation-copy";
import { passRecords } from "../src/content/stretch/staff-pass";
import { workObjects } from "../src/content/stretch/work-picture-facts";
import { storyLink, workPictures } from "../src/content/stretch/work-pictures";
import { asOnAnIphone, finger } from "./support/finger";
import { failingContrast } from "./support/rendered-contrast";
import { hydrated, turned } from "./support/plates";

/*
 * Work (docs/design/DESIGN.md "The homepage, in order"): BNP Paribas's sheet, Joveen's lightbox and Optegra's lens, each a
 * real object that does the job it is about, worked by hand and turned over to a back. Loaded with reduced motion (the
 * config's default) unless a test says otherwise.
 */

const slugs = ["bnp-paribas", "joveen", "optegra"] as const;
/** The engine's first Run again: its next seed on from the opening's, a thousand walks. */
const [NEXT_SEED, MOST] = [7919, 1000];
type Slug = (typeof slugs)[number];
const work = (page: Page) => page.locator("section#work");
const plate = (page: Page, slug: Slug) => work(page).locator(`article#${slug}`);
const handle = (page: Page, slug: Slug, open = false) => plate(page, slug).getByRole("button", { name: objectName(workObjects[slug].subject, open), exact: true });
const again = (page: Page) => plate(page, "bnp-paribas").getByRole("button", { name: simulationCopy.again });
const light = (page: Page) => plate(page, "joveen").getByRole("switch");
const loupe = (page: Page) => plate(page, "joveen").getByRole("slider");
const lever = (page: Page) => plate(page, "optegra").getByRole("slider");

/** Every object live: each one's code comes as the page nears it, and a control answers only then. */
const live = async (page: Page) => {
  for (const control of [again(page), light(page), lever(page)]) await hydrated(control);
};

test.describe("Work", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("three jobs in order, newest first, each with its name, its role and dates, one result and its story", async ({ page }) => {
    await expect(work(page).getByRole("heading", { level: 2, name: workPictures.heading, exact: true })).toBeVisible();
    await expect(work(page).getByRole("article")).toHaveCount(slugs.length);
    for (const [index, slug] of slugs.entries()) {
      const job = work(page).getByRole("article").nth(index);
      const { role, dates } = roleStories[slug];
      await expect(job.getByRole("heading", { level: 3 })).toHaveText(passRecords[slug].short);
      await expect(job.locator(".dot-line").filter({ hasText: role }).locator(".dot-line__part")).toHaveText([role, dates]);
      await expect(job).toContainText(homeGlance.results[slug]);
      await expect(job.getByRole("link", { name: storyLink(passRecords[slug].short) })).toHaveAttribute("href", `/work/${slug}`);
    }
  });

  test("nothing of an object's lies over its story link, so a tap anywhere on the link is the link's", async ({ page }) => {
    for (const slug of slugs) {
      const link = plate(page, slug).locator(".plate__link");
      await link.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
      const taps = () =>
        link.evaluate((element) => {
          const { left, top, width, height } = element.getBoundingClientRect();
          return [0.05, 0.5, 0.95].map((across) => element.contains(document.elementFromPoint(left + width * across, top + height / 2)));
        });
      await expect.poll(taps, slug).toEqual([true, true, true]);
    }
  });

  test("Run again prices a new set and says so once", async ({ page }) => {
    await live(page);
    await again(page).click();
    const { change, spread } = statsOf(simulate(SIM.seed + NEXT_SEED, MOST), MOST);
    await expect(plate(page, "bnp-paribas").getByRole("definition").first()).toHaveText("1,000");
    await expect(plate(page, "bnp-paribas").getByText(simulationCopy.settled("1,000", change, spread), { exact: true })).toHaveCount(1);
  });

  test("Run again pressed before the sheet is live is run once it is", async ({ page }) => {
    // An object becomes live in a frame of its own (deferred.tsx), so with the frames held the button is there first.
    await page.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window);
      const held: FrameRequestCallback[] = [];
      window.requestAnimationFrame = (run) => held.push(run);
      Object.assign(window, {
        letGo: () => {
          window.requestAnimationFrame = frame;
          held.forEach((run) => frame(run));
        },
      });
    });
    await page.goto("/");
    await hydrated(again(page));
    await again(page).evaluate((button: HTMLElement) => button.click());
    expect(await plate(page, "bnp-paribas").getByRole("slider").evaluate((slider) => Object.keys(slider).some((key) => key.startsWith("__reactProps$")))).toBe(false);
    await page.evaluate(() => (window as unknown as { letGo: () => void }).letGo());
    const { change, spread } = statsOf(simulate(SIM.seed + NEXT_SEED, MOST), MOST);
    await expect(plate(page, "bnp-paribas").getByText(simulationCopy.settled("1,000", change, spread), { exact: true })).toHaveCount(1);
  });

  test("the lightbox switches off and on, and its loupe and Optegra's lever answer the arrow keys", async ({ page }) => {
    await live(page);
    await expect(light(page)).toHaveAttribute("aria-checked", "true");
    await light(page).press("Space");
    await expect(light(page)).toHaveAttribute("aria-checked", "false");
    await light(page).press("Space");
    for (const slider of [loupe(page), lever(page)]) {
      const from = await slider.getAttribute("aria-valuenow");
      expect(from).toBeTruthy();
      await slider.press("Home");
      const least = await slider.getAttribute("aria-valuenow");
      await slider.press("End");
      await expect.poll(() => slider.getAttribute("aria-valuenow")).not.toBe(least);
    }
  });

  test("each picture turns to its back from the keyboard, and Escape brings it back to where it was", async ({ page }) => {
    await live(page);
    for (const slug of slugs) await turned(handle(page, slug), handle(page, slug, true));
  });

  test("nothing in Work, its backs included, breaks an axe rule, and every text passes AA in both schemes", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Measured in Chromium");
    test.slow();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.reload();
      await live(page);
      expect(
        (await new AxeBuilder({ page }).include("#work").analyze()).violations.map(({ id }) => id),
        colorScheme,
      ).toEqual([]);
      expect(await failingContrast(page, "#work"), colorScheme).toEqual([]);
      for (const slug of slugs) await handle(page, slug).press("Enter");
      expect(
        (await new AxeBuilder({ page }).include("#work").analyze()).violations.map(({ id }) => id),
        `${colorScheme}, turned over`,
      ).toEqual([]);
      expect(await failingContrast(page, "#work"), `${colorScheme}, turned over`).toEqual([]);
    }
  });
});

test.describe("Work with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("each object is built as it climbs the screen, is whole by the time it is read, and stays whole", async ({ page }) => {
    // A movement glides after the scroll a set distance a frame at most, so on a slow runner one jump takes seconds to follow.
    test.slow();
    const glide = { timeout: 30_000 };
    const pose = (slug: Slug) => plate(page, slug).locator("[data-part]").evaluateAll((parts) => parts.map((part) => new DOMMatrix(getComputedStyle(part).transform).toString()).join(" "));
    const at = (slug: Slug, share: number) =>
      plate(page, slug)
        .locator(".plate__pic")
        .evaluate((element, share) => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * share, behavior: "instant" }), share);
    // Loaded with reduced motion no movement ever starts, which leaves each object's own drawing: how it is read.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await live(page);
    const drawn = { joveen: await pose("joveen"), optegra: await pose("optegra") };
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const slug of ["joveen", "optegra"] as const) {
      const whole = drawn[slug];
      // A page of its own for each, so it has not been scrolled past.
      await page.goto("/");
      await page.evaluate(() => window.scrollTo({ top: 1, behavior: "instant" }));
      // From below the screen: an object that is jumped to stands whole.
      await at(slug, 1.2);
      await expect.poll(() => pose(slug), { ...glide, message: `${slug}, to come` }).not.toBe(whole);
      await at(slug, 0.8);
      await expect.poll(() => pose(slug), { ...glide, message: `${slug}, coming in` }).not.toBe(whole);
      await at(slug, 0.02);
      await expect.poll(() => pose(slug), { ...glide, message: `${slug}, read` }).toBe(whole);
      await at(slug, 0.9);
      await page.waitForTimeout(500);
      expect(await pose(slug), `${slug}, scrolled back`).toBe(whole);
    }
  });
});

test.describe("Optegra's lens under a finger", () => {
  test.use({ hasTouch: true });

  test("held, it is picked up and goes with the finger, on an iPhone too", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Touches are driven through Chromium's protocol");
    await asOnAnIphone(page);
    await page.goto("/");
    await live(page);
    const lens = plate(page, "optegra").locator(".tl__grip").first();
    await lens.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(400);
    const place = async () => (await lens.boundingBox())!;
    const box = await place();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const touch = await finger(page);
    await touch.down(at);
    await page.waitForTimeout(400);
    await touch.move(at, 24, -40);
    await expect.poll(async () => Math.hypot((await place()).x - box.x, (await place()).y - box.y)).toBeGreaterThan(15);
    await touch.up();
  });
});
