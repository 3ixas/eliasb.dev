import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { offTheClock } from "../src/content/stretch/off-the-clock";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Off the clock (docs/design/DESIGN.md "The homepage, in order" 6; Take D 6, D6, D7, S6, S7): the running photo and the
 * training week, whose days can be chosen; the book and the film, each a picture; this week in history, whose date is a
 * calendar leaf; and the GitHub year as one named picture. The homepage shows it on live feeds; `/fixtures/off-the-clock`
 * holds each cell's states in a whole panel. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const { training, reading, watched, curiosity, github } = offTheClock;
const { days } = training;
const fixture = (page: Page, name: string) => page.locator(`[data-fixture='${name}']`);
const cell = (scope: Locator, item: string) => scope.locator(`[data-otc='${item}']`);
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const squash = (text: string) => text.replace(/\s+/g, " ").trim();
const box = async (locator: Locator) => (await locator.boundingBox())!;
const week = (scope: Locator) => scope.getByRole("radiogroup", { name: training.week });
const day = (scope: Locator, index: number) => week(scope).getByRole("radio", { name: `${days[index].long}: ${days[index].session}` });

/** The week answers only once React has attached its handlers. */
const hydrated = (scope: Locator) => expect.poll(() => scope.locator(".otc__week").first().evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);

test.describe("Off the clock: on the homepage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("its heading, then the photo and the week, the book and the film, this week in history and the GitHub year, with no note", async ({ page }) => {
    const section = page.locator("section#off-the-clock");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(offTheClock.heading);
    await expect(section.locator(".section__note")).toHaveCount(0);
    const order = await section.locator(".otc > *").evaluateAll((all) => all.map((element) => (element as HTMLElement).dataset.otc ?? element.className));
    expect(order).toEqual(["otc__run", "training", "reading", "film", "history", "github"]);
  });

  test("the pieces stagger across twelve columns from 1025 px and stack under it", async ({ page }) => {
    const section = page.locator("section#off-the-clock");
    const [run, train, book, film, history, year] = await Promise.all(
      [".otc__run", "[data-otc='training']", "[data-otc='reading']", "[data-otc='film']", "[data-otc='history']", "[data-otc='github']"].map((selector) => box(section.locator(selector))),
    );
    if (width(page) >= 1025) {
      expect(train.x).toBeGreaterThan(run.x + run.width);
      expect(film.x).toBeGreaterThan(book.x + book.width);
      expect(film.y).toBeGreaterThan(book.y);
      expect(year.x).toBeGreaterThan(history.x + history.width - 1);
    } else {
      for (const [above, below] of [[run, train], [train, book], [history, year]]) expect(below.y).toBeGreaterThanOrEqual(above.y + above.height - 1);
      if (width(page) > 720) expect(Math.abs(film.y - book.y)).toBeLessThan(2);
      else expect(film.y).toBeGreaterThanOrEqual(book.y + book.height - 1);
    }
  });

  test("no line sits under the workout heading: the heading, the session, then the week", async ({ page }) => {
    const train = page.locator("section#off-the-clock [data-otc='training']");
    expect(await train.locator("> *").evaluateAll((all) => all.map((element) => element.className))).toEqual(["otc__k", "otc__session", "otc__week"]);
  });
});

