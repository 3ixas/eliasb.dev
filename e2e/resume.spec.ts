import { expect, test, type Locator, type Page } from "@playwright/test";
import { resumeCopy, resumePdf, resumeSheet, resumeText } from "../src/content/resume";
import { argusPositions, formatUsd, unrealisedUsd } from "../src/content/stretch/argus-provenance";
import { roleStories, roleStorySlugs } from "../src/content/stretch/role-stories";
import { siteCopy } from "../src/content/stretch/site-copy";
import { thingsPictures } from "../src/content/stretch/things-pictures";
import { work } from "../src/content/stretch/work";
import { expectEndState, runningIn } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * The Résumé (DESIGN.md "The Résumé"; docs/review/2026-12-07-resume/final): the sheet redrawn, with a larger name and its
 * pen line, experience on a strand with a date tag per job and the three columns at the foot, set down on the desk with
 * Download PDF beside it from 1100 px. Each subject's object, the live component, sits in the sheet's rail as a link to
 * its story, on screen only. The page is hydrated and laid out after load, so every reading polls.
 */

const sheet = (page: Page) => page.locator(".resume__sheet");
const objects = (page: Page) => page.locator(".resume__obj");
const subjects = (page: Page) => page.locator(".resume__entry, .resume__project");
const plan = resumeSheet();
const objectNames = [...plan.experience, ...plan.projects].map(({ object }) => object);
const storyHrefs = [...plan.experience.map(({ story }) => story.href), ...plan.projects.map(({ study }) => study.href)];

/** The sheet's text as a reader sees it, without the objects: they are drawings of the live components, and screen only. */
const sheetText = (page: Page) =>
  sheet(page).evaluate((element) => {
    const rails = [...element.querySelectorAll<HTMLElement>(".resume__rail")];
    rails.forEach((rail) => (rail.style.display = "none"));
    const text = (element as HTMLElement).innerText;
    rails.forEach((rail) => (rail.style.display = ""));
    return text;
  });

/** An element's box centre, x. */
const centreX = (target: Locator) => target.evaluate((element) => {
  const box = element.getBoundingClientRect();
  return box.left + box.width / 2;
});

