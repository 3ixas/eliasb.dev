import { expect, test, type Page } from "@playwright/test";
import { projects } from "../src/content/projects";
import { argusProvenanceCopy } from "../src/content/stretch/argus-provenance";
import { caseStudies } from "../src/content/stretch/case-studies";
import { caseStudyPictures } from "../src/content/stretch/case-study-pictures";
import { breakMinutes, flowtimeBreakCopy } from "../src/content/stretch/flowtime-break";
import { thresholdLinkCopy } from "../src/content/stretch/threshold-link";
import { hydrated } from "./support/plates";

/*
 * What each case study's objects do when a visitor works them (docs/design/DESIGN.md "Long-form pages", "Small finds").
 * What every long-form page owes a visitor, whichever it is, is in long-form.spec.ts. Loaded with reduced motion (the
 * config's default).
 */

const article = (page: Page) => page.locator("main article").first();
const chapter = (page: Page, id: string) => page.locator(`section#${id}`);

test.describe("Threshold's case study", () => {
  const { finds } = caseStudyPictures.threshold;
  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make/threshold");
  });

  test("the jar answers for the home picked", async ({ page }) => {
    const answer = article(page)
      .getByText(/still needed upfront/)
      .first();
    const [before, larger] = [await answer.innerText(), article(page).getByRole("radio", { name: "3-bed" })];
    await hydrated(larger);
    await larger.focus();
    await page.keyboard.press("Space");
    await expect(answer).not.toHaveText(before);
  });

  test("a larger home raises both totals, and each stays its own", async ({ page }) => {
    const total = async (name: RegExp) => Number(((await chapter(page, "decisions").getByRole("img", { name }).getAttribute("aria-label")) ?? "").match(/£([\d,]+):/)![1].replace(",", ""));
    const both = async () => [await total(/^Total upfront/), await total(/^Total monthly/)];
    const three = chapter(page, "decisions").getByRole("button", { name: "3-bed" });
    await hydrated(three);
    const [upfront, monthly] = await both();
    await three.click();
    await expect(three).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await both())[0]).toBeGreaterThan(upfront);
    expect((await both())[1]).toBeGreaterThan(monthly);
  });

  test("pay and savings give each of the three answers, and each is said", async ({ page }) => {
    const pay = chapter(page, "decisions").getByRole("slider", { name: "Monthly take-home pay" });
    const savings = chapter(page, "decisions").getByRole("slider", { name: "Current savings" });
    const said = chapter(page, "decisions")
      .getByRole("listitem")
      .filter({ has: page.getByRole("slider", { name: "Monthly take-home pay" }) })
      .getByRole("status");
    await hydrated(pay);
    const answers = new Set<string>();
    for (const [control, key] of [
      [savings, "End"],
      [savings, "Home"],
      [pay, "Home"],
    ] as const) {
      const before = await said.innerText();
      await control.press(key);
      await expect(said).not.toHaveText(before);
      await expect(said).not.toHaveText("");
      answers.add(await said.innerText());
    }
    expect(answers.size).toBe(3);
  });

  test("each choice rewrites the link", async ({ page }) => {
    const link = page.locator("#threshold-link");
    const city = link.getByRole("combobox", { name: thresholdLinkCopy.city });
    await hydrated(city);
    await city.selectOption("zurich");
    await expect(link.locator(".tlink__address")).toContainText("/zurich?district=");
    await expect(link.locator(".tlink__cells i[data-on]")).toHaveCount(1);
    await link.getByRole("combobox", { name: thresholdLinkCopy.place }).selectOption("studio");
    await expect(link.locator(".tlink__address")).toContainText("&type=studio");
    await expect(link.getByRole("link", { name: new RegExp(`^${thresholdLinkCopy.open.replace(" ↗", "")}`) })).toHaveAttribute("href", /\/zurich\?district=.*&type=studio$/);
  });

  test("the nineteen Wohnviertel open from the words", async ({ page }) => {
    const areas = chapter(page, "whats-next").getByRole("button", { name: finds.wohnviertel });
    await hydrated(areas);
    await areas.press("Enter");
    await expect(areas).toHaveAttribute("aria-pressed", "true");
    await expect(areas.locator(".sf__wv i:visible")).toHaveCount(19);
  });
});

