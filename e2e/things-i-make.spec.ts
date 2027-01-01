import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { featuredSlugs, HOMEPAGE_INDEX_ROWS, projectIndex, projects } from "../src/content/projects";
import { argusPositions, argusProvenanceCopy } from "../src/content/stretch/argus-provenance";
import { objectName } from "../src/content/stretch/finds";
import { breakMinutes, flowtimeBreakCopy, pictureSession } from "../src/content/stretch/flowtime-break";
import { thingsIMake } from "../src/content/stretch/site-copy";
import { caseStudyLink } from "../src/content/stretch/things-pictures";
import { hydrated, turned } from "./support/plates";
import { failingContrast } from "./support/rendered-contrast";
import { isPhone } from "./support/phone";

/*
 * Things I make (docs/design/DESIGN.md "The homepage, in order"): Threshold's jar, Argus Risk's price tags and Flowtime's
 * timer, each doing what its product does, then the other projects as rows. Loaded with reduced motion (the config's
 * default) unless a test says otherwise.
 */

const slugs = ["threshold", "argus-risk", "flowtime"] as const;
type Slug = (typeof slugs)[number];
const project = (slug: Slug) => projects.find((entry) => entry.slug === slug)!;
const others = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
const section = (page: Page) => page.locator("section#things-i-make");
const plate = (page: Page, slug: Slug) => section(page).locator(`article#${slug}`);
const handle = (page: Page, slug: Slug, open = false) => plate(page, slug).getByRole("button", { name: objectName(project(slug).name, open), exact: true });
const district = (page: Page) => plate(page, "threshold").getByRole("slider", { name: "District" });
const room = (page: Page, name: string) => plate(page, "threshold").getByRole("radio", { name });
const fresh = (page: Page) => plate(page, "argus-risk").getByRole("button", { name: argusProvenanceCopy.newEvent });
const minutes = (page: Page) => plate(page, "flowtime").getByRole("slider", { name: flowtimeBreakCopy.slider });
const dial = (page: Page) => plate(page, "flowtime").getByRole("slider", { name: "Focus", exact: true });

const live = async (page: Page) => {
  for (const control of [district(page), fresh(page), dial(page)]) await hydrated(control);
};

