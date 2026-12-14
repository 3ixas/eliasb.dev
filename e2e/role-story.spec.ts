import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pageTitle } from "../src/content/site";
import { findKeys } from "../src/content/stretch/finds";
import { howIWork } from "../src/content/stretch/how-i-work";
import { passName } from "../src/content/stretch/pass-name";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories";
import { roleStoryBack, roleStoryCopy, roleStoryDescription, roleStoryName, roleStorySectionKeys, roleStorySectionLabels, type RoleStoryFigure } from "../src/content/stretch/role-story";
import { roleStoryScenes } from "../src/content/stretch/role-story-scenes";
import { simulationCopy } from "../src/content/stretch/simulation-copy";
import { passRecords } from "../src/content/stretch/staff-pass";
import { workPictures } from "../src/content/stretch/work-pictures";
import { hostLabel } from "../src/components/site/host-label";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Role stories (docs/design/DESIGN.md "Long-form pages"; Take D 7), from the prototypes (take-d/bnp.html,
 * stories/final/joveen.html and optegra.html): "← Work", the employer as the h1, its meta line in printed order and its
 * lede beside its hanging Staff pass; no evidence strip and no chapter rail. Then the essay: the chapters' prose set
 * off-centre, alternating sides, between drawn scenes in the employer's colour, each assembling as it arrives. Each page
 * has its own object that turns a scene over (BNP Paribas's data file, the seventh find, counted by the visit; Joveen's
 * bag and Optegra's eye chart, which are not), and small finds in the words. Then the next role, or "← Work".
 */

const schemes = ["light", "dark"] as const;
/** Every section after the summary, which is the opening's lede. */
const chapters = roleStorySectionKeys.filter((key) => key !== "summary");
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const opening = (page: Page) => page.locator(".story-open");
const pass = (page: Page) => opening(page).locator(".story-open__rail .pass");
const essay = (page: Page) => page.locator(".essay");
const figure = <K extends RoleStoryFigure["kind"]>(slug: keyof typeof roleStories, key: string, kind: K) => {
  const found = roleStories[slug].figures?.[key as keyof NonNullable<(typeof roleStories)[typeof slug]["figures"]>];
  if (found?.kind !== kind) throw new Error(`${slug}'s ${key} figure should be a ${kind}`);
  return found as Extract<RoleStoryFigure, { kind: K }>;
};
/** Each page's object: the button that turns its scene over, named for what it does. */
const objectOf = (page: Page, slug: keyof typeof roleStoryScenes, open = false) =>
  essay(page).getByRole("button", { name: open ? roleStoryScenes[slug].object.back : roleStoryScenes[slug].object.look, exact: true });
const hydrated = async (page: Page, slug: keyof typeof roleStoryScenes) =>
  expect.poll(() => objectOf(page, slug).evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);

for (const slug of roleStorySlugs) {
  const story = roleStories[slug];
  const next = story.next ? roleStories[story.next] : null;

  test.describe(`Role story: ${story.employer}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/work/${slug}`);
    });

    test("the opening is the back link, the employer, its meta line in printed order and its lede, with no evidence strip or chapter rail", async ({ page }) => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(story.employer);
      const back = opening(page).getByRole("link", { name: "Work", exact: true });
      await expect(back).toHaveAttribute("href", roleStoryBack.href);
      await expect(back).toHaveText(roleStoryBack.label.replace(" ", ""));
      // Role, dates, then the setting's facts: the order the page prints (S10).
      await expect(opening(page).locator(".story-open__part")).toHaveText([story.role, story.dates, ...(story.setting?.split(" · ") ?? [])]);
      await expect(opening(page).locator(".story-open__lede")).toHaveText(story.sections.summary.paragraphs[0]);
      await expect(page.getByRole("list", { name: "Evidence" })).toHaveCount(0);
      await expect(page.locator("nav.chapter-rail, .story-figures")).toHaveCount(0);
    });

    test("the employer's Staff pass hangs in the opening as a button named by its print, which turns it, not a link", async ({ page }) => {
      await expect(pass(page)).toHaveCount(1);
      await expect(pass(page)).toHaveRole("button");
      await expect(pass(page)).toHaveAttribute("aria-pressed", "false");
      await expect(pass(page)).toHaveAccessibleName(passName(slug));
      await expect(pass(page).locator(".pass__band span")).toHaveText(passRecords[slug].short);
      await expect(opening(page).locator(".story-open__rail a, a.pass")).toHaveCount(0);
    });

    test("the pass hangs beside the opening's words from 1025 px, and below them under that", async ({ page }) => {
      await expect
        .poll(async () => {
          const [words, card] = [(await opening(page).locator(".story-open__text").boundingBox())!, (await pass(page).locator(".pass__card").boundingBox())!];
          return width(page) > 1024 ? card.x >= words.x + words.width - 1 : card.y >= words.y + words.height - 1;
        })
        .toBe(true);
    });

    test("the chapters are in order with their headings, set off-centre and alternating sides, with the scenes between them", async ({ page }) => {
      const sections = essay(page).locator(":scope > section.essay__prose, :scope > .essay__block > section.essay__prose");
      expect(await sections.evaluateAll((all) => all.map((section) => section.id))).toEqual(chapters);
      await expect(essay(page).locator("h2")).toHaveText(chapters.map((key) => roleStorySectionLabels[key]));
      await expect(page.getByRole("heading", { name: "Summary" })).toHaveCount(0);
      expect(await sections.evaluateAll((all) => all.map((section) => (section.classList.contains("essay__prose--l") ? "l" : "r")))).toEqual(["l", "r", "l", "r", "l"]);
      await expect(essay(page).locator(":scope > .essay__scene, :scope > .essay__block > .essay__scene")).toHaveCount(slug === "bnp-paribas" ? 4 : 3);
      // On a laptop and wider, the left prose starts left of the right prose; narrower, both take the column.
      await expect
        .poll(async () => {
          const [left, right] = [(await sections.nth(0).boundingBox())!, (await sections.nth(1).boundingBox())!];
          return width(page) > 1024 ? left.x + 40 < right.x : Math.abs(left.x - right.x) < 1;
        })
        .toBe(true);
    });

    test("its paragraphs are Newsreader, and every word of every chapter is the approved copy", async ({ page }) => {
      await expect(essay(page).locator(".essay__prose p").first()).toHaveCSS("font-family", /Newsreader/);
      for (const key of chapters) {
        const { paragraphs, points } = story.sections[key];
        const section = page.locator(`section#${key}`);
        for (const paragraph of paragraphs ?? []) await expect(section).toContainText(paragraph);
        for (const { lead, text } of points ?? []) await expect(section).toContainText(`${lead} ${text}`);
      }
    });

    test("its object turns its scene over by pointer and keyboard, and turns it back", async ({ page }) => {
      await hydrated(page, slug);
      const object = objectOf(page, slug);
      await object.scrollIntoViewIfNeeded();
      await expect(object).toHaveAttribute("aria-expanded", "false");
      await object.click();
      const turned = objectOf(page, slug, true);
      await expect(turned).toHaveAttribute("aria-expanded", "true");
      const back = page.locator(`#${await turned.getAttribute("aria-controls")}`);
      await expect(back).toBeVisible();
      await turned.focus();
      await page.keyboard.press("Enter");
      await expect(objectOf(page, slug)).toHaveAttribute("aria-expanded", "false");
    });

    if (slug === "bnp-paribas") {
      test("the data file is the seventh find: turning the simulation counts it on the visit, and its back draws the loader", async ({ page }) => {
        await hydrated(page, slug);
        await expect(pass(page)).toHaveAccessibleDescription(/, 0 found\.$/);
        await objectOf(page, slug).click();
        await expect(pass(page)).toHaveAccessibleDescription(/, 1 found\.$/);
        expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("eb-visit") ?? "{}").found)).toEqual(["file"]);
        // Brought back by the browser's Back, the page reads the visit again and keeps what another page found since.
        await page.evaluate((found) => {
          sessionStorage.setItem("eb-visit", JSON.stringify({ found, paths: 0, flags: 0 }));
          window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
        }, findKeys.slice(0, 3));
        await expect(pass(page)).toHaveAccessibleDescription(/, 3 found\.$/);
        const { back } = roleStoryScenes["bnp-paribas"];
        const under = essay(page).locator('[data-under="loader"] > .under');
        await expect(under.locator(".under__h")).toHaveText(back.heading);
        await expect(under.getByRole("img", { name: back.description })).toBeVisible();
      });

      test("the simulation sits under The role, captioned as illustrative, and runs again on request", async ({ page }) => {
        const scene = essay(page).locator(".scene--sim");
        await expect(scene).toHaveAccessibleName(simulationCopy.title);
        await expect(scene).toHaveAccessibleDescription(simulationCopy.description);
        await expect(scene.locator(":scope > figcaption")).toHaveText(simulationCopy.caption);
        expect(simulationCopy.caption.startsWith("Illustrative.")).toBe(true);
        await expect(scene.getByRole("button", { name: simulationCopy.again })).toBeVisible();
      });

      test("the flag switches as Ship it's does: on reads “on” and says so, off says so", async ({ page }) => {
        const flag = page.getByRole("switch", { name: "New path · no stale file · cached" });
        const scene = essay(page).locator(".scene--flag");
        await expect(flag).toHaveAttribute("aria-checked", "false");
        await expect(scene.locator(":scope > figcaption")).toHaveText("Protect the blast radius.");
        await flag.click();
        await expect(flag).toHaveAttribute("aria-checked", "true");
        await expect(scene).toContainText(roleStoryScenes["bnp-paribas"].flagOn);
        await expect(scene.getByRole("status")).toHaveText(howIWork.flag.said.on);
        await flag.focus();
        await page.keyboard.press("Space");
        await expect(flag).toHaveAttribute("aria-checked", "false");
        await expect(scene.getByRole("status")).toHaveText(howIWork.flag.said.off);
      });

      test("six months holds from July 2025, and the comparisons carry the homepage's names and the data load's Nov 2025", async ({ page }) => {
        const scene = essay(page).locator(".scene--six");
        const six = scene.getByRole("button", { name: /^6 months, from July 2025/ });
        await expect(six).toBeVisible();
        await six.focus();
        await page.keyboard.press("Enter");
        await expect(scene.getByRole("status")).toHaveText(roleStoryScenes["bnp-paribas"].six.said.now);
        const titles = scene.locator(".unit__title");
        await expect(titles).toHaveText(["Integrating a pricer", `The competition dashboard’s data load ${roleStoryScenes["bnp-paribas"].won}`]);
        await expect(titles.nth(1).locator(".unit__when")).toHaveText("Nov 2025");
        for (const [index, comparison] of workPictures.bnp.comparisons.entries()) {
          await expect(scene.locator(".unit").nth(index).locator(".unit__top span")).toHaveText([comparison.before.name, comparison.after.name]);
        }
        await expect(scene.locator(":scope > figcaption")).toHaveText(figure(slug, "what-changed", "scale").caption);
      });

      test("pressing “both CPU and GPU” runs the same tests on each, and “skipping ahead” takes the phases in order", async ({ page }) => {
        const runs = page.locator("section#the-problems").getByRole("button", { name: roleStoryScenes["bnp-paribas"].runs.phrase });
        await runs.click();
        await expect(page.locator("section#the-problems").getByRole("status")).toHaveText(roleStoryScenes["bnp-paribas"].runs.said);
        const skip = page.locator("section#decisions").getByRole("button", { name: roleStoryScenes["bnp-paribas"].skip.phrase });
        await skip.click();
        await expect(page.locator("section#decisions").getByRole("status")).toHaveText(roleStoryScenes["bnp-paribas"].skip.said);
      });

      test("the certificate sits on its mat beside What I took with me, with its caption", async ({ page }) => {
        const certificate = figure(slug, "what-i-took-with-me", "certificate");
        const scene = essay(page).locator(".scene--cert");
        await expect(scene.locator(".story-fig__mat")).toHaveCount(1);
        await expect(scene.locator("img").first()).toHaveAttribute("alt", certificate.alt);
        await expect(scene).toContainText(certificate.caption);
      });
    }

    if (slug === "joveen") {
      test("the shop is built from the floor up, its pages on top, with its link beneath; the bag's back is marked Illustrative", async ({ page }) => {
        const screens = figure(slug, "the-role", "screens");
        const scene = essay(page).locator(".scene--shop");
        await expect(scene.locator(".stratum")).toHaveText([...roleStoryScenes.joveen.strata].reverse());
        for (const image of screens.images) await expect(scene.getByRole("img", { name: image.alt })).toHaveCount(1);
        const link = scene.getByRole("link", { name: `${screens.source.label} opens ${hostLabel(screens.source.href)} in a new tab` });
        await expect(link).toHaveAttribute("href", screens.source.href);
        await expect(link).toHaveAttribute("target", "_blank");
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        await expect(scene.getByRole("img", { name: roleStoryScenes.joveen.back.description })).toBeVisible();
        await expect(scene.locator(".under__mark")).toHaveText(roleStoryScenes.joveen.back.mark);
        // Every row of the back and its mark sit inside it, at every width.
        const under = (await scene.locator(".under").boundingBox())!;
        for (const part of await scene.locator(".under :is(.ud-shop__row, .under__mark)").all()) {
          const box = (await part.boundingBox())!;
          expect(box.y).toBeGreaterThanOrEqual(under.y - 0.5);
          expect(box.y + box.height).toBeLessThanOrEqual(under.y + under.height + 0.5);
        }
      });

      test("its four results are each drawn once in their own units, named by what they show", async ({ page }) => {
        for (const key of ["decisions", "what-changed"]) {
          for (const row of figure(slug, key, "scale").rows) await expect(essay(page).getByRole("img", { name: row.description })).toHaveCount(1);
        }
        await expect(essay(page).locator(".scene--front .keep__phones").last().locator("i")).toHaveCount(13);
        await expect(essay(page).locator(".scene--front .film").last().locator(".film__frames img")).toHaveCount(6);
      });

      test("its finds: the modules move by keyboard, the cloud holds, and the code items are reviewed", async ({ page }) => {
        const modules = page.locator("section#decisions").getByRole("slider");
        await modules.focus();
        await page.keyboard.press("ArrowRight");
        await expect(modules).toHaveAttribute("aria-valuetext", roleStoryScenes.joveen.modules.of(1));
        await page.keyboard.press("End");
        await expect(modules).toHaveAttribute("aria-valuetext", roleStoryScenes.joveen.modules.of(8));
        const cloud = page.locator("section#what-changed").getByRole("button", { name: roleStoryScenes.joveen.cloud.phrase });
        await cloud.focus();
        await page.keyboard.press("Enter");
        await expect(cloud).toHaveAttribute("aria-pressed", "true");
        const items = page.locator("section#what-i-took-with-me").getByRole("button", { name: roleStoryScenes.joveen.items.phrase });
        await items.click();
        await expect(items).toHaveAttribute("aria-pressed", "true");
      });
    }

    if (slug === "optegra") {
      test("its screenshots link to their Wayback snapshots in plain words, and the chart's back keys its months", async ({ page }) => {
        for (const key of ["the-role", "decisions"]) {
          const screens = figure(slug, key, "screens");
          const link = essay(page).getByRole("link", { name: `${screens.source.label} opens ${hostLabel(screens.source.href)} in a new tab` });
          await expect(link).toHaveAttribute("href", /^https:\/\/web\.archive\.org\/web\/202406\d{8}\/https:\/\/www\.optegra\.com\//);
          await expect(link).not.toContainText("web.archive.org");
          await expect(essay(page).getByRole("img", { name: screens.images[0].alt })).toHaveCount(1);
        }
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        await expect(essay(page).getByRole("img", { name: roleStoryScenes.optegra.back.description })).toBeVisible();
      });

      test("its three results are each drawn in their own units, named by what they show", async ({ page }) => {
        for (const row of figure(slug, "what-changed", "scale").rows) await expect(essay(page).getByRole("img", { name: row.description })).toHaveCount(1);
      });

      test("its finds: split tests swap, the ticket tears, the code types in", async ({ page }) => {
        const split = page.locator("section#the-role").getByRole("button", { name: roleStoryScenes.optegra.split.phrase });
        await split.click();
        await expect(split).toHaveAttribute("aria-pressed", "true");
        const ticket = page.locator("section#decisions").getByRole("switch", { name: roleStoryScenes.optegra.ticket.phrase });
        await ticket.focus();
        await page.keyboard.press("Space");
        await expect(ticket).toHaveAttribute("aria-checked", "true");
        const code = page.locator("section#what-i-took-with-me").getByRole("button", { name: roleStoryScenes.optegra.code.phrase });
        await code.focus();
        await page.keyboard.press("Enter");
        await expect(code).toHaveAttribute("aria-pressed", "true");
      });

      test("the ticket tears by pointer: dragged across, the stub follows, and letting go tears it once", async ({ page, isMobile }) => {
        test.skip(isMobile, "A mouse drag; touch takes the same handlers");
        const ticket = page.locator("section#decisions").getByRole("switch", { name: roleStoryScenes.optegra.ticket.phrase });
        const glyph = ticket.locator(".sf__ticket");
        await glyph.scrollIntoViewIfNeeded();
        await expect(ticket).toHaveAttribute("aria-checked", "false");
        const box = (await glyph.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 + 16, box.y + box.height / 2, { steps: 4 });
        await expect(ticket).toHaveAttribute("data-dragging", "");
        await page.mouse.move(box.x + box.width / 2 + 36, box.y + box.height / 2, { steps: 4 });
        await page.mouse.up();
        await expect(ticket).toHaveAttribute("aria-checked", "true");
        await expect(ticket).not.toHaveAttribute("data-dragging");
        // The click that ends the drag is not a second press.
        await page.evaluate(() => new Promise((done) => setTimeout(done, 100)));
        await expect(ticket).toHaveAttribute("aria-checked", "true");
      });
    }

    if (slug !== "bnp-paribas") {
      test("its object is its own: turning it counts nothing on the visit", async ({ page }) => {
        await hydrated(page, slug);
        await objectOf(page, slug).click();
        await expect(objectOf(page, slug, true)).toHaveAttribute("aria-expanded", "true");
        await expect(pass(page)).toHaveAccessibleDescription(/, 0 found\.$/);
      });
    }

    test("with reduced motion every scene is whole from the first frame, its object turns at once and its finds show their end", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
      await hydrated(page, slug);
      // Nothing is written once script runs: the stylesheets read --a as 1, the end state.
      await expect
        .poll(() => essay(page).locator("[data-asm]").evaluateAll((all) => all.filter((element) => (element as HTMLElement).style.getPropertyValue("--a")).length))
        .toBe(0);
      for (const field of await essay(page).locator(".field").all()) {
        await expect(field).toHaveCSS("opacity", "1");
        await expect(field).toHaveCSS("clip-path", "none");
      }
      await objectOf(page, slug).click();
      const back = page.locator(`#${await objectOf(page, slug, true).getAttribute("aria-controls")}`);
      await expect(back).toBeVisible();
      // Turned all the way at once: the back is shown, and its turn is at its end.
      await expect(essay(page).locator("[data-shown]")).toHaveCount(1);
      await expect.poll(() => essay(page).locator("[data-shown]").evaluate((element) => Number(getComputedStyle(element).getPropertyValue("--rv")))).toBe(1);
      // Each find, pressed, is at its end at once: its marks do not move there.
      const still = async (marks: Locator) => {
        for (const mark of await marks.all()) await expect(mark).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
      };
      if (slug === "bnp-paribas") {
        const six = essay(page).locator(".scene--six").getByRole("button", { name: /^6 months, from July 2025/ });
        await six.focus();
        await page.keyboard.press("Enter");
        await expect(essay(page).locator(".scene--six").getByRole("status")).toHaveText(roleStoryScenes["bnp-paribas"].six.said.now);
        const now = essay(page).locator(".scene--six .months i[data-now]");
        await expect.poll(() => now.evaluate((element) => getComputedStyle(element, "::after").opacity)).toBe("1");
        expect(await now.evaluate((element) => getComputedStyle(element, "::after").transitionDuration)).toMatch(/^0s(, 0s)*$/);
        await expect(essay(page).locator(".scene--cert .story-fig__mat")).toBeVisible();
        await expect(essay(page).locator(".scene--cert .story-fig__mat")).toHaveCSS("opacity", "1");
        const runs = page.locator("section#the-problems").getByRole("button", { name: roleStoryScenes["bnp-paribas"].runs.phrase });
        await runs.click();
        await expect(page.locator("section#the-problems .runs[data-run]")).toHaveCount(1);
        await still(page.locator("section#the-problems .runs__p"));
        await page.locator("section#decisions").getByRole("button", { name: roleStoryScenes["bnp-paribas"].skip.phrase }).click();
        await expect(page.locator("section#decisions .ph[data-done]")).toHaveCount(roleStoryScenes["bnp-paribas"].skip.phases.length);
        await still(page.locator("section#decisions .ph"));
      }
      if (slug === "joveen") {
        const modules = page.locator("section#decisions").getByRole("slider");
        await modules.focus();
        await page.keyboard.press("End");
        await expect(page.locator("section#decisions .mods i[data-on]")).toHaveCount(8);
        await still(page.locator("section#decisions .mods i"));
        const cloud = page.locator("section#what-changed").getByRole("button", { name: roleStoryScenes.joveen.cloud.phrase });
        await cloud.focus();
        await page.keyboard.press("Enter");
        await expect(cloud).toHaveAttribute("aria-pressed", "true");
        await still(cloud.locator(".sf__cloud"));
        const items = page.locator("section#what-i-took-with-me").getByRole("button", { name: roleStoryScenes.joveen.items.phrase });
        await items.click();
        await expect(items).toHaveAttribute("aria-pressed", "true");
        await still(items.locator(".sf__items-lit"));
      }
      if (slug === "optegra") {
        const split = page.locator("section#the-role").getByRole("button", { name: roleStoryScenes.optegra.split.phrase });
        await split.click();
        await expect(split).toHaveAttribute("aria-pressed", "true");
        await still(split.locator(".sf__ab rect"));
        const ticket = page.locator("section#decisions").getByRole("switch", { name: roleStoryScenes.optegra.ticket.phrase });
        await ticket.focus();
        await page.keyboard.press("Space");
        await expect(ticket).toHaveAttribute("aria-checked", "true");
        await still(ticket.locator(".sf__ticket-stub"));
        const code = page.locator("section#what-i-took-with-me").getByRole("button", { name: roleStoryScenes.optegra.code.phrase });
        await code.focus();
        await page.keyboard.press("Enter");
        await expect(code).toHaveAttribute("aria-pressed", "true");
        await still(code.locator(".sf__c"));
      }
    });

    test("a chapter's address opens on that chapter and focuses it", async ({ page }) => {
      // A first load with the address, not a jump within the page the hook opened.
      await page.goto("about:blank");
      await page.goto(`/work/${slug}#decisions`);
      await expect(page.locator("section#decisions")).toBeInViewport();
      await expect(page.locator("section#decisions")).toBeFocused();
      await expect.poll(() => page.locator("section#decisions h2").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
    });

    test("it is titled and described for search and sharing", async ({ page }) => {
      await expect(page).toHaveTitle(pageTitle(roleStoryName(story)));
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", roleStoryDescription(story));
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.eliasb.dev/work/${slug}`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", pageTitle(roleStoryName(story)));
    });

    // #219: a long employer name (Optegra's) must not split mid-word, and its pass must fit at 320 px.
    test("the title breaks only between words, and the title and the pass fit, from 320 to 1440 px", async ({ page }, testInfo) => {
      test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
      for (const at of [320, 390, 820, 1440]) {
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
            const card = (await pass(page).locator(".pass__card").boundingBox())!;
            return card.x >= 0 && card.x + card.width <= at;
          }, { message: `the pass at ${at} px` })
          .toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no sideways scroll at ${at} px`).toBe(true);
      }
    });

    test(next ? "it ends on the next role as a panel in that employer's colour, then Say hello" : "it ends on the way back to Work, then Say hello", async ({ page }) => {
      const sayHello = page.locator("#say-hello");
      if (next) {
        const panel = page.getByRole("navigation", { name: roleStoryCopy.nextRole }).getByRole("link");
        await expect(panel).toHaveAttribute("href", `/work/${next.slug}`);
        await expect(panel).toContainText(passRecords[next.slug].short);
        await expect(panel).toContainText(`${next.role} · ${next.dates}`);
        expect((await panel.boundingBox())!.y).toBeLessThan((await sayHello.boundingBox())!.y);
        return;
      }
      await expect(page.getByRole("navigation", { name: roleStoryCopy.nextRole })).toHaveCount(0);
      const end = page.getByRole("navigation", { name: roleStoryCopy.backToWork }).getByRole("link", { name: "Work", exact: true });
      await expect(end).toHaveAttribute("href", roleStoryBack.href);
      expect((await end.boundingBox())!.y).toBeLessThan((await sayHello.boundingBox())!.y);
    });

    test("it is in the server-rendered page: without script the chapters, the scenes and the objects are there, drawn whole", async ({ page }) => {
      await page.route("**/*.js", (route) => route.abort());
      await page.reload();
      await expect(essay(page).locator(":scope > section.essay__prose, :scope > .essay__block > section.essay__prose")).toHaveCount(chapters.length);
      await expect(essay(page).locator(".field").first()).toHaveCSS("opacity", "1");
      await expect(essay(page).locator(".handle")).toHaveCount(1);
      await expect(pass(page)).toHaveCount(1);
    });

    test("what script measured reads the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
      test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
      if (browserName === "webkit") test.slow();
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const at = await essay(page).locator(".essay__scene").first().evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY - 100));
      // The simulation's field is left out: its height follows its readout, which follows the run, which is history. The
      // drift is checked on its own below.
      const measure = () =>
        page.evaluate(() =>
          [...document.querySelectorAll(".essay :is(.essay__scene:not(.scene--sim) .field, .essay__prose)")].map((element) => {
            const rect = element.getBoundingClientRect();
            return [Math.round(rect.width), Math.round(rect.height)];
          }),
        );
      // The drift moves the field it is measured from, so it settles one scroll behind rather than to one value; instead,
      // on the page that went through the changes, a field on screen is rewritten when the height changes again, to what
      // its box gives at the new height (within the 36 px the drift itself moves it), not what it gave at the old one.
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
        const shorter = viewport.height - 300;
        const before = await read(viewport.height);
        await page.setViewportSize({ width: viewport.width, height: shorter });
        // A field the change moves well clear of its old value, away from either end.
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
        await page.evaluate(() => document.fonts.ready);
        const texts = await page.evaluate(() => [...document.querySelectorAll("[data-role-story] article, nav.story-next")].map((part) => (part as HTMLElement).innerText).join("\n"));
        const readings = (await renderedContrast(page)).filter((reading) => texts.includes(reading.text));
        for (const expected of [story.employer, story.role, roleStorySectionLabels["the-role"], ...(next ? [roleStoryCopy.nextRole] : [])]) {
          expect(readings.some((reading) => reading.text.includes(expected)), expected).toBe(true);
        }
        expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll("[data-role-story] article *, nav.story-next *")]
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
            .filter((element) => !element.closest("[aria-hidden='true'], .sr-only, [inert]") && parseFloat(getComputedStyle(element).fontSize) < 13)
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

    test("renders without sideways scroll, and every link and button in the page is at least 44 px tall", async ({ page }) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const target of await page.locator("[data-role-story] main :is(a, button):visible").all()) {
        expect((await target.boundingBox())!.height, (await target.textContent()) ?? "").toBeGreaterThanOrEqual(44);
      }
    });

    test("the keyboard reaches everything on the story in order, each with a visible ring", async ({ page }, testInfo) => {
      // Safari Tabs to links only with Option held, as a visitor with its default settings does.
      const tab = testInfo.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab";
      const scope = "[data-role-story] article, [data-role-story] nav.story-next";
      await hydrated(page, slug);
      await expect(page.locator("[data-role-story] .pass__back svg").first()).toBeAttached();
      const order = await page
        .locator(`:is(${scope}) :is(a, button, [tabindex="0"]):not(dialog *):not([inert] *)`)
        .evaluateAll((elements) => elements.map((element) => element.textContent?.trim() ?? ""));
      expect(order.length).toBeGreaterThan(1);
      const reached: string[] = [];
      await page.locator("body").focus();
      for (let step = 0; step < 60 && reached.length < order.length; step++) {
        await page.keyboard.press(tab);
        const focused = await page.evaluate((within) => {
          const element = document.activeElement as HTMLElement | null;
          if (!element?.closest(within)) return null;
          // The ring is the element's, or a part's that it draws it on: a staff pass rings its card (or its back, turned).
          const ringed = (part: Element) => {
            const style = getComputedStyle(part);
            return style.visibility !== "hidden" && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
          };
          return { text: element.textContent?.trim() ?? "", ring: [element, ...element.querySelectorAll(".pass__card, .pass__back")].some(ringed) };
        }, scope);
        if (!focused) continue;
        expect(focused.ring, focused.text).toBe(true);
        reached.push(focused.text);
      }
      expect(reached).toEqual(order);
    });
  });
}