test.describe("Argus Risk's case study", () => {
  const { finds } = caseStudyPictures["argus-risk"];
  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make/argus-risk");
  });

  test("New event brings the oldest tag a new price and says so, on the opening and beside its decision", async ({ page }) => {
    for (const fresh of await article(page).getByRole("button", { name: argusProvenanceCopy.newEvent }).all()) {
      await hydrated(fresh);
      await fresh.click();
      await expect(
        article(page)
          .getByRole("status")
          .filter({ hasText: /^TTE\.PA/ }),
      ).not.toHaveCount(0);
      await expect(fresh.locator("xpath=ancestor::*[contains(., 'TTE.PA')][1]")).toContainText(/Age\s*0\s*s/);
    }
  });

  test("the tape replays its events one at a time, and the values follow", async ({ page }) => {
    const tape = chapter(page, "decisions").getByRole("slider");
    await hydrated(tape);
    const values = chapter(page, "decisions").locator(".atp__read");
    const opening = await values.innerText();
    await tape.press("End");
    await expect(tape).toHaveAttribute("aria-valuetext", /^12: /);
    await expect.poll(() => values.innerText()).not.toBe(opening);
    await tape.press("Home");
    await expect.poll(() => values.innerText()).toBe(opening);
  });

  test("its finds in the words play a minute of history, and run a price change through", async ({ page }) => {
    const speed = chapter(page, "how-its-built").getByRole("button", { name: finds.speed });
    await hydrated(speed);
    await speed.press("Enter");
    await expect(speed).toHaveAttribute("aria-pressed", "true");
    const latency = chapter(page, "where-it-stands").getByRole("button", { name: finds.latency });
    await latency.press("Enter");
    await expect(latency).toHaveAttribute("data-run", "");
  });
});

test.describe("Flowtime's case study", () => {
  const { finds } = caseStudyPictures.flowtime;
  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make/flowtime");
  });

  test("the break follows the focus on the opening, from the slider and from the dial", async ({ page }) => {
    const slider = article(page).getByRole("slider", { name: flowtimeBreakCopy.slider }).first();
    const dial = article(page).getByRole("slider", { name: "Focus", exact: true });
    await hydrated(dial);
    for (const key of ["Home", "End"]) {
      await slider.press(key);
      const focus = Number(await slider.inputValue());
      await expect(slider).toHaveAttribute("aria-valuetext", flowtimeBreakCopy.valueText(focus, breakMinutes(focus)));
    }
    const most = await slider.inputValue();
    await dial.press("ArrowLeft");
    await expect(slider).not.toHaveValue(most);
  });

  test("the share picked sets the break beside its decision", async ({ page }) => {
    const third = chapter(page, "decisions").getByRole("button", { name: "⅓" });
    await hydrated(third);
    const said = chapter(page, "decisions")
      .getByRole("listitem")
      .filter({ has: page.getByRole("button", { name: "⅓" }) })
      .getByRole("status");
    await third.click();
    await expect(third).toHaveAttribute("aria-pressed", "true");
    await expect(said).toContainText(/\b15\b/);
  });

  test("its cards come forward one at a time", async ({ page }) => {
    const tags = article(page).getByRole("button", { name: "Tags", exact: true });
    await hydrated(tags);
    const place = () => tags.evaluate((element) => getComputedStyle(element.closest("li, figure > * > *") ?? element).zIndex + element.outerHTML);
    const before = await place();
    await tags.press("Enter");
    await expect.poll(place).not.toBe(before);
  });

  test("its finds in the words stay pressed", async ({ page }) => {
    for (const [id, name] of [
      ["where-it-started", finds.cut],
      ["decisions", finds.sleep],
    ] as const) {
      const find = chapter(page, id).getByRole("button", { name });
      await hydrated(find);
      await find.press("Enter");
      await expect(find).toHaveAttribute("aria-pressed", "true");
    }
  });
});

test("a slug with no case study is a 404", async ({ page }) => {
  expect(caseStudies).not.toHaveProperty("ask-professor-past");
  expect(projects.find((project) => project.slug === "ask-professor-past")?.links.caseStudy).toBeUndefined();
  expect((await page.goto("/things-i-make/ask-professor-past"))?.status()).toBe(404);
  expect((await page.goto("/things-i-make/constructor"))?.status()).toBe(404);
});
