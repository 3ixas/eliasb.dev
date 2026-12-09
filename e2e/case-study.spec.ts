import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { hostLabel } from "../src/components/site/host-label";
import { projects } from "../src/content/projects";
import { caseStudies, caseStudySlugs } from "../src/content/stretch/case-studies";
import { caseStudyCopy, caseStudySectionKeys, caseStudySectionLabels } from "../src/content/stretch/case-study";
import { workArchive } from "../src/content/stretch/site-copy";
import { firstDistrict, thresholdLink, thresholdLinkCopy, thresholdStart } from "../src/content/stretch/threshold-link";
import { argusPositions, argusProvenanceCopy, formatUsd, pricedAt, priceSteps, unrealisedUsd } from "../src/content/stretch/argus-provenance";
import { breakMinutes, flowtimeBreakCopy, focusRange, pomodoro } from "../src/content/stretch/flowtime-break";
import { expectOpticalBezel, readOpticalBezel } from "./support/bezel";
import { renderedContrast } from "./support/rendered-contrast";
import { spoken } from "./support/roll";

/*
 * Case studies (docs/design/DESIGN.md "Long-form pages", R-22, R-54): a lifted open-ground header holding the back
 * link, the name, the outcome lede, the stack, Live site and Code, and four bordered paper evidence cards; directly
 * below, a full-width project-colour exhibition stage holding the whole uncropped screenshot in a concentric optical
 * bezel; then the shared sticky chapter rail beside the six sections, structured Decision cards, working figures and
 * paper PRD card; then the next project panel and Say hello.
 */

const schemes = ["light", "dark"] as const;
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const opening = (page: Page) => page.locator("header.case-header");
const stage = (page: Page) => page.locator(".case-stage");

