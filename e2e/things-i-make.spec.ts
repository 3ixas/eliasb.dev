import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { featuredSlugs, HOMEPAGE_INDEX_ROWS, projectIndex, projects } from "../src/content/projects";
import { ageText, argusPositions, argusProvenanceCopy, formatUsd, priceSteps, priceText, unrealisedUsd } from "../src/content/stretch/argus-provenance";
import { finds, foundLine, objectName, receiptCopy } from "../src/content/stretch/finds";
import { breakMinutes, flowtimeBreakCopy } from "../src/content/stretch/flowtime-break";
import { thingsIMake } from "../src/content/stretch/site-copy";
import { caseStudyLink, thingsPictures } from "../src/content/stretch/things-pictures";
import { thresholdLinkCopy } from "../src/content/stretch/threshold-link";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Things I make (docs/design/DESIGN.md "The homepage, in order" 4, "Pictures", "Finds"; Take D 5): Threshold, Argus Risk
 * and Flowtime as pictures in the gallery's run, each doing what the product does with its working control beside it
 * and an object that turns it to a drawn back; then the other projects as paper strips, newest first, and the archive
 * link with the true count. Loaded with reduced motion (the config's default) unless a test says otherwise.
 */

const slugs = ["threshold", "argus-risk", "flowtime"] as const;
type Slug = (typeof slugs)[number];
const objects = { threshold: "key", "argus-risk": "hourglass", flowtime: "tomato" } as const;
const backs = { threshold: thingsPictures.threshold.back, "argus-risk": thingsPictures.argus.back, flowtime: thingsPictures.flowtime.back } as const;
const project = (slug: Slug) => projects.find((entry) => entry.slug === slug)!;
const others = projectIndex(projects, featuredSlugs).slice(0, HOMEPAGE_INDEX_ROWS);
const rowOutcomes: Readonly<Partial<Record<string, string>>> = thingsIMake.rowOutcomes;
const line = (slug: string, outcome: string) => rowOutcomes[slug] ?? outcome;

const section = (page: Page) => page.locator("section#things-i-make");
const plate = (page: Page, slug: Slug) => section(page).locator(`article#${slug}`);
const handle = (page: Page, slug: Slug, open = false) => plate(page, slug).getByRole("button", { name: objectName(project(slug).name, open), exact: true });
const said = (page: Page, slug: Slug) => plate(page, slug).locator(".plate__pic > [role='status']");
const rows = (page: Page) => section(page).locator(".things__rows .row");
const keys = (page: Page) => plate(page, "threshold").getByRole("group", { name: thingsPictures.threshold.keys });
const slider = (page: Page) => plate(page, "flowtime").getByRole("slider", { name: flowtimeBreakCopy.slider });
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const squash = (text: string) => text.replace(/\s+/g, " ").trim();
const LINK = "threshold-beta.vercel.app/london?district=hackney&type=room";
const { session } = thingsPictures.flowtime;

/** Each control answers only once React has attached its handler. */
const hydrated = async (page: Page) => {
  for (const control of [handle(page, "threshold"), handle(page, "argus-risk"), handle(page, "flowtime"), slider(page)]) {
    await expect.poll(() => control.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  }
};
/** Every picture turned to its back, each back's drawing loaded and shown. */
const openAll = async (page: Page) => {
  for (const slug of slugs) {
    await handle(page, slug).click();
    await expect(plate(page, slug).locator(".under .ud").first()).toBeVisible();
  }
};
/** The screenshot Threshold's picture shows: the one at full opacity. */
const shown = (page: Page) =>
  plate(page, "threshold")
    .locator(".plate__shot")
    .evaluateAll((all) => all.filter((element) => getComputedStyle(element).opacity === "1").map((element) => element.getAttribute("alt")));

test.describe("Things I make", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
  });

  test("a heading and no note, the three pictures in order with their names, lines, screenshots and case study links, then the rows and the archive link", async ({ page }) => {
    await expect(section(page).getByRole("heading", { level: 2 })).toHaveText(thingsIMake.heading);
    await expect(section(page).locator(".section__note")).toHaveCount(0);
    expect(await section(page).locator("article.plate").evaluateAll((all) => all.map((element) => element.id))).toEqual([...slugs]);
    for (const slug of slugs) {
      const { name, outcome, screenshot } = project(slug);
      await expect(plate(page, slug).getByRole("heading", { level: 3 })).toHaveText(name);
      await expect(plate(page, slug).locator(".plate__line")).toHaveText(line(slug, outcome));
      await expect(plate(page, slug).getByRole("img", { name: screenshot!.alt, exact: true })).toHaveCount(1);
      const link = plate(page, slug).locator("a.plate__link");
      await expect(link).toHaveText(caseStudyLink(name));
      await expect(link).toHaveAttribute("href", `/things-i-make/${slug}`);
    }
    const all = section(page).getByRole("link", { name: thingsIMake.allThings(projects.length) });
    await expect(all).toHaveAttribute("href", "/things-i-make");
    await expect(all).toContainText(`(${projects.length})`);
  });

  test("the run staggers on: from 1025 px Threshold's and Flowtime's words sit left of their pictures and Argus Risk's right; narrower, each picture sits over its words", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    for (const slug of slugs) {
      const [picture, text] = await Promise.all([plate(page, slug).locator(".plate__pic").boundingBox(), plate(page, slug).locator(".plate__text").boundingBox()]);
      if (width(page) >= 1025) {
        if (slug === "argus-risk") expect(text!.x, slug).toBeGreaterThanOrEqual(picture!.x + picture!.width - 1);
        else expect(picture!.x, slug).toBeGreaterThanOrEqual(text!.x + text!.width - 1);
      } else {
        expect(text!.y + text!.height, slug).toBeGreaterThan(picture!.y + picture!.height);
      }
    }
  });

  test("Threshold's keys build the live link a part at a time and show where Threshold is at each step; at Place the jar fills with the answer", async ({ page }) => {
    const picture = plate(page, "threshold");
    const [calculator, costs] = thingsPictures.threshold.screens;
    const answer = project("threshold").screenshot!.alt;
    await expect(picture.locator(".link__url")).toHaveText(LINK);
    const steps = keys(page).getByRole("button");
    await expect(steps).toHaveText([thresholdLinkCopy.city, thresholdLinkCopy.district, thresholdLinkCopy.place]);
    for (const step of await steps.all()) expect(Math.min(...Object.values((await step.boundingBox())!).slice(2))).toBeGreaterThanOrEqual(44);
    // The picture's end: the whole link, the answer, and the jar full.
    await expect(steps.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => shown(page)).toEqual([answer]);
    const jar = picture.getByRole("img", { name: thingsPictures.threshold.jar.description, exact: true });
    await expect(jar.locator(".jar__fill")).toHaveText(["£2,500", "£1,496", "£1,496"]);
    await expect.poll(() => jar.locator(".jar__fill").evaluateAll((all) => all.map((element) => getComputedStyle(element).opacity))).toEqual(["1", "1", "1"]);

    // By keyboard: City opens on the calculator with its part of the link lit, and the jar empties.
    await steps.nth(0).focus();
    await page.keyboard.press("Space");
    await expect(steps.nth(0)).toHaveAttribute("aria-pressed", "true");
    await expect(steps.nth(2)).toHaveAttribute("aria-pressed", "false");
    await expect.poll(() => shown(page)).toEqual([calculator.alt]);
    await expect.poll(() => jar.locator(".jar__fill").first().evaluate((element) => getComputedStyle(element).opacity)).toBe("0");
    const parts = picture.locator(".link__part");
    const ink = (index: number) => parts.nth(index).evaluate((element) => getComputedStyle(element).color);
    expect(await ink(1)).not.toBe(await ink(0));
    // By pointer: District opens on the costs.
    await steps.nth(1).click();
    await expect.poll(() => shown(page)).toEqual([costs.alt]);
    expect(await ink(1)).toBe(await ink(0));
    expect(await ink(2)).not.toBe(await ink(0));
    await steps.nth(2).click();
    await expect.poll(() => shown(page)).toEqual([answer]);
    // The link itself never changes form: the keys light its parts.
    await expect(picture.locator(".link__url")).toHaveText(LINK);
  });

  test("Argus Risk's ticks hang on the stream with what they priced, where from and how old; New event prices the oldest afresh and says so", async ({ page }) => {
    const picture = plate(page, "argus-risk");
    const tags = picture.getByRole("list", { name: argusProvenanceCopy.description, exact: true }).getByRole("listitem");
    await expect(tags).toHaveCount(argusPositions.length);
    for (const [index, position] of argusPositions.entries()) {
      const age = position.age > 5 ? argusProvenanceCopy.stale : ageText(position.age);
      // The dot between price and age is the wide layout's; on a phone the age is a pill of its own.
      const undotted = (text: string) => squash(text.replace("·", " "));
      expect(undotted(await tags.nth(index).innerText())).toBe(undotted(`${position.symbol} ${formatUsd(unrealisedUsd(position))} ${priceText(position)} · ${age}`));
    }
    await expect(tags.nth(2)).toHaveAttribute("data-stale", "");
    await expect(picture.locator(".stream__note")).toHaveText(thingsPictures.argus.mark);
    const status = picture.locator(".stream [role='status']");
    await expect(status).toHaveText("");

    const oldest = argusPositions[2];
    const next = { ...oldest, price: Math.round(oldest.price * (1 + priceSteps[0]) * 100) / 100 };
    await picture.getByRole("button", { name: argusProvenanceCopy.newEvent, exact: true }).click();
    await expect(status).toHaveText(argusProvenanceCopy.announce(next.symbol, priceText(next), formatUsd(unrealisedUsd(next))));
    await expect(tags.nth(2)).not.toHaveAttribute("data-stale", "");
    await expect(tags.nth(2).locator(".tag__age")).toHaveText(ageText(0));
    await expect(tags.nth(2).locator("b")).toHaveText(formatUsd(unrealisedUsd(next)));
  });

  test("New event goes round Argus Risk's prices in turn, the oldest first, however fast it is pressed", async ({ page }) => {
    const picture = plate(page, "argus-risk");
    const status = picture.locator(".stream [role='status']");
    const oldestFirst = [...argusPositions].sort((a, b) => b.age - a.age).map(({ symbol }) => symbol);
    for (const symbol of [...oldestFirst, ...oldestFirst]) {
      await picture.getByRole("button", { name: argusProvenanceCopy.newEvent, exact: true }).click();
      await expect(status).toHaveText(new RegExp(`^${symbol.replace(".", "\\.")}:`));
    }
  });

  test("reduced motion switched on mid-visit rests Threshold's link on its answer", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.reload();
    await hydrated(page);
    // The picture just coming on screen: the link is at its first step.
    await plate(page, "threshold").evaluate(async (element) => {
      window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - window.innerHeight + 40, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    await expect(plate(page, "threshold")).toHaveAttribute("data-step", "0");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(plate(page, "threshold")).toHaveAttribute("data-step", "2");
  });

  test("Flowtime's slider starts on the 38-minute session and an 8-minute break, and the dial follows it by keyboard", async ({ page }) => {
    const range = slider(page);
    const dial = plate(page, "flowtime").locator(".dial");
    const out = plate(page, "flowtime").locator(".flow__out p");
    await expect(range).toHaveValue(String(session));
    await expect(range).toHaveAttribute("aria-valuetext", "38 minutes of focus, an 8-minute break");
    await expect(out).toHaveText([`${flowtimeBreakCopy.focus} ${flowtimeBreakCopy.minutes(38)}`, `${flowtimeBreakCopy.break} ${flowtimeBreakCopy.minutes(8)}`]);
    await expect(dial.locator("line.is-f")).toHaveCount(38);
    await expect(dial.locator("line.is-b")).toHaveCount(8);
    await range.focus();
    for (let press = 0; press < 3; press += 1) await page.keyboard.press("ArrowRight");
    await expect(range).toHaveValue("41");
    await expect(range).toHaveAttribute("aria-valuetext", flowtimeBreakCopy.valueText(41, breakMinutes(41)));
    await expect(out.nth(1)).toHaveText(`${flowtimeBreakCopy.break} ${flowtimeBreakCopy.minutes(9)}`);
    await expect(dial.locator("line.is-f")).toHaveCount(41);
    await expect(dial.locator("line.is-b")).toHaveCount(9);
  });

  test("Illustrative sits only on Argus Risk's positions and Flowtime's one 38-minute session (D7)", async ({ page }) => {
    await openAll(page);
    const marked = await section(page).evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>("*")]
        .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && /Illustrative/.test(node.textContent!)))
        .map((element) => element.className),
    );
    expect(marked).toEqual(["stream__note", "ud-flo__note"]);
  });

  test("each object is a 44 px button named for its picture, and turns it from the keyboard: Enter shows the back and finds it once, Escape turns it back", async ({ page }) => {
    const found = page.locator(".receipt .receipt__found");
    await expect(found).toHaveText(receiptCopy.found(0));
    for (const [index, slug] of slugs.entries()) {
      const object = handle(page, slug);
      const box = (await object.boundingBox())!;
      expect(Math.min(box.width, box.height), slug).toBeGreaterThanOrEqual(44);
      await object.focus();
      await page.keyboard.press("Enter");
      const turned = handle(page, slug, true);
      await expect(turned).toHaveAttribute("aria-expanded", "true");
      await expect(turned).toBeFocused();
      await expect(said(page, slug)).toHaveText(foundLine(finds.find(({ key }) => key === objects[slug])!.name, index + 1));
      const back = plate(page, slug).locator(".under");
      await expect(back.locator(".under__h")).toHaveText(backs[slug].heading);
      await expect(plate(page, slug).locator(".turn__front")).toHaveAttribute("inert", "");
      await expect(found).toHaveText(receiptCopy.found(index + 1));
      await page.keyboard.press("Escape");
      await expect(object).toHaveAttribute("aria-expanded", "false");
      await expect(object).toBeFocused();
      await expect(back).toBeHidden();
    }
  });

  test("each back is described, draws its labels over 720 px, and a press on the back turns it back", async ({ page }) => {
    await openAll(page);
    for (const slug of slugs) {
      const back = plate(page, slug).locator(".under");
      await expect(back.getByRole("img", { name: backs[slug].description, exact: true }), slug).toHaveCount(1);
      await expect(back.locator("dl"), slug).toBeVisible({ visible: width(page) > 720 });
    }
    const flow = plate(page, "flowtime").locator(".ud-flo");
    const { pomodoro, flowtime, mark } = thingsPictures.flowtime.back;
    expect(squash(await flow.innerText())).toBe(squash(`${pomodoro.name} ${pomodoro.line} ${flowtime.name} ${flowtime.line} ${mark}`));
    // One tick a minute: Pomodoro's 38 minutes with 13 of them lost to the cut, then its 5; Flowtime's 38, then its 8.
    await expect(flow.locator(".ud-flo__row--pom i")).toHaveCount(session + pomodoro.rest);
    await expect(flow.locator(".ud-flo__row--pom i.is-lost")).toHaveCount(session - pomodoro.cut);
    await expect(flow.locator(".ud-flo__row--flow i.is-break")).toHaveCount(flowtime.rest);
    await expect(plate(page, "threshold").locator(".ud-thr__tests i")).toHaveCount(182);
    await plate(page, "argus-risk").locator(".under").click();
    await expect(handle(page, "argus-risk")).toHaveAttribute("aria-expanded", "false");
  });

  test("the others are bordered paper strips newest first with visible 60 × 40 px thumbnails, marked ↗ when leaving the site", async ({ page }) => {
    await expect(rows(page)).toHaveCount(others.length);
    for (const [index, entry] of others.entries()) {
      const row = rows(page).nth(index);
      await expect(row).toHaveCSS("border-top-width", "1px");
      await expect(row.locator(".row__name")).toHaveText(entry.name);
      await expect(row.locator(".row__line")).toHaveText(line(entry.slug, entry.outcome));
      await expect(row.locator(".row__meta")).toContainText(String(entry.year));
      const href = (entry.links.caseStudy ?? entry.links.live ?? entry.links.code)!;
      await expect(row).toHaveAttribute("href", href);
      if (href.startsWith("http")) {
        await expect(row).toHaveAttribute("target", "_blank");
        await expect(row).toHaveAccessibleName(/opens .+ in a new tab/);
      }
      expect(await row.evaluate((element) => element.scrollWidth <= element.clientWidth + 1), `${entry.slug} fits`).toBe(true);
      const thumb = (await row.locator(".row__thumb").boundingBox())!;
      expect([Math.round(thumb.width), Math.round(thumb.height)]).toEqual([60, 40]);
    }
  });

  test("no text in the section is under 13 px, a back's included, and nothing scrolls sideways", async ({ page }) => {
    await openAll(page);
    const small = await section(page).evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>("*")]
        .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) && !element.closest(".sr-only"))
        .filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible")
        .map((element) => [element.textContent!.trim().slice(0, 30), parseFloat(getComputedStyle(element).fontSize)] as const)
        .filter(([, size]) => size < 13),
    );
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  test("has no axe violations with the pictures as they load and with every back open", async ({ page }) => {
    const axe = () => new AxeBuilder({ page }).include("#things-i-make").analyze();
    expect((await axe()).violations).toEqual([]);
    await openAll(page);
    expect((await axe()).violations).toEqual([]);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text in the section and its backs passes AA, and the deck's words show (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.reload();
      await hydrated(page);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => document.querySelectorAll("#things-i-make [aria-hidden='true']").forEach((element) => element.removeAttribute("aria-hidden")));
      const failing = (readings: Awaited<ReturnType<typeof renderedContrast>>, texts: string) => readings.filter((reading) => texts.includes(reading.text) && (reading.median < reading.needs || reading.worst < reading.needs));
      const front = await section(page).innerText();
      const readings = await renderedContrast(page);
      // Which of the deck's words show at this width and theme: each must be read, and pass.
      for (const words of ["Threshold", thingsPictures.threshold.jar.saved.label, thresholdLinkCopy.district, "threshold-beta.vercel.app/", caseStudyLink("Argus Risk"), argusProvenanceCopy.newEvent, thingsPictures.argus.mark, flowtimeBreakCopy.slider, flowtimeBreakCopy.focus, "Home Secretary", "Everything I’ve built"]) {
        expect(readings.some((reading) => reading.text.includes(words)), words).toBe(true);
      }
      expect(failing(readings, front)).toEqual([]);
      for (const slug of slugs) {
        await handle(page, slug).click();
        const back = plate(page, slug).locator(".under");
        await expect(back.locator(".under__h")).toBeVisible();
        await page.evaluate((id) => document.querySelectorAll(`#${id} .under [aria-hidden='true']`).forEach((element) => element.removeAttribute("aria-hidden")), slug);
        expect(failing(await renderedContrast(page), await back.innerText()), slug).toEqual([]);
        await page.keyboard.press("Escape");
      }
    });
  }
});

