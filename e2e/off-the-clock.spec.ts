import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { offTheClock } from "../src/content/stretch/off-the-clock";
import { expectMarksShow } from "./support/forced-colors";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Off the clock (docs/design/DESIGN.md "The homepage, in order"): the running photo, the book and the ticket on one
 * line, and GitHub's year as a scarf. The homepage shows it on live feeds; `/fixtures/still-life` and `/fixtures/scarf`
 * show what each feed can send, one case at a time. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const { reading, watched, github, nowMaking } = offTheClock;
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const section = (page: Page) => page.locator("section#off-the-clock");
const item = (page: Page, name: "book" | "ticket" | "print") => section(page).locator(`.still__item[data-item='${name}']`);

/** Opens a case of the three things, answering: its things and its print have been hydrated. */
async function still(page: Page, name = "plain") {
  await page.goto(`/fixtures/still-life?case=${name}`);
  await expect.poll(() => item(page, "print").getByRole("button").evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
}
const scarf = (page: Page, name = "plain") => page.goto(`/fixtures/scarf?case=${name}`);

test.describe("Off the clock: on the homepage", () => {
  test("its heading, then the photo, the book, the film and GitHub's year, with no note", async ({ page }) => {
    await page.goto("/");
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(offTheClock.heading);
    await expect(section(page).locator(".section__note")).toHaveCount(0);
    expect(await section(page).locator(".still__item").evaluateAll((all) => all.map((element) => (element as HTMLElement).dataset.item))).toEqual(["print", "book", "ticket"]);
    await expect(section(page).locator(".scarf")).toHaveCount(1);
  });
});

test.describe("Off the clock: the book and the ticket play when pressed", () => {
  test("a press opens the book and flicks the ticket, stays on the page, and settles", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await still(page);
    for (const name of ["book", "ticket"] as const) {
      const thing = item(page, name).locator(".still__thing");
      await thing.scrollIntoViewIfNeeded();
      await item(page, name).locator("button.still__press").click();
      await expect(thing).toHaveAttribute("data-playing", "");
      await expect(thing).not.toHaveAttribute("data-playing", { timeout: 8000 });
    }
    expect(page.url()).toContain("/fixtures/still-life");
  });

  test("with reduced motion a press moves nothing, and the title is still the link", async ({ page }) => {
    await still(page);
    await item(page, "book").locator("button.still__press").click();
    await expect(item(page, "book").locator(".still__thing")).not.toHaveAttribute("data-playing");
    await expect(item(page, "book").getByRole("link")).toHaveCount(1);
  });
});

