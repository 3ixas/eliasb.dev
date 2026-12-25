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

  test("Run again prices a new set and says so once", async ({ page }) => {
    await live(page);
    await again(page).click();
    const { change, spread } = statsOf(simulate(SIM.seed + NEXT_SEED, MOST), MOST);
    await expect(plate(page, "bnp-paribas").getByRole("definition").first()).toHaveText("1,000");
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

  test("each object builds as it climbs the screen, comes apart the same way back, and is whole by the time it is read", async ({ page }) => {
    // A build glides after the scroll a set distance a frame at most, so on a slow runner one jump takes seconds to follow:
    // Playwright's WebKit paints in software, at 3 to 15 frames a second here, and BNP Paribas's build is some 50 frames long.
    test.setTimeout(300_000);
    const glide = { timeout: 45_000 };
    await page.goto("/");
    await live(page);
    for (const slug of slugs) {
      const mark = plate(page, slug).locator('[data-asm="engine"]').first();
      const built = () => mark.evaluate((element) => Number(getComputedStyle(element).getPropertyValue("--a")));
      const at = (share: number) =>
        plate(page, slug)
          .locator(".plate__pic")
          .evaluate((element, share) => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * share, behavior: "instant" }), share);
      // Its top at the foot of the screen, then a tenth of a screen at a time until its foot is four tenths of the way down.
      const last = await plate(page, slug)
        .locator(".plate__pic")
        .evaluate((element) => 0.4 - element.getBoundingClientRect().height / innerHeight);
      await at(0.98);
      await expect.poll(built, { ...glide, message: `${slug}, coming in` }).toBeLessThan(0.2);
      for (let share = 0.9; share > last && (await built()) < 1; share -= 0.1) {
        await at(share);
        await page.waitForTimeout(120);
      }
      // The page has stopped; a slow runner draws the last step a frame later.
      await expect.poll(built, { ...glide, message: `${slug}, read` }).toBe(1);
      await at(0.98);
      await expect.poll(built, { ...glide, message: `${slug}, going back` }).toBeLessThan(0.2);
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