test.describe("Things I make without script", () => {
  test("it is complete: the three pictures at their end, the whole link, the answer in the jar, the rows and the archive link", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto("/");
    await expect(section(page).locator("article.plate")).toHaveCount(3);
    await expect(plate(page, "threshold").locator(".link__url")).toHaveText(LINK);
    await expect(keys(page).getByRole("button", { name: thresholdLinkCopy.place })).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => shown(page)).toEqual([project("threshold").screenshot!.alt]);
    await expect(plate(page, "argus-risk").getByRole("listitem")).toHaveCount(argusPositions.length);
    await expect(slider(page)).toHaveValue(String(session));
    await expect(rows(page)).toHaveCount(others.length);
  });
});

test.describe("Things I make with reduced motion", () => {
  test("each picture, object and back shows its end state from the first frame and keeps it", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    for (const slug of slugs) {
      const picture = plate(page, slug).locator(".plate__pic");
      await expectEndState(picture, () => picture.evaluate((element) => [element.getAttribute("data-asm-state"), getComputedStyle(element).opacity]), [null, "1"]);
      await handle(page, slug).click();
      await expect(picture).toHaveAttribute("data-shown", "");
      await expectEndState(picture, () => picture.evaluate((element) => [getComputedStyle(element).getPropertyValue("--rv").trim(), element.hasAttribute("data-open")]), ["1.000", true]);
      await page.keyboard.press("Escape");
    }
    // The link is whole on the answer, the jar full, the session 38 minutes, and the ticks keep their first ages.
    await expectEndState(plate(page, "threshold"), () => plate(page, "threshold").evaluate((element) => element.getAttribute("data-step")), "2");
    // The keys change the jar at once: City empties it, Place fills it, with no fill on the way.
    const steps = keys(page).getByRole("button");
    const fill = plate(page, "threshold").locator(".jar__fill").first();
    await steps.nth(0).click();
    await expect(steps.nth(0)).toHaveAttribute("aria-pressed", "true");
    expect(await fill.evaluate((element) => getComputedStyle(element).opacity)).toBe("0");
    await steps.nth(2).click();
    await expect(steps.nth(2)).toHaveAttribute("aria-pressed", "true");
    expect(await fill.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
    await expectEndState(plate(page, "flowtime"), () => slider(page).inputValue(), String(session));
    const ages = plate(page, "argus-risk").locator(".tag__age");
    await expectEndState(plate(page, "argus-risk"), () => ages.allTextContents(), [ageText(1), ageText(3), argusProvenanceCopy.stale]);
    await page.waitForTimeout(1500);
    await expect(ages).toHaveText([ageText(1), ageText(3), argusProvenanceCopy.stale]);
  });
});