test.describe("The Résumé", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/resume");
  });

  test("is titled through pageTitle and indexed like the other pages", async ({ page }) => {
    await expect(page).toHaveTitle(`${resumeCopy.title} · Elias Bennett`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", resumeCopy.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/resume$/);
  });

  test("lists the Role stories' employers, roles and dates on the strand, newest first", async ({ page }) => {
    // Work's rows are the order the site calls newest first, and the Résumé must follow it.
    expect(roleStorySlugs).toEqual(work.employers.map(({ slug }) => slug));
    const entries = page.locator("[data-resume-entry]");
    await expect
      .poll(() =>
        entries.evaluateAll((all) =>
          all.map((entry) => ({
            role: entry.querySelector('[data-resume="role"]')?.textContent,
            employer: entry.querySelector('[data-resume="employer"]')?.textContent,
            dates: entry.querySelector('[data-resume="dates"]')?.textContent,
            story: entry.querySelector(".resume__link a")?.getAttribute("href"),
          })),
        ),
      )
      .toEqual(
        roleStorySlugs.map((slug) => {
          const { role, employer, dates } = roleStories[slug];
          return { role, employer, dates, story: `/work/${slug}` };
        }),
      );
    // Each job's dates are on a tag beside its knot, and a range breaks after its dash or not at all.
    await expect(page.locator(".resume__strand .resume__knot")).toHaveCount(roleStorySlugs.length);
    await expect(page.locator(".resume__dates").first().locator(".resume__nw")).toHaveText([/–$/, "now"]);
  });

  test("shows exactly the text the PDF check expects, in that order, with the objects outside it", async ({ page }) => {
    // verify:resume holds the PDF to resumeText(); this holds the rendered sheet to it, so the page and the PDF share one source.
    // The objects (their print, and Argus Risk's Illustrative) are left out: they are drawings, screen only. CSS capitals, the
    // comma after a role and the screen-only ↗ on links that leave the site are decoration, so case, commas and arrows are
    // ignored; whitespace follows the layout.
    const plain = (text: string) => text.toLowerCase().replace(/[\s,↗]+/g, "");
    await expect.poll(() => sheetText(page).then(plain)).toBe(plain(resumeText(plan).join(" ")));
  });

  test("prints on one A4 page, with room to spare", async ({ page }) => {
    // The page is 210 mm with 12 mm top and bottom and 13 mm at the sides, so the sheet prints 184 mm wide and may be 273 mm tall.
    const mm = (n: number) => (n / 25.4) * 96;
    await page.setViewportSize({ width: Math.round(mm(184)), height: 1123 });
    await page.emulateMedia({ media: "print" });
    // 20 px (about one line) of headroom, so rewording a line does not tip the sheet onto a second page.
    await expect.poll(() => sheet(page).evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(mm(273) - 20);
  });

  test("gives each role the Role story's own Résumé lines", async ({ page }) => {
    for (const [index, slug] of roleStorySlugs.entries()) {
      await expect(page.locator("[data-resume-entry]").nth(index).locator(".resume__results li")).toHaveText([...roleStories[slug].resume]);
    }
  });

  test("is white paper, in either theme", async ({ page }) => {
    await expect(sheet(page)).toBeVisible();
    await expect
      .poll(() => sheet(page).evaluate((el) => ({ paper: getComputedStyle(el).backgroundColor, ink: getComputedStyle(el).color })))
      .toEqual({ paper: "rgb(255, 255, 255)", ink: "rgb(20, 20, 22)" });
  });

  test("fits the screen: no sideways scroll, and no words clipped", async ({ page }) => {
    await expect(sheet(page)).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          // The objects are drawings: their own print is clipped as the live components clip it.
          const clipped = [...document.querySelectorAll(".resume__sheet *:not(.resume__rail, .resume__rail *)")].filter(
            (element) => element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== "inline",
          );
          const sheetBox = document.querySelector(".resume__sheet")!.getBoundingClientRect();
          return {
            pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
            clipped: clipped.map((element) => element.className || element.tagName),
            sheetFits: sheetBox.left >= 0 && sheetBox.right <= document.documentElement.clientWidth,
          };
        }),
      )
      .toEqual({ pageOverflow: false, clipped: [], sheetFits: true });
  });

  test("takes the shared header and ends with Say hello; Download PDF is on the sheet's top edge, or beside it from 1100 px", async ({ page }) => {
    await expect(page.locator("[data-site-header]")).toBeVisible();
    await expect(page.locator("[data-site-header]").getByRole("link", { name: "Elias Bennett", exact: true })).toHaveAttribute("href", "/");
    await expect(page.getByRole("navigation", { name: siteCopy.header.siteLinksLabel, includeHidden: true })).toHaveCount(1);
    await expect(page.locator("section#say-hello")).toHaveCount(1);
    await expect(page.locator('section#say-hello a[href="/resume"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(sheet(page)).toBeVisible();
    const [download, paper] = await Promise.all([page.getByRole("link", { name: resumeCopy.download }).boundingBox(), sheet(page).boundingBox()]);
    if ((page.viewportSize()?.width ?? 0) >= 1100) {
      // Left of centre, the button in its own column to the sheet's right, level with its top.
      expect(download!.x).toBeGreaterThanOrEqual(paper!.x + paper!.width + 47);
      expect(Math.abs(download!.y - (paper!.y + 8))).toBeLessThanOrEqual(2);
    } else {
      // 16 px above it (14 px on a phone), its right edge on the sheet's.
      expect(download!.y + download!.height).toBeLessThanOrEqual(paper!.y);
      expect(paper!.y - (download!.y + download!.height)).toBeLessThanOrEqual(17);
      expect(Math.abs(paper!.x + paper!.width - (download!.x + download!.width))).toBeLessThanOrEqual(1);
    }
  });

  test("is complete without script: the header, its skip link, Download PDF, the sheet and its objects are in the server HTML", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.reload();
    await expect(page.locator("[data-site-header]")).toBeVisible();
    await expect(page.getByRole("link", { name: "Skip to content" })).toHaveCount(1);
    await expect(page.getByRole("link", { name: resumeCopy.download })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: plan.name })).toBeVisible();
    await expect(objects(page)).toHaveCount(objectNames.length);
    for (const object of await objects(page).all()) await expect(object).toBeVisible();
  });

  test("Download PDF is the Button: an ink outline that fills with ink on hover, and scales to .97 while pressed", async ({ page }) => {
    const download = page.getByRole("link", { name: resumeCopy.download });
    await expect(download).toHaveClass(/\bbutton\b/);
    test.skip(!(await page.evaluate(() => matchMedia("(hover: hover)").matches)), "Hover needs a hovering pointer");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const read = () => download.evaluate((element) => ({ color: getComputedStyle(element).color, background: getComputedStyle(element).backgroundColor, transform: getComputedStyle(element).transform }));
    const rest = await read();
    await download.hover();
    await expect.poll(async () => (await read()).background).toBe(rest.color);
    await page.mouse.down();
    await expect.poll(async () => (await read()).transform).toBe("matrix(0.97, 0, 0, 0.97, 0, 0)");
    await page.mouse.move(2, 2);
    await page.mouse.up();
  });

  test("keeps Download PDF on the desk, and prints the sheet alone: no objects, no Illustrative, a knot for each project", async ({ page }) => {
    const download = page.getByRole("link", { name: resumeCopy.download });
    await expect(download).toHaveAttribute("href", resumePdf.href);
    await expect(download).toHaveAttribute("download", "");
    await expect(sheet(page).getByRole("link", { name: resumeCopy.download })).toHaveCount(0);
    expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const response = await page.request.get(resumePdf.href);
    expect(response.headers()["content-type"]).toContain("application/pdf");

    await page.emulateMedia({ media: "print" });
    await expect(download).toBeHidden();
    await expect(page.locator("[data-site-header]")).toBeHidden();
    await expect(page.locator("section#say-hello")).toBeHidden();
    await expect(page.locator("footer")).toBeHidden();
    await expect(page.locator(".resume__air")).toBeHidden();
    // The room below the content is for the screen: paper has none to leave, so it must not push a blank page.
    await expect(page.locator(".resume__frame")).toHaveCSS("padding-bottom", "0px");
    await expect(sheet(page)).toBeVisible();
    for (const rail of await page.locator(".resume__rail").all()) await expect(rail).toBeHidden();
    await expect(page.locator(".resume__ill")).toBeHidden();
    // On paper each project has a knot in its colour where its object was, as the roles do; the strand and the date tags print.
    for (const knot of await page.locator(".resume__project .resume__knot").all()) await expect(knot).toBeVisible();
    await expect(page.locator(".resume__dates").first()).toBeVisible();
    await expect
      .poll(() => sheet(page).evaluate((el) => ({ paper: getComputedStyle(el).backgroundColor, ink: getComputedStyle(el).color })))
      .toEqual({ paper: "rgb(255, 255, 255)", ink: "rgb(20, 20, 22)" });
  });
});

