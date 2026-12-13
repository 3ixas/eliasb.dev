import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pageTitle } from "../src/content/site";
import { projects, type CaseStudySlug } from "../src/content/projects";
import { argusPositions, argusProvenanceCopy, priceText } from "../src/content/stretch/argus-provenance";
import { caseStudies } from "../src/content/stretch/case-studies";
import { caseStudyCopy, caseStudySectionKeys, caseStudySectionLabels } from "../src/content/stretch/case-study";
import { answerWords, caseStudyPictures, caseStudyStory } from "../src/content/stretch/case-study-pictures";
import { breakMinutes, flowtimeBreakCopy } from "../src/content/stretch/flowtime-break";
import { workArchive } from "../src/content/stretch/site-copy";
import { calculateAffordability, calculateMonthly, calculateUpfront, thresholdScenario } from "../src/content/stretch/threshold-calculator";
import { thresholdLinkCopy } from "../src/content/stretch/threshold-link";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Case studies (docs/design/DESIGN.md "Long-form pages"; Take D 8), from the prototypes (stories/final/threshold.html,
 * argus-risk.html and flowtime.html): "← Things I make", the project's name, its type and year, its lede, stack and
 * links, above its homepage picture grown and working, with an object of its own (a moving box, a price tag, a cup)
 * that turns it over. Then the essay: the chapters' prose set off-centre between drawn scenes, with sentences that set
 * the picture at the top and small finds in the words. Then the next project, or All projects on the last.
 */