test.describe("Things I make with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("scrolling leads Threshold's link a part at a time and counts Flowtime's minutes up to the session; on screen the ticks age", async ({ page }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    test.slow();
    await page.goto("/");
    await hydrated(page);
    const steps = new Set<string | null>();
    const minutes = new Set<string>();
    // From just before the section comes on screen to Flowtime's foot, a step at a time, reading both after two frames.
    const [start, end] = await section(page).evaluate((element) => {
      const box = element.getBoundingClientRect();
      return [Math.max(0, box.top + window.scrollY - window.innerHeight), box.bottom + window.scrollY];
    });
    for (let top = start; top <= end; top += 40) {
      const [step, value] = await page.evaluate(async (y) => {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return [document.querySelector("#threshold")!.getAttribute("data-step"), document.querySelector<HTMLInputElement>("#flowtime input[type=range]")!.value];
      }, top);
      steps.add(step);
      minutes.add(value!);
    }
    // The link waits for the picture to be whole, then builds as the plate crosses the screen (the prototype's rule):
    // City, then District, then Place.
    expect([...steps].filter((step) => step !== null).sort()).toEqual(["0", "1", "2"]);
    expect(minutes.size).toBeGreaterThan(2);
    await expect(slider(page)).toHaveValue(String(session));
    await plate(page, "argus-risk").locator(".stream").scrollIntoViewIfNeeded();
    await expect(plate(page, "argus-risk").locator(".tag__age").first()).not.toHaveText(ageText(1), { timeout: 4000 });
  });
});