test.describe("Off the clock: the running photo", () => {
  test("the running photo comes up large where it is, and Escape puts it back with focus kept", async ({ page }) => {
    await still(page);
    const print = item(page, "print").getByRole("button");
    await print.scrollIntoViewIfNeeded();
    const paper = print.locator(".print__paper");
    const small = (await paper.boundingBox())!.width;
    await print.click();
    await expect(print).toHaveAttribute("aria-expanded", "true");
    await expect.poll(async () => (await paper.boundingBox())!.width).toBeGreaterThan(small * 1.8);
    const { x, y, width: across, height } = (await paper.boundingBox())!;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(x + across).toBeLessThanOrEqual(width(page));
    expect(y + height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.keyboard.press("Escape");
    await expect(print).toHaveAttribute("aria-expanded", "false");
    await expect(print).toBeFocused();
  });
});

test.describe("Off the clock: the book and the film", () => {
  test("the book is its cover, Now reading, its title linked out to Goodreads, and its author", async ({ page }) => {
    await still(page);
    const book = item(page, "book");
    await expect(book.getByRole("link")).toHaveAttribute("href", /goodreads\.com/);
    await expect(book.getByRole("link")).toHaveAccessibleName(/^Dark Age.*opens Goodreads in a new tab/);
    await expect(book.locator(".still__quiet")).toHaveText(reading.label);
    await expect(book.locator(".still__line")).toHaveText("Pierce Brown");
    await expect(book.getByRole("img", { name: reading.coverAlt("Dark Age", "Pierce Brown") })).toHaveCount(1);
  });

  test("the book's and the film's words have room to be read as lines", async ({ page }) => {
    // Titles that fill their lines: a short one's words are only as wide as it is.
    for (const [thing, long] of [["book", "book-long"], ["ticket", "film-long"]] as const) {
      await still(page, long);
      await expect.poll(async () => (await item(page, thing).locator(".still__words").boundingBox())!.width, { message: thing }).toBeGreaterThan(160);
    }
  });

  test("the film is the date it was watched, its title and its stars, in the book's order, and is heard in full", async ({ page }) => {
    await still(page, "film-long");
    const label = item(page, "ticket").locator(".still__quiet");
    // The date never splits.
    await expect(label.locator("[aria-hidden]")).toHaveText("Last watched 14\u00a0Sep");
    await expect(item(page, "ticket").locator(".still__line [aria-hidden]")).toHaveText("★★★½");
    await expect(item(page, "ticket").locator(".still__line .sr-only")).toHaveText("Rated 3.5 out of 5");
    await expect(label.locator(".sr-only")).toHaveText("Last watched 14 September");
    await expect(item(page, "ticket").getByRole("link")).toHaveAccessibleName(/opens Letterboxd in a new tab/);
  });

  test("on a wide screen the ticket stands on the edge of What I'm building now, with a book or without", async ({ page }) => {
    test.skip(width(page) < 1025, "Over their words, on columns of their own, when narrower");
    const left = async (of: ReturnType<typeof item>) => (await of.boundingBox())?.x ?? NaN;
    const edges = async () => [await left(item(page, "ticket")), await left(section(page).locator(".scarf__making"))];
    await page.goto("/fixtures/home");
    await expect.poll(async () => { const [ticket, making] = await edges(); return making > 0 && Math.abs(ticket - making) <= 1; }).toBe(true);
    const [edge] = await edges();
    await still(page, "book-none");
    await expect.poll(async () => Math.abs((await left(item(page, "ticket"))) - edge)).toBeLessThanOrEqual(1);
  });

  for (const [name, thing, fallback] of [["book-none", "book", reading.fallback], ["film-none", "ticket", watched.fallback]] as const) {
    test(`${name}: the words say so, with no object and nothing to open`, async ({ page }) => {
      await still(page, name);
      await expect(item(page, thing)).toContainText(fallback);
      await expect(item(page, thing).locator("img, .still__thing")).toHaveCount(0);
      await expect(item(page, thing).getByRole("link")).toHaveCount(0);
    });
  }

  test("stale saved data says when it is from; current data says nothing of its source", async ({ page }) => {
    await still(page, "saved");
    await expect(item(page, "book")).toContainText(offTheClock.fromAsOf(reading.sourceName, "1 August"));
    await expect(item(page, "ticket")).toContainText(offTheClock.fromAsOf(watched.sourceName, "1 August"));
    await still(page);
    await expect(item(page, "book")).not.toContainText(`From ${reading.sourceName}`);
  });
});

test.describe("Off the clock: GitHub's year and what I'm building now", () => {
  test("the year is one slider with its total, moved a day at a time, and says each day", async ({ page }) => {
    await scarf(page);
    const year = page.getByRole("slider", { name: /^GitHub contributions over the past year: [\d,]+\.$/ });
    await expect(year).toHaveCount(1);
    await expect(section(page).locator(".scarf__total .sr-only")).toHaveText(/^[\d,]+ contributions in the past year$/);
    await year.scrollIntoViewIfNeeded();
    await expect(section(page).locator(".scarf canvas").first()).toBeAttached();
    const today = await year.getAttribute("aria-valuetext");
    await year.focus();
    await expect
      .poll(async () => {
        await page.keyboard.press("ArrowLeft");
        return year.getAttribute("aria-valuetext");
      })
      .not.toBe(today);
    await page.keyboard.press("End");
    await expect(year).toHaveAttribute("aria-valuetext", today!);
  });

  test("the live mark, the repository linked out, and its line; a project links to its case study", async ({ page }) => {
    const making = section(page).locator(".scarf__making");
    await scarf(page);
    await expect(making).toContainText(nowMaking.label);
    await expect(making).toContainText(offTheClock.live(nowMaking.sourceName));
    await expect(making.getByRole("link")).toHaveAccessibleName(/opens GitHub in a new tab/);
    await scarf(page, "making-project");
    await expect(making.getByRole("link")).toHaveAttribute("href", "/things-i-make/threshold");
    await scarf(page, "making-saved");
    await expect(making).not.toContainText(offTheClock.live(nowMaking.sourceName));
    await scarf(page, "making-none");
    await expect(making).toHaveCount(0);
  });

  test("a stale year is dated, and with nothing at all it still links to GitHub", async ({ page }) => {
    await scarf(page, "stale");
    await expect(section(page).locator(".scarf")).toContainText(`From ${github.sourceName}, as of`);
    await scarf(page, "none");
    await expect(section(page).locator(".scarf").getByRole("link", { name: new RegExp(`^${github.sourceName}`) })).toBeVisible();
  });
});

test.describe("Off the clock without script", () => {
  test.use({ javaScriptEnabled: false });

  test("it is whole: the photo and the plain year", async ({ page }) => {
    await page.goto("/");
    const home = section(page);
    await expect(home.locator("[data-item='print'] img").first()).toBeVisible();
    await scarf(page);
    await expect(home.locator(".gh-year")).toBeVisible();
    // The scarf's own ground, screens tall, goes with the scarf.
    expect((await home.locator(".scarf").boundingBox())!.height).toBeLessThan(page.viewportSize()!.height);
  });
});

test.describe("Off the clock: contrast, sizes and layout", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, measured on the rendered page (${scheme})`, async ({ page, browserName }, info) => {
      test.skip(!info.project.name.endsWith(`-${scheme}`) || browserName !== "chromium", `Measured in Chromium, in the ${scheme} projects`);
      await still(page);
      expect((await renderedContrast(page)).filter(({ median, worst, needs }) => median < needs || worst < needs)).toEqual([]);
    });
  }

  test("nothing scrolls sideways, whatever the feeds send, and axe finds no violations", async ({ page }) => {
    for (const name of ["plain", "book-long", "film-long", "none"]) {
      await still(page, name);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(width(page));
    }
    await page.goto("/");
    expect((await new AxeBuilder({ page }).include("#off-the-clock").analyze()).violations).toEqual([]);
  });
});

test.describe("Off the clock in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test("the links show as links", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
    await still(page);
    await expectMarksShow(page, { link: { selector: "[data-item='book'] .still__link", property: "color" } });
  });
});

test.describe("Off the clock under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the still life reads the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await still(page);
    await page.evaluate(() => document.fonts.ready);
    const at = await section(page).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      section(page).evaluate((root) =>
        [...root.querySelectorAll<HTMLElement>(".still, .still__thing")].map((element) => [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight]),
      );
    await expectStableUnderResize(page, measure, { at });
  });
});
