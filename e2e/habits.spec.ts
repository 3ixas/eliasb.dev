import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { caseStudies } from "../src/content/stretch/case-studies";
import { homeGlance } from "../src/content/stretch/glance";
import { receiptCopy } from "../src/content/stretch/finds";
import { howIWork, shortPrdDate } from "../src/content/stretch/how-i-work";
import { work } from "../src/content/stretch/work";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Where I'm headed and the two habits shown (docs/design/DESIGN.md "The homepage, in order" and "The picture", Habits):
 * the section keeps the `#how-i-work` anchor; each of its three points has a phrase that draws its cord
 * out of the rope. Ship it stands with its flag on BNP Paribas, and Write it down with its pencil on
 * Threshold. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const { headed } = work;
const { write, ship, flag, prd, pencil } = howIWork;
const { quote, date } = caseStudies.threshold.prd;
const prdLink = `${prd.title}, ${shortPrdDate(date!)}`;

const section = (page: Page) => page.locator("section#how-i-work");
const lead = (page: Page) => section(page).locator(".headed__lead");
const end = (page: Page, index: number) => section(page).getByRole("button", { name: headed.towards[index].aim, exact: true });
const strands = (page: Page) => section(page).locator(".headed__parts > li");
const note = (page: Page, plate: string, habit: string) => page.locator(`article#${plate} .note`).filter({ has: page.getByRole("heading", { name: habit, exact: true }) });
const flagSwitch = (page: Page) => page.locator("article#bnp-paribas").getByRole("switch", { name: flag.newPath });
const pencilButton = (page: Page) => page.locator("article#threshold").getByRole("button", { name: pencil.name, exact: true });
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/** Each control answers only once React has attached its handler. */
const hydrated = async (page: Page) => {
  for (const control of [end(page, 0), flagSwitch(page), pencilButton(page)]) {
    await expect.poll(() => control.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  }
};

test.describe("Where I'm headed", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("its heading, its line, and the three things he is working towards", async ({ page }) => {
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(headed.heading);
    await expect(lead(page)).toHaveText(headed.line);
    await expect(section(page).getByRole("list", { name: headed.intro })).toBeVisible();
    await expect(strands(page).locator("p")).toHaveText(headed.towards.map(({ aim, rest }) => aim + rest));
  });

  test("a point's phrase draws its cord out: underlined while it is, one at a time, by the pointer and the keyboard", async ({ page }) => {
    await hydrated(page);
    const stage = section(page).locator(".headed__stage");
    for (const index of [0, 1, 2]) {
      await end(page, index).click();
      await expect(end(page, index)).toHaveAttribute("aria-pressed", "true");
      await expect(stage).toHaveAttribute("data-out", String(index));
      await expect(end(page, index)).toHaveCSS("background-size", "100% 2px");
      for (const other of [0, 1, 2].filter((n) => n !== index)) {
        await expect(end(page, other)).toHaveAttribute("aria-pressed", "false");
        await expect(end(page, other)).toHaveCSS("background-size", "0px 2px");
      }
    }
    // Pressed again, it is laid back in; Escape does the same, and Enter draws it.
    await end(page, 2).click();
    await expect(stage).not.toHaveAttribute("data-out", /./);
    await end(page, 0).focus();
    await page.keyboard.press("Enter");
    await expect(end(page, 0)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(end(page, 0)).toHaveAttribute("aria-pressed", "false");
    await expect(stage).not.toHaveAttribute("data-out", /./);
  });

  test("#how-i-work lands on the section", async ({ page }) => {
    await page.goto("/#how-i-work");
    await expect(section(page)).toBeInViewport();
  });
});

test.describe("The habits", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("each habit is a note on the picture that proves it", async ({ page }) => {
    const shipped = note(page, "bnp-paribas", ship.habit);
    await expect(shipped).toHaveCount(1);
    await expect.poll(async () => squash(await shipped.locator("> p").first().innerText())).toBe(`${homeGlance.ship.before}${flag.describedBy}${homeGlance.ship.after}`);
    const written = page.locator("article#threshold .wd");
    await expect(written.getByRole("heading", { name: write.habit, exact: true })).toBeVisible();
    await expect(written.locator(".writ__said")).toHaveText(write.note);
    await expect(page.locator(".note")).toHaveCount(2);
  });

  test("the flag defaults to off, is named by the new path and described by its note, says each state and counts on the visitor's pass", async ({ page }) => {
    await hydrated(page);
    const status = page.locator("article#bnp-paribas .note [role='status']");
    await expect(flagSwitch(page)).toHaveAttribute("aria-checked", "false");
    await expect(flagSwitch(page)).toHaveAccessibleDescription(flag.describedBy);
    await flagSwitch(page).click();
    await expect(flagSwitch(page)).toHaveAttribute("aria-checked", "true");
    await expect(status).toHaveText(flag.said.on);
    await page.locator("#say-hello").scrollIntoViewIfNeeded();
    await expect(page.locator(".guest__count").last()).toContainText(receiptCopy.flags("1"));
    await flagSwitch(page).focus();
    await page.keyboard.press("Space");
    await expect(flagSwitch(page)).toHaveAttribute("aria-checked", "false");
    await expect(status).toHaveText(flag.said.off);
  });

  test("the pencil writes out the PRD's first line in Write it down's place, with the PRD link under it, and says so", async ({ page }) => {
    await hydrated(page);
    const written = page.locator("article#threshold .wd");
    const page_ = written.locator(".writ__page");
    await expect(pencilButton(page)).toHaveAttribute("aria-pressed", "false");
    await expect(page_).toBeHidden();
    await pencilButton(page).click();
    await expect(pencilButton(page)).toHaveAttribute("aria-pressed", "true");
    await expect(written.locator("[role='status']")).toHaveText(pencil.said(quote, date!));
    await expect(page_.locator("p")).toHaveText(quote);
    await expect(page_.getByRole("link", { name: prdLink })).toHaveAttribute("href", prd.href);
    await expect(written.locator(".writ__said")).toBeHidden();
    // Pressed again, the note comes back.
    await pencilButton(page).click();
    await expect(written.locator(".writ__said")).toBeVisible();
    await expect(page_).toBeHidden();
  });
});

