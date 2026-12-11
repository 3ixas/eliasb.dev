import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { caseStudies } from "../src/content/stretch/case-studies";
import { receiptCopy } from "../src/content/stretch/finds";
import { howIWork, shortPrdDate } from "../src/content/stretch/how-i-work";
import { shownSource, work } from "../src/content/stretch/work";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Where I'm headed and the four habits (docs/design/DESIGN.md "The homepage, in order" 5, "The picture", Habits; Take
 * D 6): the section is Where I'm headed alone, keeping the `#how-i-work` anchor, whose lead's three ends each light
 * their strand; the four habits sit as notes on the pictures that prove them, Ship it with its flag on BNP Paribas,
 * Measure on Optegra, and Start and Write it down on Threshold, where a pencil writes out the PRD's first line. Loaded
 * with reduced motion (the config's default) unless a test says otherwise.
 */

const { headed } = work;
const { start, write, ship, measure, flag, prd, pencil } = howIWork;
const { quote, date } = caseStudies.threshold.prd;
const prdLink = `${prd.title}, ${shortPrdDate(date!)}`;

const section = (page: Page) => page.locator("section#how-i-work");
const lead = (page: Page) => section(page).locator(".headed__lead");
const end = (page: Page, index: number) => lead(page).getByRole("button", { name: headed.ends[index], exact: true });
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

  test("its heading, its lead ending at the third end, and three strands, each with its title, line and story link", async ({ page }) => {
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(headed.heading);
    await expect.poll(async () => squash(await lead(page).innerText())).toBe(headed.line);
    await expect(strands(page)).toHaveCount(3);
    for (const [index, bar] of headed.bars.entries()) {
      const strand = strands(page).nth(index);
      const { link } = shownSource(bar.source);
      await expect(strand.getByRole("heading", { level: 3 })).toHaveText(bar.title);
      await expect(strand.locator("p")).toHaveText(bar.soFar.text);
      await expect(strand.getByRole("link", { name: link.label })).toHaveAttribute("href", link.href);
    }
    // The tag, the source chips and the habits' own section are gone.
    await expect(section(page)).not.toContainText("So far");
    await expect(page.locator(".headed-how-band, .card, .section__note")).toHaveCount(0);
  });

  test("each end lights its strand: pressed, it and its noun take the strand's colour, the strand's rule thickens, and its title is read", async ({ page }) => {
    await hydrated(page);
    const status = section(page).locator("[role='status']");
    const ink = await lead(page).evaluate((element) => getComputedStyle(element).color);
    for (const index of [0, 1, 2]) {
      await end(page, index).click();
      await expect(end(page, index)).toHaveAttribute("aria-pressed", "true");
      await expect(end(page, index)).toHaveAttribute("aria-controls", `strand-${index}`);
      await expect(lead(page)).toHaveAttribute("data-lit", String(index));
      await expect(status).toHaveText(headed.bars[index].title);
      const noun = lead(page).locator(`.hw-n[data-s='${index}']`);
      await expect(noun).toHaveText(headed.nouns[index]);
      const lit = await end(page, index).evaluate((element) => getComputedStyle(element).color);
      expect(lit).not.toBe(ink);
      await expect(noun).toHaveCSS("color", lit);
      await expect.poll(() => strands(page).nth(index).evaluate((element) => getComputedStyle(element, "::before").height)).toBe("4px");
      for (const other of [0, 1, 2].filter((n) => n !== index)) await expect(end(page, other)).toHaveAttribute("aria-pressed", "false");
    }
    // Pressed again, it lets go, and from the keyboard too.
    await end(page, 2).click();
    await expect(lead(page)).not.toHaveAttribute("data-lit", /./);
    await end(page, 0).focus();
    await page.keyboard.press("Enter");
    await expect(lead(page)).toHaveAttribute("data-lit", "0");
  });

  test("#how-i-work lands on the section", async ({ page }) => {
    await page.goto("/#how-i-work");
    await expect(section(page)).toBeInViewport();
  });
});

