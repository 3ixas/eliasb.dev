import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { offTheClock } from "../src/content/stretch/off-the-clock";
import { expectMarksShow } from "./support/forced-colors";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Off the clock (docs/design/DESIGN.md "The homepage, in order"): the still life, whose weight stack is the training week,
 * with the book, the ticket, the tear-off calendar and the running photo; and GitHub's year as a scarf. The homepage shows
 * it on live feeds; `/fixtures/still-life` and `/fixtures/scarf` show what each feed can send, one case at a time, on a
 * Saturday. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const { training, reading, watched, curiosity, github, nowMaking } = offTheClock;
const { days } = training;
const SATURDAY = 5;
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const section = (page: Page) => page.locator("section#off-the-clock");
const item = (page: Page, name: "stack" | "book" | "ticket" | "calendar" | "print") => section(page).locator(`.still__item[data-item='${name}']`);
const day = (page: Page, index: number) => section(page).getByRole("radiogroup", { name: training.week }).getByRole("radio", { name: `${days[index].long}: ${days[index].session}` });
const title = (page: Page) => item(page, "stack").locator(".still__label");
const session = (page: Page) => item(page, "stack").locator(".still__session");

/** Opens a case of the still life, answering: the fixture pins the day, so its week is a set of days before script runs. */
async function still(page: Page, name = "plain") {
  await page.goto(`/fixtures/still-life?case=${name}`);
  await expect(section(page).locator(".stack[data-live]")).toBeVisible();
}
const scarf = (page: Page, name = "plain") => page.goto(`/fixtures/scarf?case=${name}`);