test.describe("Off the clock: the training week", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fixtures/off-the-clock");
  });

  for (const [name, today] of [["monday", 0], ["saturday", 5], ["sunday", 6]] as const) {
    test(`${name}: today is marked and chosen, and the heading is today's workout`, async ({ page }) => {
      const scope = fixture(page, `training-${name}`);
      await hydrated(scope);
      await expect(day(scope, today)).toHaveAttribute("aria-checked", "true");
      await expect(day(scope, today)).toHaveAttribute("data-today", "");
      await expect(week(scope).locator("[data-today]")).toHaveCount(1);
      await expect(cell(scope, "training").locator(".otc__k")).toHaveText(training.title);
      await expect(cell(scope, "training").locator(".otc__session > span:not([aria-hidden])")).toHaveText(days[today].session);
    });
  }

  test("a day can be pressed, dragged to, or reached with the arrow keys, Home and End; the heading says the day", async ({ page }) => {
    const scope = fixture(page, "training-saturday");
    await hydrated(scope);
    const heading = cell(scope, "training").locator(".otc__k");
    const session = cell(scope, "training").locator(".otc__session > span:not([aria-hidden])");
    await day(scope, 2).click();
    await expect(day(scope, 2)).toHaveAttribute("aria-checked", "true");
    await expect(heading).toHaveText(training.dayTitle(days[2].long));
    await expect(session).toHaveText(days[2].session);
    await page.keyboard.press("ArrowRight");
    await expect(day(scope, 3)).toBeFocused();
    await expect(heading).toHaveText(training.dayTitle(days[3].long));
    await page.keyboard.press("End");
    await expect(day(scope, 6)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(day(scope, 0)).toBeFocused();
    await expect(day(scope, 0)).toHaveAttribute("tabindex", "0");
    await expect(day(scope, 5)).toHaveAttribute("tabindex", "-1");
    // Dragged along the week, the day under the pointer is chosen.
    const [from, to] = [await box(day(scope, 1)), await box(day(scope, 4))];
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 });
    await page.mouse.up();
    await expect(day(scope, 4)).toHaveAttribute("aria-checked", "true");
    // Back on today, the heading is today's workout again.
    await day(scope, 5).click();
    await expect(heading).toHaveText(training.title);
  });

  test("the running photo opens larger and returns focus when it closes", async ({ page }) => {
    const trigger = fixture(page, "training-saturday").locator(".otc__run .zoom").first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("Off the clock: the book and the film", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fixtures/off-the-clock");
  });

  test("the book is a picture linking out to Goodreads: its cover, Now reading, its title and author, marked ↗", async ({ page }) => {
    const book = cell(fixture(page, "book"), "reading");
    const link = book.getByRole("link");
    await expect(link).toHaveAttribute("href", /goodreads\.com/);
    await expect(link).toHaveAccessibleName(/opens Goodreads in a new tab/);
    await expect(book.locator(".otc__k")).toHaveText(reading.label);
    await expect(book.locator("img.otc__cover-img")).toHaveAttribute("alt", /^Cover of /);
    await expect(book.locator(".arrow--out")).toBeVisible();
  });

  test("the film's line is the date it was watched, with its stars, and is heard in full", async ({ page }) => {
    const film = cell(fixture(page, "film-long"), "film");
    // The date never splits from its words or its stars.
    expect(await film.locator(".otc__k [aria-hidden='true']").textContent()).toBe("Last watched 9\u00a0Oct\u00a0·\u00a0★★★½");
    await expect(film.locator(".otc__k .sr-only")).toHaveText("Last watched 9 October, rated 3.5 out of 5");
    await expect(film.getByRole("link")).toHaveAccessibleName(/opens Letterboxd in a new tab/);
  });

  for (const [name, item, fallback] of [["book-empty", "reading", reading.fallback], ["film-empty", "film", watched.fallback]] as const) {
    test(`${name}: the written fallback, with no cover and nothing to open`, async ({ page }) => {
      const shown = cell(fixture(page, name), item);
      await expect(shown).toContainText(fallback);
      await expect(shown.locator("img")).toHaveCount(0);
      await expect(shown.getByRole("link")).toHaveCount(0);
    });
  }

  test("stale saved data says when it is from; current data says nothing of its source", async ({ page }) => {
    await expect(cell(fixture(page, "book-stale"), "reading").locator(".otc__source")).toContainText(`From ${reading.sourceName}, as of`);
    await expect(cell(fixture(page, "book"), "reading").locator(".otc__source")).toHaveCount(0);
  });
});

test.describe("Off the clock: this week in history", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fixtures/off-the-clock");
  });

  test("live: it says so, credits the image as creator · licence, and its date is a leaf that turns to the next fact, politely announced", async ({ page }) => {
    const history = cell(fixture(page, "history-live"), "history");
    await hydrated(fixture(page, "history-live"));
    const now = history.locator(".otc__hist-now");
    await expect(now.locator(".otc__src")).toHaveText(`${offTheClock.live(curiosity.sourceName)} · ${curiosity.imageCredit} The Museum of Flight · Public domain`);
    const leaf = now.getByRole("button", { name: curiosity.nextFact("28 September 1924") });
    await expect(leaf).toBeVisible();
    await expect(now.locator(".otc__fact")).toHaveAttribute("aria-live", "polite");
    await leaf.click();
    await expect(now.getByRole("button", { name: curiosity.nextFact("28 September 1781") })).toBeVisible();
    await expect(now.locator(".otc__fact")).toHaveText(/A cow wanders into a cathedral/);
    await expect(now.locator(".otc__src")).toHaveText(offTheClock.live(curiosity.sourceName));
    // After the last it comes back round to the first.
    await now.getByRole("button").click();
    await now.getByRole("button").click();
    await expect(now.getByRole("button", { name: curiosity.nextFact("28 September 1924") })).toBeVisible();
  });

  test("turning the leaf moves nothing around it", async ({ page }) => {
    const history = cell(fixture(page, "history-live"), "history");
    await hydrated(fixture(page, "history-live"));
    await history.scrollIntoViewIfNeeded();
    const before = await box(history);
    for (let turn = 0; turn < 3; turn += 1) {
      await history.locator(".leaf").click();
      expect(await box(history), `turn ${turn + 1}`).toEqual(before);
    }
  });

  test("from the archive it says so; with one oddity the date is plain; a text-only story has no picture or credit", async ({ page }) => {
    await expect(cell(fixture(page, "history-saved"), "history").locator(".otc__hist-now .otc__src")).toContainText(curiosity.fallback);
    await expect(cell(fixture(page, "history-one"), "history").locator(".leaf")).toHaveCount(0);
    const text = cell(fixture(page, "history-text-only"), "history");
    await expect(text.locator("img")).toHaveCount(0);
    await expect(text.locator(".otc__src")).not.toContainText(curiosity.imageCredit);
  });
});