test.describe("Things I make in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("the pictures keep their edge, the jar its drawing, the dial and the rings their parts apart, the pressed key and the slider their colours", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await openAll(page);
    const colours = await expectMarksShow(page, {
      picture: { selector: "#things-i-make .plate__pic", property: "border-top-color" },
      pressed: { selector: '#threshold .key[aria-pressed="true"]', property: "background-color" },
      key: { selector: '#threshold .key[aria-pressed="false"]', property: "border-top-color" },
      jar: { selector: "#threshold .jar__fill", property: "background-color" },
      tag: { selector: "#argus-risk .stream__tags li", property: "outline-color" },
      left: { selector: "#argus-risk .tag__ring .tag__left", property: "stroke" },
      focus: { selector: "#flowtime .dial line.is-f", property: "stroke" },
      rest: { selector: "#flowtime .dial line.is-b", property: "stroke" },
      tests: { selector: "#threshold .ud-thr__tests i", property: "background-color" },
      stories: { selector: "#threshold .ud-thr__stories i", property: "background-color" },
      lived: { selector: "#flowtime .ud-flo__row--flow i:not([class])", property: "background-color" },
      gap: { selector: "#flowtime .ud-flo__ticks i.is-break", property: "background-color" },
    });
    expect(colours.focus[0]).not.toBe(colours.rest[0]);
    expect(colours.lived[0]).not.toBe(colours.gap[0]);
    expect(colours.stories[0]).not.toBe(colours.tests[0]);
    await expect(page.locator(".flow__range")).toHaveCSS("forced-color-adjust", "none");
    await expect(page.locator("#threshold .jar")).toHaveCSS("forced-color-adjust", "none");
  });
});

test.describe("Things I make under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the pictures, the dial and the ticks read the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const at = await section(page).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      page.evaluate(() =>
        [...document.querySelectorAll("#things-i-make :is(.plate__pic, .jar, .dial, .stream__tags li, .link__url)")].map((element) => {
          const rect = element.getBoundingClientRect();
          return [Math.round(rect.width), Math.round(rect.height)];
        }),
      );
    await expectStableUnderResize(page, measure, { at });
  });
});