test.describe("The four habits", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("each habit is a note on the picture that proves it", async ({ page }) => {
    for (const [plate, habit] of [
      ["bnp-paribas", ship],
      ["optegra", measure],
      ["threshold", start],
    ] as const) {
      const shown = note(page, plate, habit.habit);
      await expect(shown, habit.habit).toHaveCount(1);
      await expect.poll(async () => squash(await shown.locator("> p").first().innerText())).toBe(habit.note);
    }
    const written = page.locator("article#threshold .wd");
    await expect(written.getByRole("heading", { name: write.habit, exact: true })).toBeVisible();
    await expect(written.locator(".writ__said")).toHaveText(write.note);
  });

  test("the flag defaults to off, is named by the new path and described by its note, says each state and counts on the receipt", async ({ page }) => {
    await hydrated(page);
    const status = page.locator("article#bnp-paribas .note [role='status']");
    await expect(flagSwitch(page)).toHaveAttribute("aria-checked", "false");
    await expect(flagSwitch(page)).toHaveAccessibleDescription(flag.describedBy);
    await flagSwitch(page).click();
    await expect(flagSwitch(page)).toHaveAttribute("aria-checked", "true");
    await expect(status).toHaveText(flag.said.on);
    await expect(page.locator(".receipt")).toContainText(receiptCopy.flags("1"));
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

test.describe("Where I'm headed and the habits with reduced motion", () => {
  test("the lead's words, the strands, the notes and what the pencil writes show their end state at once", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const opaque = (selector: string) => page.evaluate((all) => [...document.querySelectorAll(all)].every((element) => getComputedStyle(element).opacity === "1"), selector);
    await expectEndState(lead(page), () => opaque("#how-i-work .headed__lead .w"), true);
    await expectEndState(section(page).locator(".headed__parts"), () => opaque("#how-i-work .headed__parts > li"), true);
    for (const plate of ["bnp-paribas", "optegra", "threshold"]) {
      const shown = page.locator(`article#${plate} .note`);
      const read = () => shown.evaluate((element) => [[...element.children].every((child) => getComputedStyle(child).opacity === "1"), getComputedStyle(element, "::before").transform]);
      await expectEndState(shown, read, [true, "matrix(1, 0, 0, 1, 0, 0)"]);
    }
    await pencilButton(page).click();
    const writ = page.locator("article#threshold .writ");
    await expectEndState(writ, () => writ.locator(".writ__page").evaluate((element) => [getComputedStyle(element).visibility, getComputedStyle(element).opacity]), ["visible", "1"]);
  });
});

test.describe("Where I'm headed and the habits with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("while BNP Paribas's picture is held, the hold finishes Ship it's note and its flag", async ({ page }) => {
    test.skip(width(page) < 1025, "The picture is held from 1025 px");
    await page.goto("/");
    const shown = page.locator("article#bnp-paribas .note");
    // ScrollAssembly has taken the note apart below the fold, so what follows is the hold's doing.
    await expect(shown).toHaveAttribute("data-asm-state", "assembling");
    const hold = page.locator(".hold").filter({ has: page.locator("article#bnp-paribas") });
    // Scroll to where the hold is nearly over (--held 0.93): the picture still pinned, the note no further up the screen.
    await expect.poll(() => hold.evaluate((element) => element.style.getPropertyValue("--hold-top"))).not.toBe("");
    const y = await hold.evaluate((element) => {
      const stuck = parseFloat(element.style.getPropertyValue("--hold-top"));
      const room = element.querySelector<HTMLElement>(".hold__room")!.offsetHeight;
      return Math.round(element.getBoundingClientRect().top + window.scrollY - stuck + 0.93 * room);
    });
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await expect.poll(() => hold.evaluate((element) => Number(element.style.getPropertyValue("--held")))).toBeGreaterThan(0.85);
    await expect(shown).toHaveAttribute("data-asm-state", "assembling");
    await expect.poll(() => shown.evaluate((element) => getComputedStyle(element, "::before").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
    await expect.poll(() => shown.evaluate((element) => [...element.children].every((child) => getComputedStyle(child).opacity === "1"))).toBe(true);
  });
});

test.describe("Where I'm headed and the habits without script", () => {
  test.use({ javaScriptEnabled: false });

  test("the lead reads whole with its ends as words, the strands are whole, and the flag is a still Off figure", async ({ page }) => {
    await page.goto("/");
    await expect.poll(async () => squash(await lead(page).innerText())).toBe(headed.line);
    await expect(lead(page).locator("[role='button']")).toHaveCount(0);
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
      Math.min(...[...document.querySelectorAll("#how-i-work *, .note *")].filter((element) => element.childNodes.length && [...element.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim())).map((element) => parseFloat(getComputedStyle(element).fontSize))),
    );
    expect(smallest).toBeGreaterThanOrEqual(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width(page));
    const results = await new AxeBuilder({ page }).include("#how-i-work").include(".note").analyze();
    expect(results.violations).toEqual([]);
  });

  test("the strands sit three across from 1025 px and stack under it; each note sits on its picture's plate", async ({ page }) => {
    await page.goto("/");
    await expect(strands(page)).toHaveCount(3);
    const tops = () => strands(page).evaluateAll((all) => all.map((element) => Math.round(element.getBoundingClientRect().top)));
    if (width(page) >= 1025) await expect.poll(async () => new Set(await tops()).size).toBe(1);
    else await expect.poll(async () => { const [first, second] = await tops(); return first < second; }).toBe(true);
    for (const plate of ["bnp-paribas", "optegra", "threshold"]) {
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

  test("the rules, the lit strand, the flag's states and the pencil all show", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await end(page, 0).click();
    await flagSwitch(page).click();
    const colours = await expectMarksShow(page, {
      rule: { selector: ".note", property: "background-color", pseudo: "::before" },
      strand: { selector: "#how-i-work .headed__parts > li:not(:first-child)", property: "background-color", pseudo: "::before" },
      lit: { selector: "#how-i-work .headed__parts > li:first-child", property: "background-color", pseudo: "::before" },
      track: { selector: ".flag-switch[aria-checked='true'] .flag-switch__track", property: "background-color" },
      pencil: { selector: ".pencil .pencil__wood", property: "stroke" },
    });
    expect(colours.lit[0]).not.toBe(colours.strand[0]);
    // Switched on, the knob is drawn in the highlight's text colour on the highlight.
    const knob = await page.locator(".flag-switch__knob").evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(knob).not.toBe(colours.track[0]);
  });
});

test.describe("Where I'm headed and the habits under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the strands and the notes read the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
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