test.describe("Off the clock: the GitHub year and Now making", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/fixtures/off-the-clock");
  });

  test("the year is one named picture with its total, without a legend or an arrow-keys hint; today is ringed, not filled", async ({ page }) => {
    const year = cell(fixture(page, "github"), "github");
    await expect(year.locator(".otc__k")).toHaveText(github.heading);
    const picture = year.getByRole("img", { name: /^GitHub contributions over the past year: [\d,]+\.$/ });
    await expect(picture).toHaveCount(1);
    await expect(year).not.toContainText("Less");
    await expect(year).not.toContainText("arrow keys");
    await expect(picture.locator("[tabindex], button")).toHaveCount(0);
    const today = picture.locator(".gh-year__day[data-today]");
    await expect(today).toHaveCount(1);
    await expect(today).toHaveCSS("box-shadow", /rgb/);
    await expect(year.locator(".otc__count")).toContainText(github.contributions("").trim());
  });

  test("on a phone only the year scrolls sideways, and it opens on today", async ({ page }) => {
    test.skip(width(page) > 760, "Phone widths");
    const picture = cell(fixture(page, "github"), "github").locator(".gh-year");
    await expect.poll(() => picture.evaluate((element) => element.scrollWidth > element.clientWidth && element.scrollLeft + element.clientWidth >= element.scrollWidth - 2)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width(page));
  });

  test("Now making: the live mark, the repository linked out, and its line; a project links to its case study", async ({ page }) => {
    const making = cell(fixture(page, "making"), "github").locator(".otc__making");
    await expect(making.locator(".otc__live")).toHaveText(offTheClock.live(offTheClock.nowMaking.sourceName));
    await expect(making.getByRole("link")).toHaveAccessibleName(/opens GitHub in a new tab/);
    await expect(cell(fixture(page, "making-project"), "github").locator(".otc__making-link")).toHaveAttribute("href", "/things-i-make/threshold");
    await expect(cell(fixture(page, "making-none"), "github").locator(".otc__making")).toHaveCount(0);
  });

  test("every feed down: the fallbacks, the archive's oddity, and GitHub's link", async ({ page }) => {
    const scope = fixture(page, "fallback");
    await expect(cell(scope, "reading")).toContainText(reading.fallback);
    await expect(cell(scope, "film")).toContainText(watched.fallback);
    await expect(cell(scope, "history")).toContainText(curiosity.fallback);
    await expect(cell(scope, "github").getByRole("link", { name: new RegExp(`^${github.sourceName}`) })).toBeVisible();
  });
});

test.describe("Off the clock without script", () => {
  test.use({ javaScriptEnabled: false });

  test("it is whole: the photo, the seven days as a plain list, the book, the film, the first oddity and the year", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section#off-the-clock");
    await expect(section.locator(".otc__run img")).toHaveCount(1);
    await expect(section.locator(".otc__day")).toHaveCount(7);
    await expect(section.locator("[role='radio']")).toHaveCount(0);
    await expect(section.locator("[data-otc='history'] .otc__hist-now .otc__date")).toBeVisible();
    await expect(section.locator("[data-otc='history'] .leaf")).toHaveCount(0);
  });
});