const schemes = ["light", "dark"] as const;
const slugs = Object.keys(caseStudies) as CaseStudySlug[];
const objects = {
  threshold: caseStudyPictures.threshold.box,
  "argus-risk": caseStudyPictures["argus-risk"].object,
  flowtime: caseStudyPictures.flowtime.object,
} as const;
const opening = (page: Page) => page.locator(".case-open");
const picture = (page: Page) => page.locator(".case-pic .case-field");
const essay = (page: Page) => page.locator(".essay");
const objectOf = (page: Page, slug: CaseStudySlug, open = false) => picture(page).getByRole("button", { name: open ? objects[slug].back : objects[slug].look, exact: true });
const hydrated = async (page: Page, slug: CaseStudySlug) =>
  expect.poll(() => objectOf(page, slug).evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
/** A sentence in a chapter that sets the picture, once the page is up. */
const refer = (page: Page, chapter: string, phrase: string) => page.locator(`section#${chapter} .refer`, { hasText: phrase });
const pill = (page: Page) => page.locator(".case-return");
/** Each mark's transition is over at once. */
const still = async (marks: Locator) => {
  for (const mark of await marks.all()) await expect(mark).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
};

for (const slug of slugs) {
  const study = caseStudies[slug];
  const project = projects.find((entry) => entry.slug === slug)!;
  const next = study.next ? projects.find((entry) => entry.slug === study.next)! : null;

  test.describe(`Case study: ${project.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/things-i-make/${slug}`);
    });

    test("the opening is the back link, the name, its meta line, its lede, its stack and its links, with no evidence strip or chapter rail", async ({ page }) => {
      const back = opening(page).getByRole("link", { name: caseStudyCopy.back.replace("← ", "") });
      await expect(back).toHaveAttribute("href", "/things-i-make");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.name);
      await expect(opening(page).locator(".case-open__meta .story-open__part")).toHaveText([...project.type.split(" · "), String(project.year)]);
      await expect(opening(page).locator(".case-open__lede")).toHaveText(study.description);
      await expect(opening(page).locator(".case-open__stack li")).toHaveText([...study.stack]);
      for (const [key, label] of [["live", caseStudyCopy.live], ["code", caseStudyCopy.code]] as const) {
        const href = project.links[key];
        const link = opening(page).locator(".case-open__act", { hasText: label.replace(" ↗", "") });
        if (!href) {
          await expect(link).toHaveCount(0);
          continue;
        }
        await expect(link).toHaveAttribute("href", href);
        await expect(link).toHaveAttribute("target", "_blank");
      }
      if (study.note) await expect(opening(page).locator(".case-open__note")).toHaveText(study.note);
      await expect(page.locator("nav.chapter-rail, .story-figures, .case-header, .case-stage")).toHaveCount(0);
    });

    test("its picture sits under the words in the first fold, and its own object turns it over by pointer and keyboard", async ({ page }) => {
      await expect(picture(page)).toBeInViewport({ ratio: 0.3 });
      expect((await picture(page).boundingBox())!.y).toBeGreaterThan((await page.getByRole("heading", { level: 1 }).boundingBox())!.y);
      await hydrated(page, slug);
      const object = objectOf(page, slug);
      await expect(object).toHaveAttribute("aria-expanded", "false");
      await object.click();
      const turned = objectOf(page, slug, true);
      await expect(turned).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator(`#${await turned.getAttribute("aria-controls")}`)).toBeVisible();
      await turned.focus();
      await page.keyboard.press("Enter");
      await expect(objectOf(page, slug)).toHaveAttribute("aria-expanded", "false");
      // The page's object is not one of the homepage's seven: turning it counts nothing on the visit.
      expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("eb-visit") ?? "{}").found ?? [])).toEqual([]);
    });

    test("the chapters are in order with their headings, set off-centre, with every word of the approved copy", async ({ page }) => {
      const sections = essay(page).locator(":scope > section.essay__prose");
      await expect(sections).toHaveCount(caseStudySectionKeys.length);
      await expect(sections.locator("h2")).toHaveText(caseStudySectionKeys.map((key) => caseStudySectionLabels[key]));
      await expect(essay(page).locator(".essay__prose p").first()).toHaveCSS("font-family", /Newsreader/);
      for (const key of caseStudySectionKeys) {
        const { heading, paragraphs, points } = study.sections[key];
        const section = page.locator(`section#${key}`);
        await expect(section).toHaveClass(/essay__prose--[lr]/);
        if (heading) await expect(section.locator(".essay__lead")).toHaveText(heading);
        for (const paragraph of paragraphs ?? []) await expect(section).toContainText(paragraph);
        for (const { lead, text } of points ?? []) await expect(section).toContainText(`${lead} ${text}`);
      }
      const sheet = page.locator("section#written-down-first .prd-sheet");
      await expect(sheet.locator(".prd-sheet__quote")).toContainText(study.prd.quote);
      await expect(sheet.locator("figcaption")).toHaveText(study.prd.date ? `${caseStudyCopy.fromPrd} · ${study.prd.date}` : caseStudyCopy.fromPrd);
    });

    test("a sentence that sets the picture brings it into view with a pill back to its chapter, which returns there", async ({ page }) => {
      await hydrated(page, slug);
      const [chapter, phrase] = (
        {
          threshold: ["decisions", caseStudyPictures.threshold.sets.apart],
          "argus-risk": ["decisions", caseStudyPictures["argus-risk"].sets.fresh],
          flowtime: ["decisions", caseStudyPictures.flowtime.sets.follows],
        } as const
      )[slug];
      const sentence = refer(page, chapter, phrase);
      await expect(sentence).toHaveAccessibleDescription(caseStudyStory.setsPicture);
      await sentence.scrollIntoViewIfNeeded();
      await sentence.click();
      await expect(pill(page)).toBeVisible();
      await expect(pill(page)).toHaveText(caseStudyStory.backTo(caseStudySectionLabels[chapter]));
      await expect(pill(page)).toBeFocused();
      await expect(picture(page)).toBeInViewport({ ratio: 0.5 });
      if (slug === "threshold") await expect(picture(page).locator(".thr-calc select").first()).toHaveValue("city-of-london");
      if (slug === "argus-risk") await expect(picture(page).locator(".arg-from")).toBeVisible();
      if (slug === "flowtime") await expect(picture(page).getByRole("slider", { name: flowtimeBreakCopy.slider })).toHaveValue(String(caseStudyPictures.flowtime.sets.session));
      await page.keyboard.press("Enter");
      await expect(pill(page)).toBeHidden();
      await expect(sentence).toBeFocused();
      await expect(sentence).toBeInViewport();
    });

    if (slug === "threshold") {
      const { calculator, sets, finds, totals } = caseStudyPictures.threshold;

      test("the calculator is the product's: its answer follows the pay typed, and is said once it settles", async ({ page }) => {
        await hydrated(page, slug);
        const form = picture(page).getByRole("form", { name: calculator.name });
        const scenario = thresholdScenario;
        const answer = calculateAffordability(scenario.pay, scenario.savings, calculateMonthly(scenario.district, scenario.type, scenario.occupants).total, calculateUpfront(scenario.district, scenario.type).total);
        await expect(picture(page).locator(".thr-answer__big b")).toHaveText(answerWords(answer).big);
        const pay = form.getByRole("textbox", { name: calculator.pay });
        await pay.fill("700");
        await expect(picture(page).locator(".thr-answer__big b")).toHaveText(calculator.short);
        await expect(picture(page).getByRole("status").filter({ hasText: calculator.short })).toHaveCount(1);
        for (const name of [calculator.district, calculator.type, calculator.arrangement]) await expect(form.getByRole("combobox", { name })).toBeVisible();
      });

      test("pence typed after a point are left off the pounds, never joined on to them", async ({ page }) => {
        await hydrated(page, slug);
        const pay = picture(page).getByRole("form", { name: calculator.name }).getByRole("textbox", { name: calculator.pay });
        await pay.fill("700.00");
        await expect(picture(page).locator(".thr-answer__big b")).toHaveText(calculator.short);
        await pay.blur();
        await expect(pay).toHaveValue("700");
      });

      test("the answer's three kinds in Decisions each set the calculator to that answer, pressed", async ({ page }) => {
        await hydrated(page, slug);
        const kinds = [calculator.now, null, calculator.short];
        for (const [index, { phrase }] of sets.answers.entries()) {
          const sentence = refer(page, "decisions", phrase);
          await sentence.scrollIntoViewIfNeeded();
          await sentence.click();
          await expect(sentence).toHaveAttribute("aria-pressed", "true");
          const big = picture(page).locator(".thr-answer__big b");
          if (kinds[index]) await expect(big).toHaveText(kinds[index]!);
          else await expect(picture(page).locator(".thr-answer__big span")).toHaveText(` ${calculator.until}`);
        }
      });

      test("the moving box opens on what this move needs before the keys, the deposit as its five weeks", async ({ page }) => {
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        const under = picture(page).locator(".under");
        await expect(under.locator(".under__h")).toHaveText(caseStudyPictures.threshold.box.heading);
        await expect(under.getByRole("img")).toHaveAccessibleName(/^Before you get the keys, for a room in Hackney: security deposit £[\d,]+, five weeks’ deposit;/);
        await expect(under.locator(".thr-keys__weeks i")).toHaveCount(5);
      });

      test("the totals scene keeps the two piles apart, each label beside its own share and none on another", async ({ page }) => {
        const scene = essay(page).locator(".scene--totals");
        await expect(scene.getByRole("img", { name: totals.description })).toBeVisible();
        await expect(scene.locator("figcaption")).toHaveText(totals.caption);
        await scene.scrollIntoViewIfNeeded();
        for (const pile of await scene.locator(".pile").all()) {
          const boxes = await pile.locator(".pile__keys li").evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ top, bottom }) => ({ top, bottom })));
          for (let at = 1; at < boxes.length; at++) expect(boxes[at].bottom, "a label sits clear of the one under it").toBeLessThanOrEqual(boxes[at - 1].top + 1);
        }
      });

      test("the working link: a city find sets its city, and each choice rewrites the link", async ({ page }) => {
        await hydrated(page, slug);
        const link = essay(page).locator("#threshold-link");
        const address = link.locator(".tlink__address");
        const zurich = page.locator("section#how-its-built").getByRole("button", { name: finds.cities.zurich });
        await zurich.scrollIntoViewIfNeeded();
        await zurich.click();
        await expect(zurich).toHaveAttribute("aria-pressed", "true");
        await expect(link.getByRole("combobox", { name: thresholdLinkCopy.city })).toHaveValue("zurich");
        await expect(address).toContainText("/zurich?district=");
        await expect(link.locator(".tlink__count")).toHaveText(finds.cities.zurich);
        await expect(link.locator(".tlink__cells i[data-on]")).toHaveCount(1);
        await link.getByRole("combobox", { name: thresholdLinkCopy.place }).selectOption("studio");
        await expect(address).toContainText("&type=studio");
        await expect(link.getByRole("link", { name: new RegExp(`^${thresholdLinkCopy.open.replace(" ↗", "")}`) })).toHaveAttribute("href", /\/zurich\?district=.*&type=studio$/);
      });

      test("its finds: the deposit becomes thirteen weeks and is said, and the Wohnviertel hold", async ({ page }) => {
        await hydrated(page, slug);
        const deposit = page.locator("section#where-it-started").getByRole("button", { name: finds.deposit.phrase });
        await deposit.click();
        await expect(deposit).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("section#where-it-started").getByRole("status")).toHaveText(finds.deposit.said);
        const wv = page.locator("section#whats-next").getByRole("button", { name: finds.wohnviertel });
        await wv.focus();
        await page.keyboard.press("Enter");
        await expect(wv).toHaveAttribute("aria-pressed", "true");
        await expect(wv.locator(".sf__wv i:visible")).toHaveCount(19);
      });
    }

    if (slug === "argus-risk") {
      const { sets, finds, back } = caseStudyPictures["argus-risk"];

      test("each number opens on its price and its age; Converted at shows for GBP and EUR only", async ({ page }) => {
        await hydrated(page, slug);
        for (const position of argusPositions) {
          const number = picture(page).locator(".arg-tags li", { hasText: position.symbol }).locator(".arg-tag__v");
          await number.click();
          await expect(number).toHaveAttribute("aria-expanded", "true");
          const from = picture(page).locator(".arg-from");
          await expect(from).toContainText(argusProvenanceCopy.topic);
          await expect(from).toContainText(`${position.symbol} at ${priceText(position)}`);
          if (position.currency === "USD") await expect(from).not.toContainText("Converted at");
          else await expect(from).toContainText(`Converted at ${position.currency}/USD`);
        }
      });

      test("New event brings a new price for the oldest, says it with its currency, and the sentence does too", async ({ page }) => {
        await hydrated(page, slug);
        const status = picture(page).locator(".arg-stream").getByRole("status");
        await picture(page).getByRole("button", { name: argusProvenanceCopy.newEvent }).click();
        await expect(status).toHaveText(/^[A-Z.]+: a new price of [\d.]+ (USD|GBP|EUR), unrealised P&L [−+]\$[\d,]+$/);
        const sentence = refer(page, "decisions", sets.event);
        await sentence.scrollIntoViewIfNeeded();
        await sentence.click();
        await expect(pill(page)).toBeFocused();
        await expect(picture(page).locator(".arg-tags li[data-lit]")).toHaveCount(1);
      });

      test("the price tag turns the picture to the sum behind the open number, marked Illustrative", async ({ page }) => {
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        const under = picture(page).locator(".under");
        await expect(under.locator(".under__h")).toHaveText(back.heading);
        await expect(under.getByRole("img", { name: back.description(argusPositions[0]) })).toBeVisible();
        await expect(under.locator(".arg-sum__mark")).toHaveText(caseStudyStory.illustrative);
      });

      test("its finds: a minute of history holds, and a price change runs inside 500 ms", async ({ page }) => {
        await hydrated(page, slug);
        const speed = page.locator("section#how-its-built").getByRole("button", { name: finds.speed });
        await speed.focus();
        await page.keyboard.press("Enter");
        await expect(speed).toHaveAttribute("aria-pressed", "true");
        const latency = page.locator("section#where-it-stands").getByRole("button", { name: finds.latency });
        await latency.click();
        await expect(page.locator("section#where-it-stands .sf--latency[data-run]")).toHaveCount(1);
      });
    }

    if (slug === "flowtime") {
      const { finds, back } = caseStudyPictures.flowtime;

      test("the slider sets the focus, the break follows Flowtime's rule, and a Pomodoro stays 25 and 5", async ({ page }) => {
        await hydrated(page, slug);
        const slider = picture(page).getByRole("slider", { name: flowtimeBreakCopy.slider });
        // Held still until the page can work it.
        await expect(slider).toBeEnabled();
        await slider.focus();
        for (const [key, focus] of [["Home", 5], ["End", 90]] as const) {
          await page.keyboard.press(key);
          await expect(slider).toHaveAttribute("aria-valuetext", flowtimeBreakCopy.valueText(focus, breakMinutes(focus)));
        }
        await expect(picture(page).locator(".flo-flow__set").last()).toContainText(flowtimeBreakCopy.minutes(25));
      });

      test("the cup turns the picture to the break at every setting, a fifth the default", async ({ page }) => {
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        const under = picture(page).locator(".under");
        await expect(under.locator(".under__h")).toHaveText(back.heading);
        await expect(under.getByRole("img")).toHaveAccessibleName(/minutes of focus\. The break at each setting/);
        await expect(under.locator(".flo-ratio")).toHaveCount(back.ratios.length);
        await expect(under.locator(".flo-ratio[data-default]")).toContainText("a fifth");
      });

      test("its finds: the Pomodoro cuts off at twenty-five, and a sleeping tab holds", async ({ page }) => {
        await hydrated(page, slug);
        const cut = page.locator("section#where-it-started").getByRole("button", { name: finds.cut });
        await cut.click();
        await expect(cut).toHaveAttribute("aria-pressed", "true");
        const sleep = page.locator("section#decisions").getByRole("button", { name: finds.sleep });
        await sleep.focus();
        await page.keyboard.press("Enter");
        await expect(sleep).toHaveAttribute("aria-pressed", "true");
      });
    }

    test("with reduced motion every scene and the picture are whole from the first frame, the object turns at once, a sentence sets the picture at once and the finds show their end", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
      await hydrated(page, slug);
      await expect
        .poll(() => page.locator("[data-asm]").evaluateAll((all) => all.filter((element) => (element as HTMLElement).style.getPropertyValue("--a")).length))
        .toBe(0);
      for (const field of await page.locator(".case-field, .essay .field").all()) {
        await expect(field).toHaveCSS("opacity", "1");
        await expect(field).toHaveCSS("clip-path", "none");
      }
      await expect(page.locator(".flo-sweep")).toHaveCount(slug === "flowtime" ? 1 : 0);
      if (slug === "flowtime") await expect(page.locator(".flo-sweep")).toBeHidden();
      await objectOf(page, slug).click();
      await expect(picture(page)).toHaveAttribute("data-shown", "");
      await expect.poll(() => picture(page).evaluate((element) => Number(getComputedStyle(element).getPropertyValue("--rv")))).toBe(1);
      await objectOf(page, slug, true).click();

      if (slug === "threshold") {
        const sentence = refer(page, "decisions", caseStudyPictures.threshold.sets.answers[2].phrase);
        await sentence.click();
        await expect(picture(page).locator(".thr-answer__big b")).toHaveText(caseStudyPictures.threshold.calculator.short);
        await still(picture(page).locator(".thr-jar__fill i, .thr-jar__line"));
        const deposit = page.locator("section#where-it-started").getByRole("button", { name: caseStudyPictures.threshold.finds.deposit.phrase });
        await deposit.click();
        await expect(deposit).toHaveAttribute("aria-pressed", "true");
        await still(deposit.locator(".sf__weeks i"));
        const wv = page.locator("section#whats-next").getByRole("button", { name: caseStudyPictures.threshold.finds.wohnviertel });
        await wv.focus();
        await page.keyboard.press("Enter");
        await expect(wv).toHaveAttribute("aria-pressed", "true");
        await expect(wv.locator(".sf__wv i:visible")).toHaveCount(19);
        await still(wv.locator(".sf__wv i"));
        const zurich = page.locator("section#how-its-built").getByRole("button", { name: caseStudyPictures.threshold.finds.cities.zurich });
        await zurich.click();
        await expect(zurich).toHaveAttribute("aria-pressed", "true");
        await expect(essay(page).locator("#threshold-link .tlink__cells i[data-on]")).toHaveCount(1);
        await still(essay(page).locator("#threshold-link .tlink__cells i"));
      }
      if (slug === "argus-risk") {
        await refer(page, "decisions", caseStudyPictures["argus-risk"].sets.fresh).click();
        await expect(picture(page).locator(".arg-from")).toBeVisible();
        await still(picture(page).locator(".arg-tags li"));
        // Nothing ages on its own: the ages are where the page drew them.
        await expect(picture(page).locator(".arg-tag__age").first()).toHaveText(`${argusPositions[0].age} s`);
        const speed = page.locator("section#how-its-built").getByRole("button", { name: caseStudyPictures["argus-risk"].finds.speed });
        const tick = speed.locator(".sf__min i").first();
        const idle = await tick.evaluate((element) => getComputedStyle(element).backgroundColor);
        await speed.focus();
        await page.keyboard.press("Enter");
        await expect(speed).toHaveAttribute("aria-pressed", "true");
        await expect(tick).not.toHaveCSS("background-color", idle);
        const latency = page.locator("section#where-it-stands").getByRole("button", { name: caseStudyPictures["argus-risk"].finds.latency });
        await latency.click();
        await expect(latency).toHaveAttribute("data-run", "");
        // The change lands at once: no run, the dot's centre already on the line near its end.
        const dot = latency.locator(".sf__lat i");
        await expect(dot).toHaveCSS("animation-name", "none");
        await expect
          .poll(() =>
            dot.evaluate((element) => {
              const own = element.getBoundingClientRect();
              const track = element.parentElement!.getBoundingClientRect();
              return (own.left + own.width / 2 - track.left) / track.width;
            }),
          )
          .toBeGreaterThan(0.85);
      }
      if (slug === "flowtime") {
        await refer(page, "decisions", caseStudyPictures.flowtime.sets.follows).click();
        await expect(picture(page).getByRole("slider", { name: flowtimeBreakCopy.slider })).toHaveValue(String(caseStudyPictures.flowtime.sets.session));
        const sleep = page.locator("section#decisions").getByRole("button", { name: caseStudyPictures.flowtime.finds.sleep });
        await sleep.focus();
        await page.keyboard.press("Enter");
        await expect(sleep).toHaveAttribute("aria-pressed", "true");
        await still(sleep.locator(".sf__tab i, .sf__tab b"));
        const cut = page.locator("section#where-it-started").getByRole("button", { name: caseStudyPictures.flowtime.finds.cut });
        await cut.click();
        await expect(cut).toHaveAttribute("aria-pressed", "true");
        await expect(cut.locator(".sf__cut b")).toHaveCSS("opacity", "1");
        for (const tick of await cut.locator(".sf__cut i").all()) await expect(tick).toHaveCSS("opacity", "1");
      }
    });

    test("a chapter's address opens on that chapter and focuses it", async ({ page }) => {
      await page.goto("about:blank");
      await page.goto(`/things-i-make/${slug}#decisions`);
      await expect(page.locator("section#decisions")).toBeInViewport();
      await expect(page.locator("section#decisions")).toBeFocused();
    });

    test("it is titled and described for search and sharing", async ({ page }) => {
      await expect(page).toHaveTitle(pageTitle(project.name));
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", study.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.eliasb.dev/things-i-make/${slug}`);
    });

    test("the title breaks only between words, and the opening and its picture fit, from 320 to 1440 px", async ({ page }, testInfo) => {
      test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
      for (const at of [320, 390, 820, 1000, 1440]) {
        await page.setViewportSize({ width: at, height: 900 });
        await page.evaluate(() => document.fonts.ready);
        const widestWordFits = (element: Element) => {
          const widest = Math.max(
            ...element.textContent!.trim().split(/\s+/).map((word) => {
              const probe = document.createElement("span");
              probe.textContent = word;
              probe.style.cssText = "position:absolute;white-space:nowrap;visibility:hidden";
              element.appendChild(probe);
              const wide = probe.getBoundingClientRect().width;
              probe.remove();
              return wide;
            }),
          );
          return widest <= element.clientWidth + 0.5;
        };
        await expect.poll(() => page.getByRole("heading", { level: 1 }).evaluate(widestWordFits), { message: `at ${at} px` }).toBe(true);
        await expect
          .poll(async () => {
            const box = (await picture(page).boundingBox())!;
            return box.x >= 0 && box.x + box.width <= at;
          }, { message: `the picture at ${at} px` })
          .toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no sideways scroll at ${at} px`).toBe(true);
      }
    });

    test(next ? "it ends on the next project as a panel in its colour, then Say hello" : "it ends on All projects, then Say hello", async ({ page }) => {
      const sayHello = page.locator("#say-hello");
      const panel = page.getByRole("navigation", { name: next ? caseStudyCopy.nextProject : caseStudyCopy.allProjects }).getByRole("link");
      await expect(panel).toHaveAttribute("href", next ? `/things-i-make/${next.slug}` : "/things-i-make");
      await expect(panel).toContainText(next ? next.name : workArchive.heading);
      expect((await panel.boundingBox())!.y).toBeLessThan((await sayHello.boundingBox())!.y);
    });

    test("it is in the server-rendered page: without script the chapters, the scenes and the picture with its object are there, drawn whole", async ({ page }) => {
      await page.route("**/*.js", (route) => route.abort());
      await page.reload();
      await expect(essay(page).locator(":scope > section.essay__prose")).toHaveCount(caseStudySectionKeys.length);
      await expect(picture(page)).toHaveCSS("opacity", "1");
      await expect(picture(page).locator(".handle")).toHaveCount(1);
      // A sentence that sets the picture is plain words until script runs.
      await expect(essay(page).locator(".refer")).toHaveCount(0);
      if (slug === "flowtime") await expect(page.locator(".flo-sweep")).toBeHidden();
      if (slug === "threshold") await expect(essay(page).locator(".tlink__address")).toContainText("/london?district=");
      // A control that needs script is held still, on the example the server drew.
      const controls = { threshold: ".thr-calc :is(input, select), .tlink select", "argus-risk": null, flowtime: "#flo-focus" }[slug];
      if (controls) for (const control of await page.locator(controls).all()) await expect(control).toBeDisabled();
    });

    test("what script measured reads the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
      test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
      if (browserName === "webkit") test.slow();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const at = await essay(page).locator(".essay__scene").first().evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY - 100));
      const measure = () =>
        page.evaluate(() =>
          [...document.querySelectorAll(".case-pic, .essay :is(.essay__scene .field, .essay__prose, .pile__keys li)")].map((element) => {
            const rect = element.getBoundingClientRect();
            return [Math.round(rect.width), Math.round(rect.height)];
          }),
        );
      // The drift moves the field it is measured from, so on the page that went through the changes a field on screen is
      // rewritten when the height changes again, to what its box gives at the new height (within the drift's own 36 px).
      const drift = async () => {
        const fields = page.locator(".essay [data-drift]");
        const read = (height: number) =>
          fields.evaluateAll(
            (elements, old) =>
              elements.map((element) => {
                const box = element.getBoundingClientRect();
                const at = (tall: number) => Math.min(1, Math.max(0, (tall - box.top) / (box.height + tall)));
                return { p: Number((element as HTMLElement).style.getPropertyValue("--p")), now: at(innerHeight), then: at(old), slack: 36 / (box.height + innerHeight) + 0.002 };
              }),
            height,
          );
        const viewport = page.viewportSize()!;
        const before = await read(viewport.height);
        await page.setViewportSize({ width: viewport.width, height: viewport.height - 300 });
        const index = (await read(viewport.height)).findIndex((field) => field.now > 0.05 && field.now < 0.95 && Math.abs(field.now - field.then) > 2 * field.slack);
        expect(index, "a field on screen that the height change moves").toBeGreaterThan(-1);
        await expect.poll(async () => (await read(viewport.height))[index].p).not.toBe(before[index].p);
        const after = (await read(viewport.height))[index];
        expect(Math.abs(after.p - after.now)).toBeLessThanOrEqual(after.slack);
      };
      await expectStableUnderResize(page, measure, { at, afterChanges: drift });
    });

    for (const scheme of schemes) {
      test(`every text pair passes AA on the rendered page, and nothing is under 13 px (${scheme})`, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "Measured in Chromium");
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.reload();
        await hydrated(page, slug);
        await page.evaluate(() => document.fonts.ready);
        const texts = await page.evaluate(() => [...document.querySelectorAll("[data-case-study] article, nav.story-next")].map((part) => (part as HTMLElement).innerText).join("\n"));
        // The picture's words are on show though some are hidden from assistive technology (a number's price and age),
        // so they are measured too; then the object turns and its back is measured.
        const readings = (await renderedContrast(page, { seen: true })).filter((reading) => texts.includes(reading.text));
        for (const expected of [project.name, caseStudySectionLabels.decisions]) {
          expect(readings.some((reading) => reading.text.includes(expected)), expected).toBe(true);
        }
        expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
        await objectOf(page, slug).click();
        await expect(picture(page)).toHaveAttribute("data-shown", "");
        const turned = await renderedContrast(page, { seen: true, within: ".case-pic .under" });
        const heading = await picture(page).locator(".under .under__h").innerText();
        expect(turned.some((reading) => reading.text === heading), "the back's heading").toBe(true);
        expect(turned.length, "the back's words beside its heading").toBeGreaterThan(1);
        expect(turned.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll("[data-case-study] article *, nav.story-next *")]
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
            .filter((element) => !element.closest("[aria-hidden='true'], .sr-only, [inert], [hidden]") && parseFloat(getComputedStyle(element).fontSize) < 13)
            .map((element) => element.textContent),
        );
        expect(small).toEqual([]);
      });

      test(`has no axe violations (${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.reload();
        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        expect(results.violations).toEqual([]);
      });
    }

    test("renders without sideways scroll, and every link, button and control in the page is at least 44 px tall", async ({ page }) => {
      await hydrated(page, slug);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const target of await page.locator("[data-case-study] main :is(a, button, select, input):visible").all()) {
        expect((await target.boundingBox())!.height, (await target.textContent()) || ((await target.getAttribute("aria-label")) ?? "")).toBeGreaterThanOrEqual(44);
      }
    });

    test("the keyboard reaches everything on the study in order, each with a visible ring", async ({ page }, testInfo) => {
      // Safari Tabs to links only with Option held, as a visitor with its default settings does.
      const tab = testInfo.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab";
      const scope = "[data-case-study] article, [data-case-study] nav.story-next";
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
      await hydrated(page, slug);
      const order = await page
        .locator(`:is(${scope}) :is(a, button, select, input, [tabindex="0"]):not([hidden]):not(dialog *):not([inert] *)`)
        .evaluateAll((elements) => elements.map((element) => element.textContent?.trim() || element.getAttribute("aria-label") || element.id));
      expect(order.length).toBeGreaterThan(1);
      const reached: string[] = [];
      await page.locator("body").focus();
      for (let step = 0; step < 120 && reached.length < order.length; step++) {
        await page.keyboard.press(tab);
        const focused = await page.evaluate((within) => {
          const element = document.activeElement as HTMLElement | null;
          if (!element?.closest(within)) return null;
          // The ring is the element's, or the box it draws it on: the calculator's amount rings its whole box.
          const ringed = (part: Element) => {
            const style = getComputedStyle(part);
            return style.visibility !== "hidden" && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
          };
          const parts = [element, element.closest(".thr-calc__box")].filter((part): part is HTMLElement => part !== null);
          return { text: element.textContent?.trim() || element.getAttribute("aria-label") || element.id, ring: parts.some(ringed) };
        }, scope);
        if (!focused) continue;
        expect(focused.ring, focused.text).toBe(true);
        reached.push(focused.text);
      }
      expect(reached).toEqual(order);
    });
  });
}

test("a slug with no case study is a 404", async ({ page }) => {
  expect(caseStudies).not.toHaveProperty("ask-professor-past");
  expect(projects.find((project) => project.slug === "ask-professor-past")?.links.caseStudy).toBeUndefined();
  expect((await page.goto("/things-i-make/ask-professor-past"))?.status()).toBe(404);
  expect((await page.goto("/things-i-make/constructor"))?.status()).toBe(404);
});

test("the homepage's PRD link lands on the sheet's chapter", async ({ page }) => {
  await page.goto("/");
  // The link is under what the pencil on Threshold's picture writes.
  const pencil = page.locator("article#threshold .pencil");
  await expect.poll(() => pencil.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  await pencil.click();
  const link = page.locator("a.writ__link");
  await expect(link).toHaveAttribute("href", "/things-i-make/threshold#written-down-first");
  await link.click();
  await expect(page).toHaveURL(/\/things-i-make\/threshold#written-down-first$/);
  await expect(page.locator("section#written-down-first .prd-sheet")).toBeInViewport();
});