test.describe("The Résumé's objects", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/resume");
  });

  test("are six links, named by subject, each to the address of that subject's text link, and out of the Tab order", async ({ page }) => {
    await expect(objects(page)).toHaveCount(6);
    expect(objectNames).toEqual(["BNP Paribas", "Joveen", "Optegra", "Threshold", "Argus Risk", "Flowtime"]);
    for (const [index, name] of objectNames.entries()) {
      const object = objects(page).nth(index);
      await expect(object).toHaveAccessibleName(name);
      await expect(object).toHaveAttribute("href", storyHrefs[index]);
      await expect(object).toHaveAttribute("tabindex", "-1");
      // The same address as the text link in its own row.
      await expect(subjects(page).nth(index).locator(".resume__link a")).toHaveAttribute("href", storyHrefs[index]);
    }
    // A screen reader still meets each as a link; its drawing is hidden from it.
    await expect(page.getByRole("link", { name: "Argus Risk", exact: true })).toHaveCount(1);
    await expect(page.locator(".resume__art")).toHaveCount(6);
    for (const art of await page.locator(".resume__art").all()) await expect(art).toHaveAttribute("aria-hidden", "true");
  });

  test("are the live components: the three passes, Threshold's jar with its answer, Argus Risk's first tick, Flowtime's dial at its session", async ({ page }) => {
    const passes = page.locator(".resume__rail--pass .pass.pass--still");
    await expect(passes).toHaveCount(3);
    await expect(passes.locator(".pass__band > span")).toHaveText(["BNP Paribas", "Joveen", "Optegra"]);
    await expect(page.locator(".resume__rail--jar .jar .jar__fill s")).toHaveText(["£2,500", "£1,496", "£1,496"]);
    const [tick] = argusPositions;
    await expect(page.locator(".resume__rail--tag .tick .tag__sym")).toHaveText(tick.symbol);
    await expect(page.locator(".resume__rail--tag .tick b")).toHaveText(formatUsd(unrealisedUsd(tick)));
    // The dial draws its ticks once it is up: a minute lit for each of the session's.
    await expect(page.locator(".resume__rail--dial .dial line.is-f")).toHaveCount(thingsPictures.flowtime.session);
  });

  test("keep Argus Risk's Illustrative under its tag, on screen, legible and hidden from screen readers", async ({ page, browserName }) => {
    const mark = page.locator(".resume__rail--tag .resume__ill");
    await expect(mark).toHaveText(resumeCopy.illustrative);
    await expect(mark).toBeVisible();
    await expect(mark).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByText(resumeCopy.illustrative, { exact: true })).toHaveCount(1);
    test.skip(browserName !== "chromium", "Contrast is measured in Chromium");
    await mark.scrollIntoViewIfNeeded();
    const readings = await renderedContrast(page, { seen: true, within: ".resume__rail--tag" });
    expect(readings.map(({ text }) => text)).toContain(resumeCopy.illustrative);
    expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
  });

  test("sit on one axis, the date tags' centre, each a target of at least 44 px", async ({ page }) => {
    const axis = await centreX(page.locator(".resume__dates").first());
    for (const object of await page.locator(".resume__obj-in").all()) {
      await expect.poll(() => centreX(object).then((x) => Math.abs(x - axis))).toBeLessThanOrEqual(3);
    }
    for (const object of await objects(page).all()) {
      const box = (await object.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
  });

  test("answer for their text link: focus on Flowtime's turns its dial, and the object's own focus is ringed round the drawing", async ({ page, browserName }) => {
    const dial = page.locator(".resume__rail--dial .resume__art");
    await expect.poll(() => dial.evaluate((element) => getComputedStyle(element).rotate)).toMatch(/^(0deg|none)$/);
    await page.locator('[data-subject="flowtime"] .resume__link a').focus();
    await expect.poll(() => dial.evaluate((element) => getComputedStyle(element).rotate)).toBe("28deg");
    test.skip(browserName === "webkit", "WebKit leaves :focus-visible off a scripted focus after a pointer-free load");
    const object = objects(page).nth(4);
    await object.focus();
    await expect(object.locator(".resume__obj-in")).toHaveCSS("outline-style", "solid");
    await expect(object.locator(".resume__obj-in")).toHaveCSS("outline-color", "rgb(36, 67, 214)");
  });

  test("never take a Tab stop: the sheet's keyboard path is its text links", async ({ page }) => {
    const links = await sheet(page).locator("a").evaluateAll((all) => all.filter((link) => (link as HTMLElement).tabIndex >= 0).length);
    expect(links).toBe(plan.contacts.length + storyHrefs.length);
  });

  test("with reduced motion, the sheet is down, the strand inked and every object at rest from the first frame", async ({ page }) => {
    // Arrival runs on --ra, a registered number the stages read as --a: at rest it is 1, every stage's end.
    const read = () =>
      page.evaluate(() => {
        const all = (selector: string) => [...document.querySelectorAll(selector)];
        const square = (selector: string) => all(selector).every((element) => new DOMMatrix(getComputedStyle(element).transform).isIdentity);
        return {
          down: all(".resume__set, .resume__name, .resume__strand").map((element) => getComputedStyle(element).getPropertyValue("--ra").trim()),
          square: [".resume__set", ".resume__knot", ".resume__dates", ".resume__obj-in"].every(square),
          shown: all(".resume__set, .resume__side, .resume__dates, .resume__obj-in, .resume__ill").every((element) => getComputedStyle(element).opacity === "1"),
        };
      });
    await expectEndState(sheet(page), read, { down: ["1", "1", "1"], square: true, shown: true });
  });

  test("the resize check: the objects sit the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    // Layout: the objects' places, zoomed from the live components. ScrollAssembly's --a on the projects and the awards is
    // history (what has assembled stays whole), so it is not compared.
    const measure = () =>
      page.evaluate(() => ({
        objects: [...document.querySelectorAll<HTMLElement>(".resume__obj")].map((element) => {
          const box = element.getBoundingClientRect();
          return [Math.round(box.left), Math.round(box.top + window.scrollY), Math.round(box.width), Math.round(box.height)];
        }),
      }));
    const below = await page.locator(".resume__awards").evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 40);
    await expectStableUnderResize(page, measure, { at: Math.max(0, below) });
  });
});

test.describe("The Résumé arriving", () => {
  test.use({ reducedMotion: "no-preference" });

  test("is put down, its pen line drawn and its strand inked, then the passes drop on in order and everything comes to rest", async ({ page }) => {
    await page.goto("/resume");
    // On its own clock from the first frame: it moves by default.
    await expect.poll(() => runningIn(page.locator(".resume__desk"))).toContain("resume-arrive");
    await expect.poll(() => runningIn(page.locator(".resume__strand")), { timeout: 8_000 }).toEqual([]);
    await expect.poll(() => runningIn(page.locator(".resume__set"))).not.toContain("resume-arrive");
    for (const pass of await page.locator(".resume__rail--pass .resume__obj-in").all()) {
      await expect.poll(() => pass.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
    }
    await expect.poll(() => page.locator(".resume__name").evaluate((element) => getComputedStyle(element).getPropertyValue("--ra").trim())).toBe("1");
  });
});

test("Say hello is the only way in: the header and the opening do not link /resume", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`header a[href="/resume"], .opening a[href="/resume"]`)).toHaveCount(0);
});