test.describe("Off the clock with reduced motion", () => {
  test("each piece, the week's days and the leaf show their end state at once", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section#off-the-clock");
    const read = () =>
      section.evaluate((root) =>
        [...root.querySelectorAll(".otc__run img, .otc__session, .otc__day, .otc__cover-img, .otc__hist-pic, .otc__hist-now > *, .otc__gh > :not(.gh-year)")].every((element) => {
          const style = getComputedStyle(element);
          return style.opacity === "1" && (style.transform === "none" || style.transform === "matrix(1, 0, 0, 1, 0, 0)");
        }),
      );
    await expectEndState(section.locator(".otc"), read, true);
    await hydrated(section);
    await section.locator("[data-otc='history'] .leaf").click();
    await expectEndState(section.locator("[data-otc='history']"), () => section.locator(".leaf__d").evaluate((element) => getComputedStyle(element).animationName), "none");
  });
});

test.describe("Off the clock: contrast, sizes and layout", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, measured on the rendered page, with another day chosen (${scheme})`, async ({ page, browserName }, info) => {
      test.skip(!info.project.name.endsWith(`-${scheme}`) || browserName !== "chromium", `Measured in Chromium, in the ${scheme} projects`);
      await page.goto("/fixtures/off-the-clock");
      const scope = fixture(page, "training-saturday");
      await hydrated(scope);
      await day(scope, 2).click();
      const texts = await page.locator("main").innerText();
      const failing = (await renderedContrast(page)).filter((reading) => texts.includes(reading.text) && (reading.median < reading.needs || reading.worst < reading.needs));
      expect(failing).toEqual([]);
    });
  }

  test("nothing is under 13 px, nothing scrolls sideways, and axe finds no violations", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("section#off-the-clock");
    await hydrated(section);
    const smallest = await section.evaluate((root) =>
      Math.min(...[...root.querySelectorAll("*")].filter((element) => [...element.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim())).map((element) => parseFloat(getComputedStyle(element).fontSize))),
    );
    expect(smallest).toBeGreaterThanOrEqual(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width(page));
    const results = await new AxeBuilder({ page }).include("#off-the-clock").analyze();
    expect(results.violations).toEqual([]);
  });

  test("filling in today's session moves nothing: the week sits where it does without script, where the session is empty", async ({ browser, page, baseURL }) => {
    /** Where the week sits under the workout's heading, and how tall the session's line is. */
    const place = (scope: Page) =>
      scope.locator("section#off-the-clock [data-otc='training']").evaluate((train) => {
        const top = train.getBoundingClientRect().top;
        return [Math.round(train.querySelector(".otc__week")!.getBoundingClientRect().top - top), Math.round(train.querySelector(".otc__session")!.getBoundingClientRect().height)];
      });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator("section#off-the-clock");
    await hydrated(section);
    await expect(section.locator(".otc__session > span:not([aria-hidden])")).not.toBeEmpty();
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: page.viewportSize()! });
    const still = await context.newPage();
    await still.goto("/");
    await still.evaluate(() => document.fonts.ready);
    await expect(still.locator("section#off-the-clock .otc__session > span:not([aria-hidden])")).toBeEmpty();
    const without = await place(still);
    await context.close();
    expect(await place(page)).toEqual(without);
  });
});

test.describe("Off the clock in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("the days, the chosen day, the live dot and the year's squares show, the chosen day apart from the rest", async ({ page }) => {
    await page.goto("/fixtures/off-the-clock");
    await hydrated(fixture(page, "training-saturday"));
    const colours = await expectMarksShow(page, {
      day: { selector: "[data-fixture='training-saturday'] .otc__day[aria-checked='false']", property: "border-top-color" },
      chosen: { selector: "[data-fixture='training-saturday'] .otc__day[aria-checked='true']", property: "background-color" },
      dot: { selector: "[data-fixture='making'] .otc__dot", property: "background-color" },
      square: { selector: "[data-fixture='github'] .gh-year__day", property: "outline-color" },
    });
    expect(colours.chosen[0]).not.toBe(colours.day[0]);
  });
});

test.describe("Off the clock under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the pieces and the year read the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator("section#off-the-clock");
    const at = await section.evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      section.evaluate((root) => [
        ...[...root.querySelectorAll(".otc > *, .otc__week")].map((element) => {
          const rect = element.getBoundingClientRect();
          return [Math.round(rect.width), Math.round(rect.height)];
        }),
        root.querySelector<HTMLElement>(".gh-year")?.scrollLeft ?? 0,
      ]);
    await expectStableUnderResize(page, measure, { at });
  });
});

test("the whole week fits its column at every width, with or without script", async ({ page }) => {
  await page.goto("/fixtures/off-the-clock");
  const fits = () => fixture(page, "training-saturday").locator(".otc__week").evaluate((element) => element.scrollWidth <= element.clientWidth + 1);
  await expect.poll(fits).toBe(true);
  expect(squash(await fixture(page, "training-saturday").locator(".otc__week").innerText())).toContain(days[0].short);
});