for (const slug of caseStudySlugs) {
  const study = caseStudies[slug];
  const project = projects.find((entry) => entry.slug === slug)!;
  const next = study.next ? projects.find((entry) => entry.slug === study.next)! : null;

  test.describe(`Case study: ${project.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/things-i-make/${slug}`);
    });

    test("the header sits open on the page ground: back link, one h1, outcome lede, stack chips and four bordered evidence cards", async ({ page }) => {
      await expect(opening(page)).not.toHaveClass(/\bpanel\b/);
      await expect(opening(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      const back = opening(page).getByRole("link", { name: "Things I make", exact: true });
      await expect(back).toHaveAttribute("href", "/things-i-make");
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.name);
      await expect(opening(page).locator(".case-header__lede")).toHaveText(study.description);
      await expect(opening(page).getByRole("list", { name: "Stack" }).getByRole("listitem")).toHaveText([...study.stack]);
      if (study.note) await expect(opening(page)).toContainText(study.note);
    });

    test("Live site and Code are the links it has, marked external and opening in a new tab", async ({ page }) => {
      for (const [name, href] of [
        ["Live site", project.links.live],
        ["Code", project.links.code],
      ] as const) {
        const link = opening(page).getByRole("link", { name: new RegExp(`^${name} opens`) });
        if (!href) {
          await expect(link).toHaveCount(0);
          continue;
        }
        await expect(link).toHaveAttribute("href", href);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAccessibleName(`${name} opens ${hostLabel(href)} in a new tab`);
        await expect(link.locator(".arrow")).toHaveText("\u2197\uFE0E");
      }
    });

    test("the four bordered evidence cards sit in the header and wrap without overflow", async ({ page }) => {
      const list = opening(page).getByRole("list", { name: "Evidence" });
      expect(await spoken(list.getByRole("listitem"))).toEqual(study.evidence.map(({ value, label }) => `${value} ${label}`));
      await expect(list.getByRole("listitem").first()).toHaveCSS("border-top-width", "1px");
      await expect(list.locator("b").first()).toHaveCSS("font-family", /Newsreader/);
      expect(await list.evaluate((element) => element.scrollWidth <= element.clientWidth + 0.5)).toBe(true);
      for (const item of await list.getByRole("listitem").all()) expect(await item.evaluate((element) => element.scrollWidth <= element.clientWidth + 0.5)).toBe(true);
    });

    test("the project-colour exhibition stage sits directly below the header, enters the first fold, and frames the whole uncropped screenshot in an optical bezel", async ({ page }) => {
      await expect(stage(page)).toHaveClass(/\bpanel surface\b/);
      await expect(stage(page)).toHaveCSS("background-color", rgb(project.panel!.field));
      await expect(stage(page)).toHaveCSS("color", rgb(project.panel!.ink));
      await expect(stage(page).locator(".zoom")).toHaveAttribute("aria-haspopup", "dialog");
      await expect(stage(page).locator(".zoom img")).toHaveAttribute("alt", project.screenshot!.alt);
      await page.evaluate(() => document.fonts.ready);
      const viewportHeight = page.viewportSize()!.height;
      const stageImg = stage(page).locator(".zoom img");
      await expect
        .poll(async () => {
          const [headerBox, stageBox, imgBox] = [(await opening(page).boundingBox())!, (await stage(page).boundingBox())!, (await stageImg.boundingBox())!];
          return {
            belowHeader: stageBox.y >= headerBox.y + headerBox.height - 1,
            // Not merely 1 px of panel padding: the framed screenshot itself is meaningfully visible in the first fold.
            screenshotInFirstFold: imgBox.y < viewportHeight - 80,
          };
        })
        .toEqual({ belowHeader: true, screenshotInFirstFold: true });
      const reading = await readOpticalBezel(stage(page), ".case-stage__bezel");
      expectOpticalBezel(reading, `${project.name} stage`, width(page) < 720);
    });

    test("the header is the shared one, and the six sections sit beside the shared sticky chapter rail with bordered Decision cards", async ({ page }) => {
      await expect(page.locator("[data-site-header]")).toHaveCount(1);
      const ids = await page.locator("article section[id]").evaluateAll((sections) => sections.map((section) => section.id));
      expect(ids).toEqual([...caseStudySectionKeys]);
      await expect(page.locator("article h2")).toHaveText(caseStudySectionKeys.map((key) => study.sections[key].heading ?? caseStudySectionLabels[key]));
      for (const text of await page.locator("article h2").allTextContents()) expect(text).not.toMatch(/^\d/);
      const rail = page.locator("nav.chapter-rail");
      await expect(rail).toHaveAttribute("aria-label", "Case study sections");
      const links = rail.locator("a");
      await expect(links).toHaveText(caseStudySectionKeys.map((key) => caseStudySectionLabels[key]));
      for (const text of await links.allTextContents()) expect(text).not.toMatch(/\d/);
      const stream = page.locator(".story-stream");
      await expect
        .poll(async () => {
          const [r, s] = [(await rail.boundingBox())!, (await stream.boundingBox())!];
          return width(page) >= 960 ? s.x >= r.x + r.width - 1 : s.y >= r.y + r.height - 1;
        })
        .toBe(true);
      if (width(page) >= 960) {
        await expect(rail).toHaveCSS("position", "sticky");
        const railBox = (await rail.boundingBox())!;
        for (const figure of await stream.locator(".story-fig:visible, .working-fig:visible").all()) {
          const figBox = (await figure.boundingBox())!;
          expect(figBox.x).toBeGreaterThanOrEqual(railBox.x + railBox.width - 1);
        }
      }
      // Prose and Decision cards stay within the 640 px measure; figures stay within 760 px.
      for (const key of caseStudySectionKeys) {
        const body = page.locator(`section#${key} .story-section__body`);
        for (const text of await body.locator(":scope > :not(.story-fig, .working-fig, .working-fig__still)").all()) {
          expect((await text.boundingBox())!.width).toBeLessThanOrEqual(640.5);
        }
        for (const fig of await body.locator(":scope > .story-fig:visible, :scope > .working-fig:visible").all()) {
          expect((await fig.boundingBox())!.width).toBeLessThanOrEqual(760.5);
        }
      }
      const card = page.locator("section#decisions .story-cards li.story-card").first();
      await expect(card).toHaveClass(/\bsurface surface--paper\b/);
      await expect(card).toHaveCSS("border-radius", "16px");
      await expect(card.locator("b")).toHaveCSS("font-family", /Newsreader/);
    });

    test("scrolling updates the chapter rail's active lifted paper pill without layout shift, and Enter on a rail link focuses its section", async ({ page }) => {
      const rail = page.locator("nav.chapter-rail");
      await expect(rail.locator('a[aria-current="location"]')).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      const measure = () => rail.locator("a").evaluateAll((els) => els.map((el) => ({ w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height })));
      const before = await measure();
      const target = page.locator("section#how-its-built");
      // The rail marks the last section whose top has passed a third of the way down the screen (useSectionInView), so
      // the section's top goes just past that line; a short section's neighbour would pass it too at a higher scroll.
      await target.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3 + 24));
      const active = rail.locator('a[href="#how-its-built"]');
      await expect(active).toHaveAttribute("aria-current", "location");
      await expect.poll(measure).toEqual(before);

      const decisionsLink = rail.locator('a[href="#decisions"]');
      await decisionsLink.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("section#decisions")).toBeFocused();
      await expect(decisionsLink).toHaveAttribute("aria-current", "location");
    });

    test("a section's address opens on that section and focuses it", async ({ page }) => {
      await page.goto(`/things-i-make/${slug}#decisions`);
      await expect(page.locator("section#decisions")).toBeInViewport();
      await expect(page.locator("section#decisions")).toBeFocused();
      await expect.poll(() => page.locator("section#decisions h2").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
    });

    test("section copy is the approved copy", async ({ page }) => {
      for (const key of caseStudySectionKeys) {
        const { paragraphs, points } = study.sections[key];
        const section = page.locator(`section#${key}`);
        for (const paragraph of paragraphs ?? []) await expect(section).toContainText(paragraph);
        for (const { lead, text } of points ?? []) await expect(section).toContainText(`${lead} ${text}`);
      }
    });

    test("the PRD is a lit paper card with no coloured edge: the quote in Newsreader, its opening mark hanging in cobalt, then its source and date", async ({ page }) => {
      const card = page.locator("section#written-down-first figure.prd");
      await expect(card).toHaveCount(1);
      await expect(card).toHaveCSS("border-top-width", "0px");
      const cobalt = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.color = "var(--cobalt)";
        const colour = getComputedStyle(probe).color;
        probe.remove();
        return colour;
      });
      // The mark hangs outside the quote's measure, in the card's margin.
      const mark = card.locator(".prd__mark");
      await expect(mark).toHaveText("“");
      await expect(mark).toHaveCSS("color", cobalt);
      expect((await mark.boundingBox())!.x + (await mark.boundingBox())!.width).toBeLessThanOrEqual((await card.locator("blockquote").boundingBox())!.x + 1);
      expect((await mark.boundingBox())!.x).toBeGreaterThanOrEqual((await card.boundingBox())!.x);
      // A paper surface (#476): lit from above, its edge the hairline, over a neutral shadow.
      await expect(card).toHaveClass(/\bsurface surface--paper\b/);
      await expect(card).toHaveCSS("box-shadow", /0px 6px 14px -6px/);
      await expect(card.locator("blockquote")).toHaveText(`“${study.prd.quote}”`);
      await expect(card.locator("blockquote")).toHaveCSS("font-family", /Newsreader/);
      for (const around of [study.prd.lead, study.prd.after]) if (around) await expect(card).toContainText(around);
      await expect(card.locator("figcaption")).toHaveText(study.prd.date ? `${caseStudyCopy.fromPrd} · ${study.prd.date}` : caseStudyCopy.fromPrd);
    });

    test("figures take the text side's whole width, with a hairline edge and their captions", async ({ page }) => {
      // A working figure keeps its screenshot for a visitor without script (checked below), so only the others show one.
      const figures = caseStudySectionKeys.flatMap((key) => {
        const { figure, working } = study.sections[key];
        return figure && !working ? [{ key, figure }] : [];
      });
      await expect(page.locator("article section .story-fig:visible")).toHaveCount(figures.length);
      for (const { key, figure } of figures) {
        const frame = page.locator(`section#${key} .story-fig`);
        const image = frame.locator(".zoom img");
        await expect(image).toHaveAttribute("alt", figure.alt);
        await expect(image).toHaveCSS("border-radius", "16px");
        await expect(image).toHaveCSS("box-shadow", /1px/);
        await expect(frame.locator("figcaption")).toHaveText(figure.caption);
        // A figure takes the text side's whole width, past the text's 760 px measure (#461).
        const side = (await page.locator(`section#${key} .story-section__body`).boundingBox())!.width;
        expect(Math.abs((await frame.boundingBox())!.width - side)).toBeLessThan(1);
      }
    });

    test("it ends on the next project as a panel in its colour, then Say hello; following it opens that case study", async ({ page }) => {
      test.skip(!next, "Final case study links to All projects instead");
      const panel = page.getByRole("navigation", { name: caseStudyCopy.nextProject }).getByRole("link");
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("href", `/things-i-make/${study.next}`);
      await expect(panel).toContainText(caseStudyCopy.nextProject);
      await expect(panel).toContainText(next!.name);
      await expect(panel).toContainText(next!.outcome);
      await expect(panel).toHaveCSS("background-color", rgb(next!.panel!.field));
      expect((await panel.boundingBox())!.y).toBeLessThan((await page.locator("#say-hello").boundingBox())!.y);
      await panel.click();
      await expect(page).toHaveURL(new RegExp(`/things-i-make/${study.next}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(next!.name);
    });

    test("the final case study ends on a paper panel to All projects, then Say hello; following it opens /things-i-make", async ({ page }) => {
      test.skip(!!next, "Only the final case study links to All projects");
      await expect(page.getByRole("navigation", { name: caseStudyCopy.nextProject })).toHaveCount(0);
      const panel = page.getByRole("navigation", { name: caseStudyCopy.allProjects }).getByRole("link");
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("href", "/things-i-make");
      await expect(panel).toContainText(caseStudyCopy.allProjects);
      await expect(panel).toContainText(workArchive.heading);
      await expect(panel).toContainText(workArchive.note);
      await expect(panel).toHaveClass(/\bsurface--paper\b/);
      expect((await panel.boundingBox())!.y).toBeLessThan((await page.locator("#say-hello").boundingBox())!.y);
      await panel.click();
      await expect(page).toHaveURL(/\/things-i-make$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(workArchive.heading);
    });

    test("there is no footer", async ({ page }) => {
      await expect(page.locator("main > footer, [data-case-study] footer")).toHaveCount(0);
    });

    test("opens at once, even with motion on", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(`/things-i-make/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
      await expect(page.locator("main")).toHaveCSS("opacity", "1");
    });

    test("it is in the server-rendered page, and the chapter rail is plain jump links without script", async ({ page }) => {
      await page.route("**/*.js", (route) => route.abort());
      await page.reload();
      await expect(page.locator("article section[id]")).toHaveCount(caseStudySectionKeys.length);
      await expect(page.locator('nav[aria-label="Site"] a')).toHaveCount(5);
      await expect(page.locator("nav.chapter-rail a")).toHaveCount(caseStudySectionKeys.length);
      await expect(page.locator("nav.chapter-rail a[aria-current]")).toHaveCount(0);
      await expect(page.getByRole("list", { name: "Evidence" }).getByRole("listitem")).toHaveCount(study.evidence.length);
      await expect(page.locator(".case-stage__bezel img")).not.toHaveCount(0);
    });

    for (const scheme of schemes) {
      test(`every text pair passes AA on the rendered page, and nothing is under 13 px (${scheme})`, async ({ page, browserName }) => {
        test.skip(browserName !== "chromium", "Measured in Chromium");
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        const texts = await page.evaluate(() => [...document.querySelectorAll("[data-case-study] article, nav.story-next")].map((part) => (part as HTMLElement).innerText).join("\n"));
        const readings = (await renderedContrast(page)).filter((reading) => texts.includes(reading.text));
        for (const expected of [project.name, study.stack[0], study.evidence[0].label, caseStudyCopy.fromPrd, next ? caseStudyCopy.nextProject : caseStudyCopy.allProjects]) {
          expect(readings.some((reading) => reading.text.includes(expected)), expected).toBe(true);
        }
        expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
        const small = await page.evaluate(() =>
          [...document.querySelectorAll("[data-case-study] article *, nav.story-next *")]
            .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()))
            .filter((element) => !element.closest("[aria-hidden='true'], .sr-only") && parseFloat(getComputedStyle(element).fontSize) < 13)
            .map((element) => element.textContent),
        );
        expect(small).toEqual([]);
      });

      test(`has no axe violations (${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.reload();
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });
    }

    test("renders without sideways scroll, and every link and button in the page is at least 44 px tall", async ({ page }) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      for (const target of await page.locator("[data-case-study] main a:visible, [data-case-study] main button:visible").all()) {
        expect((await target.boundingBox())!.height, (await target.textContent()) ?? "").toBeGreaterThanOrEqual(44);
      }
    });

    test("the keyboard reaches the back link, Live site and Code, each screenshot and the next project in order, each with a visible ring", async ({ page }, testInfo) => {
      // Safari Tabs to links only with Option held, as a visitor with its default settings does.
      const tab = testInfo.project.name.startsWith("webkit") ? "Alt+Tab" : "Tab";
      const scope = "[data-case-study] article, [data-case-study] nav.story-next";
      // The working figure's choices are in the order too; its screenshot, shown only without script, is not.
      for (const working of await page.locator(".working-fig").all()) {
        await working.scrollIntoViewIfNeeded();
        await expect(working.locator("[data-live]")).toHaveCount(1);
      }
      await page.evaluate(() => scrollTo(0, 0));
      const order = await page.locator(`:is(${scope}) :is(a, button, select, input):not(dialog *):visible`).evaluateAll((elements) => elements.map((element) => element.textContent?.trim() ?? ""));
      expect(order.length).toBeGreaterThan(3);
      const reached: string[] = [];
      // Start on the back link: scrolling the figure into view above may have moved where Tab would start from the body.
      await page.locator(`:is(${scope}) :is(a, button, select, input):not(dialog *):visible`).first().focus();
      for (let step = 0; step < 50 && reached.length < order.length; step++) {
        if (step > 0) await page.keyboard.press(tab);
        const focused = await page.evaluate((within) => {
          const element = document.activeElement as HTMLElement | null;
          if (!element?.closest(within)) return null;
          const style = getComputedStyle(element);
          return { text: element.textContent?.trim() ?? "", ring: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 };
        }, scope);
        if (!focused) continue;
        expect(focused.ring, focused.text).toBe(true);
        reached.push(focused.text);
      }
      expect(reached).toEqual(order);
    });

    for (const at of [320, 390, 820, 1440]) {
      test(`the title breaks only between words, and the opening fits, at ${at} px`, async ({ page }, testInfo) => {
        test.skip(!/-1440-light$/.test(testInfo.project.name), "Sweeps its own widths: once per engine");
        await page.setViewportSize({ width: at, height: 900 });
        await page.goto(`/things-i-make/${slug}`);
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
        await expect.poll(() => page.getByRole("heading", { level: 1 }).evaluate(widestWordFits)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        const overflowing = await opening(page).evaluate((panel) => [...panel.querySelectorAll("*")].filter((element) => element.scrollWidth > element.clientWidth + 0.5 && getComputedStyle(element).overflowX === "visible" && element.clientWidth > 0).map((element) => element.className));
        expect(overflowing).toEqual([]);
      });
    }
  });
}

test("a slug with no case study is a 404", async ({ page }) => {
  expect(caseStudies).not.toHaveProperty("ask-professor-past");
  expect(projects.find((project) => project.slug === "ask-professor-past")?.links.caseStudy).toBeUndefined();
  expect((await page.goto("/things-i-make/ask-professor-past"))?.status()).toBe(404);
  expect((await page.goto("/things-i-make/constructor"))?.status()).toBe(404);
});

test("the homepage's PRD link lands on the card's section", async ({ page }) => {
  await page.goto("/");
  // The link is under what the pencil on Threshold's picture writes.
  const pencil = page.locator("article#threshold .pencil");
  await expect.poll(() => pencil.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  await pencil.click();
  const link = page.locator("a.writ__link");
  await expect(link).toHaveAttribute("href", "/things-i-make/threshold#written-down-first");
  await link.click();
  await expect(page).toHaveURL(/\/things-i-make\/threshold#written-down-first$/);
  await expect(page.locator("section#written-down-first figure.prd")).toBeInViewport();
});

/*
 * Threshold's link that rewrites itself (#462): under "The link is the save file.", City, District and Place write the
 * live product's own link, and Copy link copies it. It is drawn by the server at its start and loads as it nears the view.
 */
test.describe("Case study: Threshold's working link", () => {
  const figure = (page: Page) => page.locator("section#how-its-built figure.working-fig");
  const address = (page: Page) => figure(page).locator("output.tlink__address");
  const shown = (link: string) => link.replace(/^https:\/\//, "");
  const openScenario = (page: Page) => figure(page).getByRole("link", { name: /^Open this scenario opens/ });
  const live = async (page: Page) => {
    await figure(page).scrollIntoViewIfNeeded();
    await expect(figure(page).locator(".tlink[data-live]")).toHaveCount(1);
  };

  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make/threshold");
  });

  test("it takes the screenshot's place on paper under Threshold's colour, with its own caption, and loads only as it nears the view", async ({ page }) => {
    await expect(figure(page)).toBeVisible();
    await expect(page.locator("section#how-its-built .working-fig__still")).toBeHidden();
    // A lit surface tinted with Threshold's colour, with no coloured edge; the full colour is on the keys a visitor presses.
    const threshold = projects.find(({ slug }) => slug === "threshold")!.panel!;
    await expect(figure(page).locator(".working-fig__frame")).toHaveClass(/\bsurface surface--paper\b/);
    await expect(figure(page).locator(".working-fig__frame")).toHaveCSS("border-top-width", "0px");
    const paper = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.color = "var(--paper)";
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    });
    await expect(figure(page).locator(".working-fig__frame")).not.toHaveCSS("background-color", paper);
    for (const key of await figure(page).locator(".working-fig__control").all()) {
      await expect(key).toHaveCSS("background-color", rgb(threshold.field));
      await expect(key).toHaveCSS("color", rgb(threshold.ink));
    }
    await expect(figure(page).locator("figcaption")).toHaveText(thresholdLinkCopy.caption);
    // Drawn by the server at its start, the choices held still until the island arrives: once the page has hydrated
    // (Say hello's Copy shows), a figure more than 600 px below the view is still the drawing.
    await expect(address(page)).toHaveText(shown(thresholdLink(thresholdStart)));
    await expect(page.locator("#say-hello .copy-button")).toBeVisible();
    if (await figure(page).evaluate((element) => element.getBoundingClientRect().top > innerHeight + 700)) {
      await expect(figure(page).locator(".tlink[data-live]")).toHaveCount(0);
      await expect(figure(page).getByLabel(thresholdLinkCopy.city, { exact: true })).toBeDisabled();
    }
    await live(page);
    await expect(address(page)).toHaveText(shown(thresholdLink(thresholdStart)));
  });

  test("each choice rewrites the link in Threshold's own format, updates Open this scenario, and a new city starts on its first district", async ({ page }) => {
    await live(page);
    await expect(openScenario(page)).toHaveAttribute("href", thresholdLink(thresholdStart));
    await expect(openScenario(page)).toHaveAttribute("target", "_blank");
    await expect(openScenario(page)).toHaveAttribute("rel", "noopener noreferrer");
    await expect(openScenario(page).locator(".arrow")).toHaveText("\u2197\uFE0E");
    const choose = (name: string, value: string) => figure(page).getByLabel(name, { exact: true }).selectOption(value);
    const placeUrl = thresholdLink({ ...thresholdStart, place: "2bed" });
    await choose(thresholdLinkCopy.place, "2bed");
    await expect(address(page)).toHaveText(shown(placeUrl));
    await expect(openScenario(page)).toHaveAttribute("href", placeUrl);
    const districtUrl = thresholdLink({ city: "london", district: "lambeth", place: "2bed" });
    await choose(thresholdLinkCopy.district, "lambeth");
    await expect(address(page)).toHaveText("threshold-beta.vercel.app/london?district=lambeth&type=2bed");
    await expect(openScenario(page)).toHaveAttribute("href", districtUrl);
    const zurichUrl = thresholdLink({ city: "zurich", district: firstDistrict("zurich"), place: "2bed" });
    await choose(thresholdLinkCopy.city, "zurich");
    await expect(address(page)).toHaveText(shown(zurichUrl));
    await expect(openScenario(page)).toHaveAttribute("href", zurichUrl);
    await expect(figure(page).getByLabel(thresholdLinkCopy.district, { exact: true })).toHaveValue("kreis-1");
    // Only the parts that changed arrive afresh: the city and its district.
    await expect(figure(page).locator(".tlink__part[data-new]")).toHaveText(["zurich", "kreis-1"]);
  });

  test("its controls are labelled, 44 px, and the link is an output announced politely", async ({ page }) => {
    await live(page);
    for (const name of [thresholdLinkCopy.city, thresholdLinkCopy.district, thresholdLinkCopy.place]) {
      const control = figure(page).getByRole("combobox", { name, exact: true });
      await expect(control).toBeEnabled();
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(address(page)).toHaveCount(1);
    const copy = figure(page).getByRole("button", { name: thresholdLinkCopy.copy });
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await openScenario(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test("Copy link copies the working link for the choices shown", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Only Chromium can grant clipboard reads");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await live(page);
    await figure(page).getByLabel(thresholdLinkCopy.city, { exact: true }).selectOption("basel");
    const copy = figure(page).locator(".copy-button");
    const quietWidth = (await copy.boundingBox())!.width;
    await copy.click();
    // The name stays "Copy link"; only the status says "Copied".
    await expect(copy).toHaveAccessibleName(thresholdLinkCopy.copy);
    await expect(copy.locator(".copy-button__word")).toContainText("✓");
    expect((await copy.boundingBox())!.width).toBe(quietWidth);
    await expect(figure(page).locator('[role="status"]')).toHaveText(thresholdLinkCopy.copied);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(thresholdLink({ city: "basel", district: firstDistrict("basel"), place: thresholdStart.place }));
  });

  test("Copy link morphs synchronously to ✓ Copied with zero width shift before the clipboard resolves", async ({ page }) => {
    await live(page);
    const copy = figure(page).locator(".copy-button");
    const quietWidth = (await copy.boundingBox())!.width;
    await page.evaluate(() => {
      let resolveWrite!: () => void;
      (window as unknown as { finishWrite: () => void }).finishWrite = () => resolveWrite();
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: () =>
            new Promise<void>((resolve) => {
              resolveWrite = resolve;
            }),
        },
      });
    });
    await copy.click();
    await expect(copy).toHaveAttribute("data-copied", "");
    await expect(copy.locator(".copy-button__word")).toContainText("✓");
    await expect(copy.locator(".copy-button__word")).toContainText(thresholdLinkCopy.copied);
    expect((await copy.boundingBox())!.width).toBe(quietWidth);
    await page.evaluate(() => (window as unknown as { finishWrite: () => void }).finishWrite());
    await expect(figure(page).locator('[role="status"]')).toHaveText(thresholdLinkCopy.copied);
  });

  test("when the browser refuses the clipboard, Copy link selects the link instead", async ({ page }) => {
    await live(page);
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new DOMException("Denied", "NotAllowedError")) } });
    });
    await figure(page).getByRole("button", { name: thresholdLinkCopy.copy }).click();
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe(shown(thresholdLink(thresholdStart)));
  });

  test("a value never breaks across lines, and the link's room holds for the longest, so Copy link and Open this scenario never move", async ({ page }) => {
    await live(page);
    const copy = figure(page).getByRole("button", { name: thresholdLinkCopy.copy });
    const open = openScenario(page);
    const copyTops = new Set<number>();
    const openTops = new Set<number>();
    for (const [city, district, place] of [
      ["zurich", "kreis-1", "room"],
      ["london", "kensington-chelsea", "studio"],
      ["london", "city-of-london", "studio"],
      ["basel", "kleinbasel-nord", "1bed"],
    ]) {
      await figure(page).getByLabel(thresholdLinkCopy.city, { exact: true }).selectOption(city);
      await figure(page).getByLabel(thresholdLinkCopy.district, { exact: true }).selectOption(district);
      await figure(page).getByLabel(thresholdLinkCopy.place, { exact: true }).selectOption(place);
      await expect(address(page)).toContainText(`district=${district}&type=${place}`);
      for (const part of await figure(page).locator(".tlink__part").all()) expect(await part.evaluate((element) => element.getClientRects().length)).toBe(1);
      const y = await page.evaluate(() => scrollY);
      copyTops.add(Math.round((await copy.boundingBox())!.y + y));
      openTops.add(Math.round((await open.boundingBox())!.y + y));
    }
    expect([...copyTops]).toHaveLength(1);
    expect([...openTops]).toHaveLength(1);
  });

  test.describe("without script", () => {
    test.use({ javaScriptEnabled: false });

    test("it is the screenshot with its caption, as before", async ({ page }) => {
      const still = caseStudies.threshold.sections["how-its-built"].figure!;
      await expect(figure(page)).toBeHidden();
      const shot = page.locator("section#how-its-built .working-fig__still .story-fig");
      await expect(shot.locator("img").first()).toHaveAttribute("alt", still.alt);
      await expect(shot.locator("figcaption")).toHaveText(still.caption);
    });
  });
});

/*
 * Argus Risk's numbers with their history (#463): under "Show the number with its history.", each position's P&L opens
 * the price tick it came from and that price's age, which counts while open; New event brings a new price for the oldest.
 */
test.describe("Case study: Argus Risk's numbers with their history", () => {
  const figure = (page: Page) => page.locator("section#decisions figure.working-fig");
  const number = (page: Page, symbol: string) => figure(page).getByRole("button", { name: new RegExp(`^${symbol.replace(".", "\\.")} `) });
  const source = (page: Page, symbol: string) => figure(page).locator(`#argus-provenance-${symbol.replace(/\W/g, "-")}`);
  const live = async (page: Page) => {
    await figure(page).scrollIntoViewIfNeeded();
    await expect(figure(page).locator(".argus[data-live]")).toHaveCount(1);
  };

  // The clock is installed at a fixed time and held 30 s on, so an age moves only when a spec moves it: an installed clock
  // otherwise runs in real time, and a slow runner sees the age tick before it reads it. Holding it well ahead never
  // lands in the past however slow the load; the jump is harmless, since the figure starts its ages only when it is
  // scrolled into view, after the hold.
  const start = new Date("2026-11-18T12:00:00Z").getTime();
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: start });
    await page.goto("/things-i-make/argus-risk");
    await page.clock.pauseAt(start + 30_000);
  });

  test("it takes the screenshot's place, says it is illustrative, and starts closed", async ({ page }) => {
    await expect(figure(page)).toBeVisible();
    await expect(page.locator("section#decisions .working-fig__still")).toBeHidden();
    await expect(figure(page).locator("figcaption")).toHaveText(argusProvenanceCopy.caption);
    await expect(figure(page).getByRole("list")).toHaveAccessibleDescription(argusProvenanceCopy.description);
    await live(page);
    for (const position of argusPositions) {
      await expect(number(page, position.symbol)).toHaveAccessibleName(`${position.symbol} ${formatUsd(unrealisedUsd(position))}`);
      await expect(number(page, position.symbol)).toHaveAttribute("aria-expanded", "false");
      await expect(source(page, position.symbol)).toBeHidden();
    }
  });

  test("a number opens on its source and its age, which counts while open and marks the price stale past 5 s", async ({ page }) => {
    await live(page);
    const [first] = argusPositions;
    await number(page, first.symbol).click();
    await expect(number(page, first.symbol)).toHaveAttribute("aria-expanded", "true");
    await expect(source(page, first.symbol)).toContainText(argusProvenanceCopy.topic);
    await expect(source(page, first.symbol)).toContainText(pricedAt(first));
    await expect(source(page, first.symbol)).toContainText(`${argusProvenanceCopy.age}${first.age} s`);
    await expect(source(page, first.symbol)).not.toContainText(argusProvenanceCopy.stale);
    await page.clock.runFor(5000);
    await expect(source(page, first.symbol)).toContainText(`${first.age + 5} s`);
    await expect(source(page, first.symbol).locator(".argus__stale")).toHaveText(argusProvenanceCopy.stale);
    await number(page, first.symbol).press("Enter");
    await expect(source(page, first.symbol)).toBeHidden();
  });

  test("New event brings a new price for the oldest: its number, its source and its age change, it opens, and it is announced", async ({ page }) => {
    await live(page);
    const oldest = argusPositions.reduce((a, b) => (b.age > a.age ? b : a));
    const next = { ...oldest, price: Math.round(oldest.price * (1 + priceSteps[0]) * 100) / 100 };
    await figure(page).getByRole("button", { name: argusProvenanceCopy.newEvent }).click();
    await expect(number(page, oldest.symbol)).toHaveAccessibleName(`${oldest.symbol} ${formatUsd(unrealisedUsd(next))}`);
    await expect(number(page, oldest.symbol)).toHaveAttribute("aria-expanded", "true");
    await expect(source(page, oldest.symbol)).toContainText(pricedAt(next));
    await expect(source(page, oldest.symbol)).toContainText(`${argusProvenanceCopy.age}0 s`);
    await expect(figure(page).getByRole("status")).toHaveText("TTE.PA: a new price of 62.10 EUR, unrealised P&L −$324");
    // New event is a key in Argus's colour, and an open number rises into one; a closed number stays plain.
    const argus = projects.find(({ slug }) => slug === "argus-risk")!.panel!;
    for (const key of [figure(page).getByRole("button", { name: argusProvenanceCopy.newEvent }), number(page, oldest.symbol)]) {
      await expect(key).toHaveCSS("background-color", rgb(argus.field));
      await expect(key).toHaveCSS("color", rgb(argus.ink));
    }
    await expect(number(page, argusPositions[0].symbol)).not.toHaveCSS("background-color", rgb(argus.field));
  });

  test("every control is a button of at least 44 px, reached by the keyboard", async ({ page }) => {
    await live(page);
    for (const button of await figure(page).getByRole("button").all()) {
      await expect(button).toBeEnabled();
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test.describe("without script", () => {
    test.use({ javaScriptEnabled: false });

    test("it is the screenshot with its caption, as before", async ({ page }) => {
      const still = caseStudies["argus-risk"].sections.decisions.figure!;
      await expect(figure(page)).toBeHidden();
      const shot = page.locator("section#decisions .working-fig__still .story-fig");
      await expect(shot.locator("img").first()).toHaveAttribute("alt", still.alt);
      await expect(shot.locator("figcaption")).toHaveText(still.caption);
    });
  });
});

test.describe("Case study: Flowtime's break that follows the focus", () => {
  const figure = (page: Page) => page.locator("section#decisions figure.working-fig");
  const slider = (page: Page) => figure(page).getByRole("slider", { name: flowtimeBreakCopy.slider });
  const round = (page: Page, name: string) => figure(page).locator(".ftbreak__round").filter({ has: page.getByText(name, { exact: true }) });
  const line = (page: Page, name: string, row: string) => round(page, name).locator(".cmp").filter({ has: page.getByText(row, { exact: true }) });
  // The minutes a line draws: its ticks that are on, which must match the minutes it writes.
  const drawn = (page: Page, name: string, row: string) => line(page, name, row).locator('.measure--minutes i[data-at="on"]').count();
  const live = async (page: Page) => {
    await figure(page).scrollIntoViewIfNeeded();
    await expect(figure(page).locator(".ftbreak[data-live]")).toHaveCount(1);
  };
  const expectFlowtime = async (page: Page, focus: number) => {
    const rest = breakMinutes(focus);
    await expect(slider(page)).toHaveValue(String(focus));
    await expect(slider(page)).toHaveAttribute("aria-valuetext", flowtimeBreakCopy.valueText(focus, rest));
    await expect(line(page, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.focus).locator("b")).toHaveText(flowtimeBreakCopy.minutes(focus));
    await expect(line(page, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.break).locator("b")).toHaveText(flowtimeBreakCopy.minutes(rest));
    await expect.poll(() => drawn(page, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.focus)).toBe(focus);
    await expect.poll(() => drawn(page, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.break)).toBe(rest);
  };

  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make/flowtime");
  });

  test("it sits under Decisions on Flowtime's tinted paper, drawn at its start, with a Pomodoro's 25 and 5 beneath it", async ({ page }) => {
    await expect(figure(page)).toBeVisible();
    await expect(figure(page).locator("figcaption")).toHaveText(flowtimeBreakCopy.caption);
    await expect(figure(page).locator(".working-fig__frame")).toHaveClass(/\bsurface surface--paper\b/);
    await live(page);
    await expectFlowtime(page, focusRange.start);
    await expect(line(page, flowtimeBreakCopy.pomodoro, flowtimeBreakCopy.focus).locator("b")).toHaveText(flowtimeBreakCopy.minutes(pomodoro.focus));
    await expect(line(page, flowtimeBreakCopy.pomodoro, flowtimeBreakCopy.break).locator("b")).toHaveText(flowtimeBreakCopy.minutes(pomodoro.rest));
    expect(await drawn(page, flowtimeBreakCopy.pomodoro, flowtimeBreakCopy.focus)).toBe(pomodoro.focus);
    expect(await drawn(page, flowtimeBreakCopy.pomodoro, flowtimeBreakCopy.break)).toBe(pomodoro.rest);
    // Every line is drawn on the slider's one scale, so the proportion is the drawing's.
    for (const ticks of await figure(page).locator(".measure--minutes").all()) await expect(ticks.locator("i")).toHaveCount(focusRange.max);
  });

  test("the keyboard steps the slider a minute at a time, and the break is Flowtime's rule at every value", async ({ page }) => {
    await live(page);
    await slider(page).focus();
    await page.keyboard.press("ArrowRight");
    await expectFlowtime(page, focusRange.start + 1);
    await page.keyboard.press("Home");
    await expectFlowtime(page, focusRange.min);
    await page.keyboard.press("End");
    await expectFlowtime(page, focusRange.max);
    await page.keyboard.press("ArrowLeft");
    await expectFlowtime(page, focusRange.max - 1);
  });

  test("a press along the slider sets the focus there, and the slider is 44 px tall", async ({ page }) => {
    await live(page);
    const box = (await slider(page).boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    // The far right end of the track is the most focus the slider takes.
    await page.mouse.click(box.x + box.width - 2, box.y + box.height / 2);
    await expectFlowtime(page, focusRange.max);
  });

  test("dragging the thumb moves the focus with it, and the break follows", async ({ page }) => {
    await live(page);
    const box = (await slider(page).boundingBox())!;
    const thumbAt = (minutes: number) => box.x + 14 + ((minutes - focusRange.min) / (focusRange.max - focusRange.min)) * (box.width - 28);
    await page.mouse.move(thumbAt(focusRange.start), box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(thumbAt(20), box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await expectFlowtime(page, 20);
  });

  test("with reduced motion, the minutes jump to length and nothing washes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await live(page);
    await expect(figure(page).locator(".measure--minutes i").first()).toHaveCSS("transition-duration", "0s");
    await slider(page).press("ArrowRight");
    await expect(figure(page).locator("[data-wash]").first()).toHaveCSS("animation-name", "none");
  });

  test.describe("without script", () => {
    test.use({ javaScriptEnabled: false });

    test("it is a still picture at its start, with its caption, and announces no dead slider", async ({ page }) => {
      await expect(figure(page)).toBeVisible();
      const held = figure(page).locator(".ftbreak__range");
      await expect(held).toBeDisabled();
      await expect(held).toHaveValue(String(focusRange.start));
      await expect(figure(page).getByRole("slider")).toHaveCount(0);
      await expect(line(page, flowtimeBreakCopy.flowtime, flowtimeBreakCopy.break).locator("b")).toHaveText(flowtimeBreakCopy.minutes(breakMinutes(focusRange.start)));
      await expect(figure(page).locator("figcaption")).toHaveText(flowtimeBreakCopy.caption);
    });
  });
});