test.describe("Off the clock: on the homepage", () => {
  test("its heading, then the week, the book, the film, this week in history, the photo and GitHub's year, with no note", async ({ page }) => {
    await page.goto("/");
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(offTheClock.heading);
    await expect(section(page).locator(".section__note")).toHaveCount(0);
    expect(await section(page).locator(".still__item").evaluateAll((all) => all.map((element) => (element as HTMLElement).dataset.item))).toEqual(["stack", "book", "ticket", "calendar", "print"]);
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

test.describe("Off the clock: the training week", () => {
  test("today is marked and chosen, and the heading is today's workout", async ({ page }) => {
    await still(page);
    await expect(day(page, SATURDAY)).toHaveAttribute("aria-checked", "true");
    await expect(day(page, SATURDAY)).toHaveAttribute("data-today", "");
    await expect(item(page, "stack").locator("[data-today]")).toHaveCount(1);
    await expect(title(page)).toHaveText(training.title);
    await expect(session(page)).toHaveText(days[SATURDAY].session);
  });

  test("a day can be pressed, or reached with the arrow keys, Home and End; the heading says the day", async ({ page }) => {
    await still(page);
    await day(page, 2).click();
    await expect(day(page, 2)).toHaveAttribute("aria-checked", "true");
    await expect(title(page)).toHaveText(training.dayTitle(days[2].long));
    await expect(session(page)).toHaveText(days[2].session);
    await page.keyboard.press("ArrowDown");
    await expect(day(page, 3)).toBeFocused();
    await expect(title(page)).toHaveText(training.dayTitle(days[3].long));
    await page.keyboard.press("End");
    await expect(day(page, 6)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(day(page, 0)).toBeFocused();
    await expect(day(page, 0)).toHaveAttribute("tabindex", "0");
    await expect(day(page, SATURDAY)).toHaveAttribute("tabindex", "-1");
    // Back on today, the heading is today's workout again.
    await day(page, SATURDAY).click();
    await expect(title(page)).toHaveText(training.title);
  });

  test("the pin drags to another day, and a press that starts on a plate drags nothing", async ({ page }) => {
    await still(page);
    const middle = async (locator: ReturnType<typeof day>) => {
      const { x, y, width, height } = (await locator.boundingBox())!;
      return { x: x + width / 2, y: y + height / 2 };
    };
    const pin = item(page, "stack").locator(".stack__pin");
    await pin.scrollIntoViewIfNeeded();
    const [from, saturday, tuesday] = [await middle(pin), await middle(day(page, SATURDAY)), await middle(day(page, 1))];
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x, from.y + (tuesday.y - saturday.y), { steps: 8 });
    await page.mouse.up();
    await expect(day(page, 1)).toHaveAttribute("aria-checked", "true");
    await expect(session(page)).toHaveText(days[1].session);
    // Only the pin is held from the page: a finger on a plate still scrolls.
    await expect(pin).toHaveCSS("touch-action", "none");
    await expect(day(page, 1)).not.toHaveCSS("touch-action", "none");
  });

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

  test("the film's line is the date it was watched, with its stars, and is heard in full", async ({ page }) => {
    await still(page, "film-long");
    const label = item(page, "ticket").locator(".still__quiet");
    // The date never splits; the dot between it and the stars is DotLine's.
    expect(await label.locator(".dot-line__part").allTextContents()).toEqual(["Last watched 14\u00a0Sep", "★★★½"]);
    await expect(label.locator(".sr-only")).toHaveText("Last watched 14 September, rated 3.5 out of 5");
    await expect(item(page, "ticket").getByRole("link")).toHaveAccessibleName(/opens Letterboxd in a new tab/);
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

test.describe("Off the clock: this week in history", () => {
  const leaf = (page: Page, date: string) => item(page, "calendar").getByRole("button", { name: curiosity.nextFact(date) });
  const credit = (page: Page) => item(page, "calendar").locator(".still__credits > [data-shown]");

  test("live: it says so and credits its picture, and its leaf tears to the next fact, politely announced, and round again", async ({ page }) => {
    await still(page);
    await expect(item(page, "calendar").getByRole("heading", { level: 3 })).toHaveText(curiosity.label);
    await expect(credit(page)).toContainText(offTheClock.live(curiosity.sourceName));
    await expect(credit(page)).toContainText(`${curiosity.imageCredit} The Museum of Flight`);
    await expect(item(page, "calendar").locator("[aria-live='polite']")).toHaveText("The first Ford Model T is built.");
    await leaf(page, "28 September 1924").click();
    await expect(item(page, "calendar").locator("[aria-live='polite']")).toHaveText(/^A team from the United States Army/);
    await expect(credit(page)).not.toContainText(curiosity.imageCredit);
    await item(page, "calendar").getByRole("button").click();
    await expect(item(page, "calendar").locator("[aria-live='polite']")).toHaveText("The first Ford Model T is built.");
  });

  test("tearing a leaf moves nothing around it", async ({ page }) => {
    await still(page);
    const boxes = () => section(page).locator(".still__item, .still__words, .pad").evaluateAll((all) => all.map((element) => Object.values(element.getBoundingClientRect().toJSON() as object).map(Math.round)));
    await item(page, "calendar").scrollIntoViewIfNeeded();
    const before = await boxes();
    for (let turn = 0; turn < 3; turn += 1) {
      await item(page, "calendar").getByRole("button").click();
      expect(await boxes(), `turn ${turn + 1}`).toEqual(before);
    }
  });

  test("from the archive it says so; with one fact there is nothing to tear; with none there is no calendar", async ({ page }) => {
    await still(page, "saved");
    await expect(credit(page)).toContainText(curiosity.fallback);
    await still(page, "fact-wide");
    await expect(item(page, "calendar").getByRole("button")).toHaveCount(0);
    await still(page, "fact-none");
    await expect(item(page, "calendar")).toHaveCount(0);
  });

  test("a birth is said to be one", async ({ page }) => {
    await still(page, "fact-birth");
    await expect(leaf(page, curiosity.born("28 September 1852"))).toHaveCount(1);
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

  test("it is whole: the seven days as a plain list, the photo, the first fact and the plain year", async ({ page }) => {
    await page.goto("/");
    const home = section(page);
    await expect(home.locator(".stack__week").first().getByRole("listitem")).toHaveCount(7);
    await expect(home.getByRole("radio")).toHaveCount(0);
    await expect(home.locator("[data-item='print'] img").first()).toBeVisible();
    await expect(home.locator(".pad__tear")).toHaveCount(0);
    await scarf(page);
    await expect(home.locator(".gh-year")).toBeVisible();
    // The scarf's own ground, four screens tall, goes with the scarf.
    expect((await home.locator(".scarf").boundingBox())!.height).toBeLessThan(700);
  });
});

test.describe("Off the clock: contrast, sizes and layout", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, measured on the rendered page, with another day chosen (${scheme})`, async ({ page, browserName }, info) => {
      test.skip(!info.project.name.endsWith(`-${scheme}`) || browserName !== "chromium", `Measured in Chromium, in the ${scheme} projects`);
      await still(page);
      await day(page, 2).click();
      expect((await renderedContrast(page)).filter(({ median, worst, needs }) => median < needs || worst < needs)).toEqual([]);
    });
  }

  test("nothing scrolls sideways, whatever the feeds send, and axe finds no violations", async ({ page }) => {
    for (const name of ["plain", "book-long", "film-long", "fact-long-wide", "none"]) {
      await still(page, name);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(width(page));
    }
    await page.goto("/");
    await expect(section(page).getByRole("radio").first()).toBeAttached();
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
        [...root.querySelectorAll<HTMLElement>(".still, .still__item, .stack, .still__thing")].map((element) => [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight]),
      );
    await expectStableUnderResize(page, measure, { at });
  });
});