test.describe("Things I make", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("three products in order, each with its name, its line and its case study, then the rest as rows and the way to all of them", async ({ page }) => {
    await expect(section(page).getByRole("heading", { level: 2, name: thingsIMake.heading, exact: true })).toBeVisible();
    await expect(section(page).getByRole("article")).toHaveCount(slugs.length);
    const outcomes: Readonly<Partial<Record<string, string>>> = thingsIMake.rowOutcomes;
    for (const [index, slug] of slugs.entries()) {
      const thing = section(page).getByRole("article").nth(index);
      await expect(thing.getByRole("heading", { level: 3 })).toHaveText(project(slug).name);
      await expect(thing).toContainText(outcomes[slug] ?? project(slug).outcome);
      await expect(thing.getByRole("link", { name: caseStudyLink(project(slug).name) })).toHaveAttribute("href", `/things-i-make/${slug}`);
    }
    for (const other of others) await expect(section(page).getByRole("link", { name: new RegExp(`^${other.name} .*${other.year}`) })).toHaveCount(1);
    await expect(section(page).getByRole("link", { name: thingsIMake.allThings(projects.length).replace(" →", "") })).toHaveAttribute("href", "/things-i-make");
  });

  test("the jar answers for the home picked: its size and its district both change how long until you can move", async ({ page }) => {
    await live(page);
    const answer = () =>
      plate(page, "threshold")
        .getByText(/still needed upfront/)
        .innerText();
    const tag = plate(page, "threshold").getByRole("link", { name: /threshold-beta/ });
    const before = await answer();
    await room(page, "3-bed").focus();
    await page.keyboard.press("Space");
    await expect(room(page, "3-bed")).toBeChecked();
    await expect.poll(answer).not.toBe(before);
    await expect(tag).toHaveAttribute("href", /type=3-?bed/);
    const from = await tag.getAttribute("href");
    await district(page).press("ArrowRight");
    await expect(tag).not.toHaveAttribute("href", from!);
  });

  test("every tag shows where its number came from and how old it is; New event prices the oldest afresh and says so", async ({ page }) => {
    await live(page);
    const tags = plate(page, "argus-risk").getByRole("listitem");
    // A phone hangs two of the three (DESIGN.md "The phone").
    const hanging = isPhone(page) ? argusPositions.filter(({ symbol }) => symbol !== "HSBA.L") : argusPositions;
    await expect(tags).toHaveCount(hanging.length);
    for (const [index, { symbol }] of hanging.entries()) {
      await expect(tags.nth(index)).toContainText(symbol);
      await expect(tags.nth(index)).toContainText(/From[\s\S]*Age[\s\S]*Illustrative/);
    }
    await expect(tags.filter({ hasText: "TTE.PA" })).toContainText(argusProvenanceCopy.stale);
    await fresh(page).click();
    await expect(tags.filter({ hasText: "TTE.PA" })).toContainText(/Age\s*0\s*s/);
    await expect(plate(page, "argus-risk").getByRole("status")).toContainText("TTE.PA");
    // The next one goes to another tag that is showing, never to one a phone leaves out.
    await fresh(page).click();
    await expect(plate(page, "argus-risk").getByRole("status")).not.toContainText("TTE.PA");
    const named = await plate(page, "argus-risk").getByRole("status").textContent();
    expect(hanging.some(({ symbol }) => named!.includes(symbol))).toBe(true);
  });

  test("a phone hangs two tags in the archive too, and all three in the case study", async ({ page }) => {
    for (const [route, phone] of [["/things-i-make", 2], ["/things-i-make/argus-risk", 3]] as const) {
      await page.goto(route);
      await expect(page.getByRole("listitem").filter({ hasText: /From[\s\S]*Age[\s\S]*Illustrative/ })).toHaveCount(isPhone(page) ? phone : argusPositions.length);
    }
  });

  test("Flowtime's break follows the focus, from the slider and from the dial", async ({ page }) => {
    await live(page);
    const says = (focus: number) => expect(plate(page, "flowtime")).toContainText(new RegExp(`${flowtimeBreakCopy.slider}\\s*${focus} min\\s*Break\\s*${breakMinutes(focus)} min`));
    await says(pictureSession);
    await minutes(page).press("ArrowRight");
    const next = Number(await minutes(page).inputValue());
    expect(next).toBeGreaterThan(pictureSession);
    await says(next);
    await dial(page).press("ArrowRight");
    await expect.poll(async () => Number(await minutes(page).inputValue())).toBeGreaterThan(next);
  });

  test("each picture turns to its back from the keyboard, and Escape brings it back to where it was", async ({ page }) => {
    await live(page);
    for (const slug of slugs) await turned(handle(page, slug), handle(page, slug, true));
  });

  test("turned over, each picture keeps to the page and clear of what comes next", async ({ page }) => {
    await live(page);
    for (const slug of slugs) {
      await handle(page, slug).press("Enter");
      const reach = () =>
        plate(page, slug).evaluate((element) => {
          const words = [...element.querySelectorAll(".under :is(p, dd, dt)")].map((part) => part.getBoundingClientRect()).filter(({ width }) => width);
          const next = element.nextElementSibling!.getBoundingClientRect().top;
          return { left: Math.min(...words.map(({ left }) => left)) >= 0, right: Math.max(...words.map(({ right }) => right)) <= innerWidth, clear: Math.max(...words.map(({ bottom }) => bottom)) < next };
        });
      await expect.poll(reach, { message: slug }).toEqual({ left: true, right: true, clear: true });
    }
  });

  test("nothing in the section, its backs included, breaks an axe rule, and every text passes AA in both schemes", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Measured in Chromium");
    test.slow();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.reload();
      await live(page);
      expect(
        (await new AxeBuilder({ page }).include("#things-i-make").analyze()).violations.map(({ id }) => id),
        colorScheme,
      ).toEqual([]);
      expect(await failingContrast(page, "#things-i-make", ["Flowtime"]), colorScheme).toEqual([]);
      for (const slug of slugs) await handle(page, slug).press("Enter");
      expect(
        (await new AxeBuilder({ page }).include("#things-i-make").analyze()).violations.map(({ id }) => id),
        `${colorScheme}, turned over`,
      ).toEqual([]);
      expect(await failingContrast(page, "#things-i-make", ["Flowtime"]), `${colorScheme}, turned over`).toEqual([]);
    }
  });
});

test.describe("Things I make with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("an answer changed back while the jar's notes are leaving puts every note back and the lid on", async ({ page }) => {
    await page.goto("/");
    await live(page);
    const jar = plate(page, "threshold").locator(".gj--front");
    const shown = () => jar.locator("[data-lands]").evaluateAll((notes) => notes.map((note) => Number(getComputedStyle(note).opacity)));
    const pick = (name: string) => room(page, name).evaluate((radio: HTMLInputElement) => radio.click());
    await jar.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await pick("3-bed");
    // The lid goes up for the notes and is back down once they have landed.
    await expect(jar).toHaveAttribute("data-lid", "up");
    await expect(jar).not.toHaveAttribute("data-lid", "up");
    const full = (await shown()).length;
    // The notes are gone within a second, less than one slow frame can take. So the answer goes back from inside the page, as
    // the first note leaves and most of the way through its going.
    const fading = await room(page, "3-bed").evaluate((back: HTMLInputElement) => {
      const animate = Element.prototype.animate;
      return new Promise<number>((resolve) => {
        Element.prototype.animate = function (...how) {
          const lift = animate.apply(this, how);
          if (this.matches("#threshold .gj--front [data-lands]")) {
            Element.prototype.animate = animate;
            lift.currentTime = Number(lift.effect!.getTiming().duration) * 0.9;
            const opacity = Number(getComputedStyle(this).opacity);
            // Once the jar has kept hold of the note's going.
            queueMicrotask(() => {
              back.click();
              resolve(opacity);
            });
          }
          return lift;
        };
        [...document.querySelectorAll<HTMLInputElement>(`input[name="${back.name}"]`)].find((radio) => radio.value === "room")!.click();
      });
    });
    expect(fading).toBeLessThan(0.5);
    await expect(jar).not.toHaveAttribute("data-lid", "up");
    await expect.poll(shown).toEqual(Array.from({ length: full }, () => 1));
  });
});