test.describe("What the pencil writes, with reduced motion", () => {
  test("shows its end state at once", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await pencilButton(page).click();
    const writ = page.locator("article#threshold .writ");
    await expectEndState(writ, () => writ.locator(".writ__page").evaluate((element) => [getComputedStyle(element).visibility, getComputedStyle(element).opacity]), ["visible", "1"]);
  });
});

test.describe("Where I'm headed and the habits without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the line and the points read whole, as plain words, and the flag is a still Off figure", async ({ page }) => {
    await page.goto("/");
    await expect(lead(page)).toHaveText(headed.line);
    await expect(section(page).locator("[role='button']")).toHaveCount(0);
    await expect(strands(page)).toHaveCount(3);
    await expect(page.locator("article#bnp-paribas [role='switch']")).toHaveCount(0);
    await expect(page.locator("article#bnp-paribas .note")).toContainText(flag.off);
    await expect(page.locator("article#threshold .writ__said")).toHaveText(write.note);
  });
});

test.describe("Where I'm headed and the habits: contrast, sizes and layout", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, measured on the rendered page, with each strand lit in turn (${scheme})`, async ({ page, browserName }, info) => {
      test.skip(!info.project.name.endsWith(`-${scheme}`) || browserName !== "chromium", `Measured in Chromium, in the ${scheme} projects`);
      await page.goto("/");
      await hydrated(page);
      const texts = async () => [await section(page).innerText(), ...(await page.locator(".note").allInnerTexts())].join("\n");
      const failing = async () => {
        const all = await texts();
        return (await renderedContrast(page)).filter((reading) => all.includes(reading.text) && (reading.median < reading.needs || reading.worst < reading.needs));
      };
      expect(await failing()).toEqual([]);
      for (const index of [0, 1, 2]) {
        await end(page, index).click();
        expect(await failing(), `strand ${index} lit`).toEqual([]);
      }
      await pencilButton(page).click();
      expect(await failing(), "the pencil's page").toEqual([]);
    });
  }

  test("nothing is under 13 px, nothing scrolls sideways, and axe finds no violations with a strand lit and the page written", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await end(page, 1).click();
    await pencilButton(page).click();
    await flagSwitch(page).click();
    const smallest = await page.evaluate(() =>
      Math.min(
        ...[...document.querySelectorAll("#how-i-work *, .note *")]
          .filter((element) => element.childNodes.length && [...element.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim()))
          .map((element) => parseFloat(getComputedStyle(element).fontSize)),
      ),
    );
    expect(smallest).toBeGreaterThanOrEqual(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width(page));
    const results = await new AxeBuilder({ page }).include("#how-i-work").include(".note").analyze();
    expect(results.violations).toEqual([]);
  });

  test("the strands stand one under another; each note sits on its picture's plate", async ({ page }) => {
    await page.goto("/");
    await expect(strands(page)).toHaveCount(3);
    await expect
      .poll(async () => {
        const [first, second, third] = await strands(page).evaluateAll((all) => all.map((element) => Math.round(element.getBoundingClientRect().top)));
        return first < second && second < third;
      })
      .toBe(true);
    for (const plate of ["bnp-paribas", "threshold"]) {
      const onPlate = async () => {
        const [noteBox, plateBox] = await Promise.all([page.locator(`article#${plate} .note`).boundingBox(), page.locator(`article#${plate}`).boundingBox()]);
        return !!noteBox && !!plateBox && noteBox.x >= plateBox.x - 1 && noteBox.x + noteBox.width <= plateBox.x + plateBox.width + 1;
      };
      await expect.poll(onPlate, `${plate}'s note sits on its plate`).toBe(true);
    }
  });
});

test.describe("Where I'm headed and the habits in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("the rules, the flag's states and the pencil all show, and each point's phrase keeps an underline", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await end(page, 0).click();
    await flagSwitch(page).click();
    const colours = await expectMarksShow(page, {
      rule: { selector: ".note", property: "background-color", pseudo: "::before" },
      track: { selector: ".flag-switch[aria-checked='true'] .flag-switch__track", property: "background-color" },
      pencil: { selector: ".pencil .pencil__wood", property: "stroke" },
    });
    for (const index of [0, 1, 2]) await expect(end(page, index)).toHaveCSS("text-decoration-line", "underline");
    // Switched on, the knob is drawn in the highlight's text colour on the highlight.
    const knob = await page.locator(".flag-switch__knob").evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(knob).not.toBe(colours.track[0]);
  });
});

test.describe("Where I'm headed and the habits under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the strands and the notes read the same after 25 height changes as on a fresh load", async ({ page, browserName }) => {
    test.slow(); // The page settles twice for each of its heights.
    if (browserName === "webkit") test.slow();
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const at = await section(page).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("#how-i-work :is(.headed__lead, .headed__parts > li), .note")].map((element) => {
          const rect = element.getBoundingClientRect();
          return [Math.round(rect.width), Math.round(rect.height)];
        }),
      );
    await expectStableUnderResize(page, measure, { at });
  });
});
