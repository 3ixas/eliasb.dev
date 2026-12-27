import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { pageTitle } from "../src/content/site";
import { projects, type CaseStudySlug } from "../src/content/projects";
import { caseStudies } from "../src/content/stretch/case-studies";
import { caseStudyCopy, caseStudySectionKeys, caseStudySectionLabels } from "../src/content/stretch/case-study";
import { caseGlance, roleGlance } from "../src/content/stretch/glance";
import { roleStories } from "../src/content/stretch/role-stories";
import { roleStoryBack, roleStoryCopy, roleStoryDescription, roleStoryName, roleStorySectionLabels, type RoleStoryChapter, type RoleStorySlug } from "../src/content/stretch/role-story";
import { passRecords } from "../src/content/stretch/staff-pass";
import { workArchive } from "../src/content/stretch/site-copy";
import { hydrated } from "./support/plates";
import { failingContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * The long-form pages (docs/design/DESIGN.md "Long-form pages"): the three Role stories and the three case studies. Each
 * opens on its homepage object beside its name, its short line and its facts, then its chapters, each decision beside an
 * object of its own, then the next page. What every one of them owes a visitor is here; what each object does is in
 * role-story.spec.ts and case-study.spec.ts.
 */

type LongForm = {
  route: string;
  name: string;
  title: string;
  description: string;
  back: { label: string; href: string };
  meta: string[];
  lede: string;
  chapters: { id: string; label: string; leads: string[] }[];
  end: { nav: string; href: string; says: string };
  /** The opening's object. */
  object: string;
  /** What is cut into an object's own metal, as its maker's name is. */
  engraved?: string[];
};

const plain = (text: string) => text.replaceAll("**", "");

const roles: LongForm[] = (Object.keys(roleStories) as RoleStorySlug[]).map((slug) => {
  const story = roleStories[slug];
  return {
    route: `/work/${slug}`,
    name: story.employer,
    title: pageTitle(roleStoryName(story)),
    description: roleStoryDescription(story),
    back: roleStoryBack,
    meta: [story.role, story.dates, ...(story.setting?.split(" · ") ?? [])],
    lede: plain(roleGlance[slug].lede),
    // A chapter whose words the results at the top have already said has no place of its own.
    chapters: (Object.keys(roleStorySectionLabels) as RoleStoryChapter[])
      .filter((id) => story.sections[id].points || roleGlance[slug].sections[id]?.paragraphs?.some((short) => short !== null) !== false)
      .map((id) => ({ id, label: roleStorySectionLabels[id], leads: (story.sections[id].points ?? []).map(({ lead }) => lead) })),
    end: story.next
      ? { nav: roleStoryCopy.nextRole, href: `/work/${story.next}`, says: passRecords[story.next].short }
      : { nav: roleStoryCopy.backToWork, href: roleStoryBack.href, says: roleStoryBack.label },
    object: { "bnp-paribas": ".sheet--front", joveen: ".lb--front", optegra: ".tl--front" }[slug],
  };
});
const studies: LongForm[] = (Object.keys(caseStudies) as CaseStudySlug[]).map((slug) => {
  const study = caseStudies[slug];
  const project = projects.find((entry) => entry.slug === slug)!;
  const next = projects.find((entry) => entry.slug === study.next);
  return {
    route: `/things-i-make/${slug}`,
    name: project.name,
    title: pageTitle(project.name),
    description: study.description,
    back: { label: caseStudyCopy.back, href: "/things-i-make" },
    meta: [...project.type.split(" · "), String(project.year)],
    lede: plain(caseGlance[slug].lede),
    chapters: caseStudySectionKeys.map((id) => ({ id, label: caseStudySectionLabels[id], leads: (study.sections[id].points ?? []).map(({ lead }) => lead) })),
    end: next ? { nav: caseStudyCopy.nextProject, href: `/things-i-make/${next.slug}`, says: next.name } : { nav: caseStudyCopy.allProjects, href: "/things-i-make", says: workArchive.heading },
    object: { threshold: ".gj--front", "argus-risk": ".sw--front", flowtime: ".wt--front" }[slug],
    engraved: slug === "flowtime" ? ["Flowtime"] : undefined,
  };
});

const article = (page: Page) => page.locator("main article").first();
/** Down the page and back, so every object's code has come and its handlers are on. */
async function live(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((done) => setTimeout(done, 40));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  for (const control of await article(page).locator("button:visible, [role=slider]:visible, [role=switch]:visible").all()) await hydrated(control);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

for (const { route, name, title, description, back, meta, lede, chapters, end, object, engraved } of [...roles, ...studies]) {
  test.describe(`${route}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route);
    });

    test("opens on the way back, its name, its facts and its short line, beside its object", async ({ page }) => {
      const opening = article(page).locator("header").first();
      await expect(opening.getByRole("link", { name: back.label.replace("← ", ""), exact: true })).toHaveAttribute("href", back.href);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(opening.locator(".story-open__meta .dot-line__part")).toHaveText(meta);
      await expect(opening.locator(".story-open__lede, .case-open__lede")).toHaveText(lede);
      await expect(opening.locator(object)).toBeVisible();
    });

    test("its chapters are in order under their headings, each point under its lead", async ({ page }) => {
      const sections = page.locator(".essay section.essay__prose");
      await expect(sections.locator("h2")).toHaveText(chapters.map(({ label }) => label));
      for (const { id, leads } of chapters) await expect(page.locator(`section#${id} li .essay__words > strong`)).toHaveText(leads);
    });

    test("a chapter's address opens on that chapter and focuses it", async ({ page }) => {
      await page.goto("about:blank");
      await page.goto(`${route}#decisions`);
      await expect(page.locator("section#decisions")).toBeInViewport();
      await expect(page.locator("section#decisions")).toBeFocused();
    });

    test("it is titled and described for search and sharing", async ({ page }) => {
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.eliasb.dev${route}`);
    });

    test("it ends on the way on, then Say hello", async ({ page }) => {
      const on = page.getByRole("navigation", { name: end.nav }).getByRole("link");
      await expect(on).toHaveAttribute("href", end.href);
      await expect(on).toContainText(end.says.replace("← ", ""));
      expect((await on.boundingBox())!.y).toBeLessThan((await page.locator("#say-hello").boundingBox())!.y);
    });

    test("with reduced motion nothing moves by the scroll", async ({ page }) => {
      await live(page);
      expect(await page.evaluate(() => document.getAnimations().filter(({ timeline }) => !(timeline instanceof DocumentTimeline)).length)).toBe(0);
      expect(await page.locator("main [data-part]").evaluateAll((parts) => parts.flatMap((part) => part.getAnimations()).length)).toBe(0);
    });

    test("without script its chapters and its objects are there", async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(route);
      await expect(article(page).locator(object).first()).toBeVisible();
      for (const { id } of chapters) await expect(page.locator(`section#${id}`)).toBeVisible();
      await context.close();
    });

    test("the name breaks only between words and nothing scrolls sideways, from 320 to 1440 px", async ({ page }, info) => {
      test.skip(!/-1440-light$/.test(info.project.name), "Sweeps its own widths: once per engine");
      for (const width of [320, 390, 820, 1000, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready);
        const fits = (element: Element) => {
          const probe = element.appendChild(document.createElement("span"));
          probe.style.cssText = "position:absolute;white-space:nowrap;visibility:hidden";
          const widest = Math.max(
            ...element
              .textContent!.trim()
              .split(/\s+/)
              .map((word) => {
                probe.textContent = word;
                return probe.getBoundingClientRect().width;
              }),
          );
          probe.remove();
          return widest <= element.clientWidth + 0.5;
        };
        await expect.poll(() => page.getByRole("heading", { level: 1 }).evaluate(fits), { message: `at ${width} px` }).toBe(true);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth), { message: `sideways at ${width} px` }).toBeLessThanOrEqual(0);
      }
    });

    for (const colorScheme of ["light", "dark"] as const) {
      test(`every text passes AA and axe finds nothing (${colorScheme})`, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "Measured in Chromium");
        test.slow();
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.reload();
        await live(page);
        expect(await failingContrast(page, "main article", engraved)).toEqual([]);
        expect(
          (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html.slice(0, 90)}`),
        ).toEqual([]);
      });
    }

    test("every control is at least 44 px one way and 24 px the other", async ({ page }) => {
      await live(page);
      const small = await article(page)
        .locator("a:visible, button:visible, select:visible, input:visible, [role=slider]:visible, [role=button]:visible")
        .evaluateAll((controls) =>
          controls
            .map((control) => {
              // A control's reach can be wider than what is drawn: a pseudo-element, or the label round a radio.
              const { width, height } = (control.closest("label") ?? control).getBoundingClientRect();
              const reach = getComputedStyle(control, "::after");
              const [w, h] = [Math.max(width, parseFloat(reach.width) || 0), Math.max(height, parseFloat(reach.height) || 0)];
              return { name: (control.getAttribute("aria-label") ?? control.textContent ?? "").trim().slice(0, 40), w: Math.round(w), h: Math.round(h) };
            })
            .filter(({ w, h }) => Math.max(w, h) < 44 || Math.min(w, h) < 24)
            .map(({ name, w, h }) => `${name}: ${w} × ${h}`),
        );
      expect(small).toEqual([]);
    });

    test("the keyboard reaches everything in order", async ({ page }, info) => {
      // Safari Tabs to links only with Option held, as a visitor with its default settings does.
      const tab = info.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab";
      await live(page);
      // Each stop is numbered in the order the page is read, and focus must take them one after the next.
      const stops = await article(page)
        .locator("a, button, select, input, [tabindex='0']")
        .evaluateAll((all) => {
          const groups = new Set<string>();
          return all
            .filter(
              (element) =>
                (element as HTMLElement).checkVisibility({ visibilityProperty: true }) &&
                !element.closest("[inert], [hidden]") &&
                !(element as HTMLButtonElement).disabled &&
                (element as HTMLElement).tabIndex >= 0,
            )
            .filter((element) => {
              // A group of radios is one stop, at the one chosen.
              if (!(element instanceof HTMLInputElement) || element.type !== "radio") return true;
              if (!element.checked || groups.has(element.name)) return false;
              groups.add(element.name);
              return true;
            })
            .map((element, index) => {
              element.setAttribute("data-stop", String(index));
              return `${index} ${(element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40)}`;
            });
        });
      expect(stops.length).toBeGreaterThan(1);
      await article(page).evaluate((element) => {
        element.tabIndex = -1;
        element.focus({ preventScroll: true });
      });
      const reached: string[] = [];
      for (let step = 0; step < stops.length; step++) {
        await page.keyboard.press(tab);
        reached.push(
          await page.evaluate(() => {
            const element = document.activeElement!;
            return `${element.getAttribute("data-stop")} ${(element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40)}`;
          }),
        );
      }
      expect(reached).toEqual(stops);
    });

    test("what script measured reads the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
      test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
      test.slow(browserName === "webkit");
      await page.evaluate(() => document.fonts.ready);
      await expectStableUnderResize(page, () =>
        page.locator("main .essay__prose, main .essay figure").evaluateAll((parts) =>
          parts.map((part) => {
            const { width, height } = part.getBoundingClientRect();
            return [Math.round(width), Math.round(height)];
          }),
        ),
      );
    });
  });
}
