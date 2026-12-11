import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { projectIndex, projects } from "../src/content/projects";
import { caseStudies } from "../src/content/stretch/case-studies";
import { roleStorySlugs } from "../src/content/stretch/role-stories";
import { siteCopy, thingsIMake, workArchive } from "../src/content/stretch/site-copy";
import { renderedContrast } from "./support/rendered-contrast";
import { expectEndState } from "./support/reduced-motion";
import { expectStableUnderResize } from "./support/resize";

/*
 * The Work archive (DESIGN.md "The Work archive"; Take D 9, from docs/review/2026-12-07-archive/final/): the h1 and its
 * note, then every project on a timeline, newest year first. Each year is a tag threaded on one strand, an h2 with a tile
 * for each of its projects; each project is its picture with its name (h3), its own line and its type. A year's first
 * four show in full and the rest hang in rows from 1025 px. Filters appear only above ten projects. The three homepage
 * pictures are things-i-make.spec.ts's; the three new scenes, the strand and the tags are held here.
 */

const ordered = projectIndex(projects, []);
const timeline = (page: Page) => page.locator(".tl");
const entries = (page: Page) => page.locator(".tl .entry");
const names = (page: Page) => entries(page).locator(".plate__name").allTextContents();
const yearTags = (page: Page) => page.locator(".yr__tag").allTextContents();
/** The words a sighted visitor sees: the text the page draws, less what is only said (`.sr-only`). */
const shownText = (scope: Locator) =>
  scope.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!;
      if (parent.closest(".sr-only") || !parent.getClientRects().length || getComputedStyle(parent).visibility === "hidden") continue;
      words.push(node.textContent ?? "");
    }
    return words.join(" ").replace(/\s+/g, " ");
  });
const status = (page: Page) => page.locator(".arc > p[role=status]");
const filters = (page: Page) => page.getByRole("group", { name: workArchive.filtersLabel });
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const wide = (page: Page) => width(page) > 1024;
const hydrated = (control: Locator) => expect.poll(() => control.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
/** The strand once script has drawn it: its course, how much is inked, and its knots. */
const strand = (page: Page) =>
  page.evaluate(() => {
    const ink = document.querySelector<SVGPathElement>(".tl__ink")!;
    const length = Number(ink.getAttribute("pathLength") ?? 0);
    return {
      drawn: (ink.getAttribute("d") ?? "").length > 0,
      // `+ 0` reads -0 as 0.
      unInked: length ? Math.round((parseFloat(getComputedStyle(ink).strokeDashoffset) / length) * 100) / 100 + 0 : 1,
      knots: document.querySelectorAll(".tl__ties g").length,
      lit: document.querySelectorAll(".tl__ties g[data-lit]").length,
    };
  });

/**
 * The year-tag rule: tags alternate sides, each in a row of its own, so it never sits beside or over a picture, its own
 * year's or the one before. At 1025 px and over the first tag is left of the second; narrower, right of it.
 */
const expectTagRule = async (page: Page) => {
  const reading = await page.evaluate(() => {
    const box = (element: Element) => element.getBoundingClientRect();
    const pictures = [...document.querySelectorAll(".tl .plate__pic")].map(box);
    return [...document.querySelectorAll(".yr__card")].map((card) => {
      const tag = box(card);
      return { left: Math.round(tag.left), clear: pictures.every((picture) => picture.bottom <= tag.top || picture.top >= tag.bottom) };
    });
  });
  expect(reading.length).toBeGreaterThan(1);
  for (const [index, { clear }] of reading.entries()) expect(clear, `tag ${index + 1} is clear of every picture`).toBe(true);
  for (let index = 1; index < reading.length; index += 1) {
    const [before, after] = [reading[index - 1].left, reading[index].left];
    const firstOfPairLeft = wide(page) === (index % 2 === 1);
    expect(firstOfPairLeft ? before < after : before > after, `tags ${index} and ${index + 1} alternate sides`).toBe(true);
  }
};

test.describe("Work archive: the page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make");
  });

  test("an h1 with its note, then each year an h2 newest first, then its projects as h3s, newest first", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(workArchive.heading);
    await expect(page.locator(".arc-note")).toHaveText(workArchive.note);
    const years = [...new Set(ordered.map(({ year }) => year))];
    expect(await yearTags(page)).toEqual(years.map(String));
    await expect(page.locator(".yr").first()).toHaveAccessibleName(String(years[0]));
    expect(await names(page)).toEqual(ordered.map(({ name }) => name));
    await expect(entries(page).getByRole("heading", { level: 3 })).toHaveCount(ordered.length);
    for (const year of years) {
      const section = page.getByRole("region", { name: String(year), exact: true });
      await expect(section.locator(".plate__name")).toHaveText(ordered.filter((project) => project.year === year).map(({ name }) => name));
      await expect(section.locator(".yr__tiles i")).toHaveCount(ordered.filter((project) => project.year === year).length);
    }
    await page.goto("/");
    await expect(page.getByRole("link", { name: thingsIMake.allThings(ordered.length) })).toHaveAttribute("href", "/things-i-make");
  });

  test("each project shows its own full line and its type; the year is on its tag", async ({ page }) => {
    for (const project of ordered) {
      const plate = page.locator(`[id="${project.slug}"]`);
      await expect(plate.locator(".plate__line")).toHaveText(project.outcome);
      await expect(plate.locator(".plate__meta")).toHaveText(project.type);
    }
  });

  test("the three without a case study link to their code in a new tab; the three with one open it", async ({ page }) => {
    for (const project of ordered) {
      const link = page.locator(`[id="${project.slug}"] .plate__link`);
      if (project.links.caseStudy) {
        await expect(link).toHaveAttribute("href", project.links.caseStudy);
        continue;
      }
      await expect(link).toHaveAttribute("href", project.links.code!);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAccessibleName(`${workArchive.codeLink} ${siteCopy.newTab("GitHub")}`);
    }
  });

  test("each new scene is described by its screenshot's words, and its object is a button named for what it plays", async ({ page }) => {
    for (const slug of Object.keys(workArchive.replay) as (keyof typeof workArchive.replay)[]) {
      const project = projects.find((entry) => entry.slug === slug)!;
      const plate = page.locator(`[id="${slug}"]`);
      await expect(plate.getByRole("img", { name: project.screenshot!.alt })).toHaveCount(1);
      await expect(plate.getByRole("button", { name: workArchive.replay[slug] })).toBeVisible();
    }
  });

  test("Threshold's screenshots load at once, its answer first; the new scenes' wait", async ({ page }) => {
    const shots = page.locator("#threshold .plate__shot");
    for (const shot of await shots.all()) await expect(shot).toHaveAttribute("loading", "eager");
    await expect(page.locator("#threshold .plate__shot[src*='answer']")).toHaveAttribute("fetchpriority", "high");
    for (const slug of Object.keys(workArchive.replay)) await expect(page.locator(`[id="${slug}"] .crop img`).first()).toHaveAttribute("loading", "lazy");
  });

  test("has no filters at ten or fewer projects", async ({ page }) => {
    expect(projects.length).toBeLessThanOrEqual(workArchive.filtersAfter);
    await expect(filters(page)).toHaveCount(0);
  });

  test("the year tags alternate sides, each clear of every picture", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    await expectTagRule(page);
  });

  test("pictures alternate lanes; narrower than 1025 px the strand's lane is kept free beside each", async ({ page }) => {
    const lanes = await entries(page).evaluateAll((all) => all.map((entry) => entry.getAttribute("data-lane")));
    expect(lanes).toEqual(ordered.map((_, index) => (index % 2 ? "l" : "r")));
    if (wide(page)) return;
    for (const entry of await entries(page).all()) {
      const side = (await entry.getAttribute("data-lane")) === "l" ? "margin-left" : "margin-right";
      expect(parseFloat(await entry.locator(".plate__pic").evaluate((element, property) => getComputedStyle(element).getPropertyValue(property), side))).toBeGreaterThan(20);
    }
  });

  test("renders whole without script: every project, every tag lit", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.reload();
    await expect(entries(page)).toHaveCount(ordered.length);
    for (const plate of await entries(page).all()) await expect(plate).toBeVisible();
    for (const tile of await page.locator(".yr__tiles i").all()) await expect(tile).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("has no sideways scroll, nothing under 13 px, and passes axe", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    const sizes = await page.locator("main").evaluate((main) =>
      [...main.querySelectorAll("*")]
        .filter((node) => node.childElementCount === 0 && node.textContent?.trim() && !node.closest(".sr-only, [aria-hidden=true]") && node.getClientRects().length)
        .map((node) => parseFloat(getComputedStyle(node).fontSize)),
    );
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("shows the deck's words and only those: heading, note, names, lines, types, years and code links", async ({ page }) => {
    await page.evaluate(() => document.fonts.ready);
    const shown = await shownText(page.locator(".arc"));
    const expected = [
      workArchive.heading,
      workArchive.note,
      ...new Set(ordered.map(({ year }) => String(year))),
      ...ordered.flatMap(({ name, outcome, type }) => [name, outcome, type]),
      workArchive.codeLink,
    ];
    for (const words of expected) expect(shown, words).toContain(words);
    // The objects' names are said, not shown; with six projects there are no filters (their own test).
    for (const words of Object.values(workArchive.replay)) expect(shown).not.toContain(words);
    // The year left the meta line for its tag.
    for (const meta of await page.locator(".plate__meta").allTextContents()) expect(meta).not.toMatch(/\d{4}/);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text passes AA, and the strand's knots and tiles 3:1, on the rendered page (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const texts = await page.locator(".arc").innerText();
      const readings = (await renderedContrast(page)).filter((reading) => texts.includes(reading.text));
      for (const expected of [workArchive.note.slice(0, 20), "Threshold", "Home Secretary", "Risk Event Tracker", "Ask Professor Past", "2026", workArchive.codeLink]) {
        expect(readings.some((reading) => reading.text.includes(expected)), expected).toBe(true);
      }
      expect(readings.filter((reading) => reading.median < reading.needs || reading.worst < reading.needs)).toEqual([]);
      await expect.poll(async () => (await strand(page)).lit).toBe(ordered.length);
      const marks = await page.evaluate(() => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const rgb = (colour: string) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = colour;
          canvas.fillRect(0, 0, 1, 1);
          return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const luminance = (colour: string) => {
          const [r, g, b] = rgb(colour).map((value) => {
            const channel = value / 255;
            return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ratio = (a: string, b: string) => {
          const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
          return (x + 0.05) / (y + 0.05);
        };
        const page_ = getComputedStyle(document.body).backgroundColor;
        return [
          ...[...document.querySelectorAll(".tl__ties circle")].map((knot) => ({ what: `knot ${knot.parentElement!.getAttribute("class")}`, ratio: ratio(getComputedStyle(knot).fill, page_) })),
          ...[...document.querySelectorAll(".yr__tiles i")].map((tile) => ({ what: `tile ${tile.className}`, ratio: ratio(getComputedStyle(tile).boxShadow.match(/rgba?\([^)]*\)/)![0], page_) })),
        ];
      });
      expect(marks.filter(({ ratio }) => ratio < 3)).toEqual([]);
    });
  }
});

test.describe("Work archive with reduced motion", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/things-i-make");
  });

  test("the strand is drawn whole and inked, every knot and tag lit, from the first frame", async ({ page }) => {
    await expectEndState(page.locator(".tl__line"), () => strand(page), { drawn: true, unInked: 0, knots: ordered.length, lit: ordered.length });
    await expect(timeline(page)).not.toHaveAttribute("data-reading");
    await expect(page.locator(".yr__head:not([data-lit])")).toHaveCount(0);
  });

  const ends = {
    "home-secretary": { ".hs-board": "1", ".hs-form": "1", ".hs-card": "1", ".hs-pin": "1", ".hs-ring": "0", ".hs-sync": "0" },
    "risk-event-tracker": { ".ret-req": "1", ".ret-rack": "1", ".ret-201": "1", ".ret-env": "0" },
    "ask-professor-past": { ".apl-q": "1", ".apl-a": "1", ".apl-quill": "1", ".apl-well": "1" },
  } as const;
  for (const [slug, parts] of Object.entries(ends)) {
    test(`${slug}'s scene shows its end, and pressing its object leaves it so`, async ({ page }) => {
      const picture = page.locator(`[id="${slug}"] .plate__pic`);
      const read = () =>
        picture.evaluate((element, selectors) => [Object.fromEntries(selectors.map((selector) => [selector, getComputedStyle(element.querySelector(selector)!).opacity])), getComputedStyle(element).clipPath, getComputedStyle(element).filter], Object.keys(parts));
      const end = [parts, "none", "none"];
      await expectEndState(picture, read, end);
      const object = picture.locator(".sc-obj");
      await hydrated(object);
      await object.click();
      await expect(picture).not.toHaveAttribute("data-sent");
      await expect.poll(read).toEqual(end);
    });
  }
});

test.describe("Work archive with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the strand inks down as the page is read, lighting knots and tags as it reaches them", async ({ page }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    await page.goto("/things-i-make");
    await expect(timeline(page)).toHaveAttribute("data-reading", "");
    // At the top of the page the ink stops well short of the foot, and some knots wait for it.
    await expect
      .poll(async () => {
        const { drawn, unInked, lit } = await strand(page);
        return drawn && unInked > 0.2 && lit < ordered.length;
      })
      .toBe(true);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect.poll(async () => (await strand(page)).unInked).toBe(0);
    await expect.poll(async () => (await strand(page)).lit).toBe(ordered.length);
    await expect(page.locator(".yr__head[data-swung]")).toHaveCount(await page.locator(".yr").count());
  });

  test("a new scene's object plays it again and it ends whole", async ({ page }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    await page.goto("/things-i-make");
    const picture = page.locator("#risk-event-tracker .plate__pic");
    const object = picture.locator(".sc-obj");
    await object.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await hydrated(object);
    // A press finishes the scene's assembly before it plays it again, wherever the scroll had it.
    await object.click();
    await expect(picture).toHaveAttribute("data-asm-state", "whole");
    await expect(picture).toHaveAttribute("data-sent", "");
    await expect(picture).not.toHaveAttribute("data-sent", "", { timeout: 5_000 });
    expect(await picture.evaluate((element) => parseFloat(getComputedStyle(element).getPropertyValue("--a")))).toBe(1);
    await expect(picture.locator(".ret-201")).toHaveCSS("opacity", "1");
  });
});

test.describe("Work archive under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the strand's course, knots and stitches read the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/things-i-make");
    await page.evaluate(() => document.fonts.ready);
    const at = await page.locator(".yr").nth(1).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      page.evaluate(() => {
        const round = (value: string | null) => Math.round(Number(value));
        return {
          length: round(document.querySelector(".tl__ink")!.getAttribute("pathLength")),
          knots: [...document.querySelectorAll(".tl__ties circle")].map((knot) => [round(knot.getAttribute("cx")), round(knot.getAttribute("cy"))]),
          stitches: [...document.querySelectorAll(".tl__ties line")].map((line) => [round(line.getAttribute("x2")), round(line.getAttribute("y2"))]),
          end: round(document.querySelector(".tl__end")!.getAttribute("cy")),
        };
      });
    await expectStableUnderResize(page, measure, { at });
  });
});

test.describe("Work archive: the layout test (fixtures)", () => {
  test("ten projects have no filters and eleven have them", async ({ page }) => {
    await page.goto(`/fixtures/work-archive?count=${workArchive.filtersAfter}`);
    await expect(entries(page)).toHaveCount(workArchive.filtersAfter);
    await expect(filters(page)).toHaveCount(0);
    await page.goto(`/fixtures/work-archive?count=${workArchive.filtersAfter + 1}`);
    await expect(entries(page)).toHaveCount(workArchive.filtersAfter + 1);
    await expect(filters(page)).toBeVisible();
  });

  test("fourteen over four years: busy years show four in full and hang the rest in a row, and the tag rule holds", async ({ page }) => {
    await page.goto("/fixtures/work-archive");
    await page.evaluate(() => document.fonts.ready);
    expect(await yearTags(page)).toEqual(["2026", "2025", "2024", "2023"]);
    const shape = await page.locator(".yr").evaluateAll((years) => years.map((year) => [year.querySelectorAll(":scope > .entry").length, [...year.querySelectorAll(":scope > .yr__row")].map((row) => row.children.length)]));
    expect(shape).toEqual([[4, [2]], [4, []], [3, []], [1, []]]);
    await expectTagRule(page);
    const row = page.locator(".yr__row").first().locator(".entry");
    const [first, second] = await row.evaluateAll((all) => all.map((entry) => entry.getBoundingClientRect().toJSON() as DOMRect));
    // Wide, a row hangs across the page; narrower, its projects fall back into the lanes, one under another.
    if (wide(page)) expect(second.left).toBeGreaterThanOrEqual(first.right);
    else expect(second.top).toBeGreaterThanOrEqual(first.bottom);
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
  });

  test("the filters are outline pills; each keeps the timeline, and a year with nothing left leaves", async ({ page }) => {
    await page.goto("/fixtures/work-archive");
    await expect(filters(page).getByRole("button")).toHaveText(workArchive.filters.map(({ label }) => label));
    await expect(filters(page).getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true");
    for (const button of await filters(page).getByRole("button").all()) {
      await expect(button).toHaveClass(/pill--outline/);
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await hydrated(filters(page).getByRole("button").first());
    for (const [label, count, years] of [
      ["Products", 7, ["2026", "2025", "2024"]],
      ["Systems", 5, ["2026", "2025", "2024", "2023"]],
      ["Experiments", 2, ["2026", "2025"]],
    ] as const) {
      await filters(page).getByRole("button", { name: label, exact: true }).click();
      await expect(filters(page).getByRole("button", { name: label, exact: true })).toHaveAttribute("aria-pressed", "true");
      await expect(entries(page)).toHaveCount(count);
      await expect.poll(() => yearTags(page)).toEqual([...years]);
      await expect.poll(async () => (await strand(page)).knots).toBe(count);
      await expect(status(page)).toHaveText(workArchive.count(count));
    }
    await filters(page).getByRole("button", { name: "All", exact: true }).click();
    await expect(entries(page)).toHaveCount(14);
    expect(await noOverflow(page)).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("Things I make: moved from /work", () => {
  // The three case studies that were published at /work/<slug>. Frozen: a later one never lived there.
  const legacySlugs = ["threshold", "argus-risk", "flowtime"];
  const moved = [["/work", "/things-i-make"], ...legacySlugs.map((slug) => [`/work/${slug}`, `/things-i-make/${slug}`])];

  test("the archive and each case study redirect permanently, one path at a time", async ({ request }) => {
    for (const [from, to] of moved) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status(), `${from} is a permanent redirect`).toBe(308);
      expect(new URL(response.headers().location, "http://localhost").pathname, `${from} goes to ${to}`).toBe(to);
    }
  });

  test("nothing else under /work/ moves: screenshots stay put and other paths are not redirected", async ({ request }) => {
    const image = await request.get(projects[0].screenshot!.src, { maxRedirects: 0 });
    expect(image.status(), "a screenshot is still served from its published address").toBe(200);
    // Role stories live under /work/, so nothing else there may be sent anywhere.
    for (const path of ["/work/bnp-paribas", "/work/ask-professor-past"]) {
      const other = await request.get(path, { maxRedirects: 0 });
      expect(other.status(), `${path} is not redirected`).not.toBe(308);
    }
  });

  test("the archive and case studies use /things-i-make for their canonical and Open Graph URLs", async ({ page }) => {
    for (const path of ["/things-i-make", "/things-i-make/threshold"]) {
      await page.goto(path);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}$`));
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", new RegExp(`${path}$`));
    }
    await page.goto("/things-i-make");
    await expect(page).toHaveTitle(/^Things I make · Elias Bennett$/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", workArchive.description);
  });

  test("the sitemap lists home, the archive, the case studies at their new paths, the Role stories and the Résumé, and no moved /work paths", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
    const expected = ["/", "/things-i-make", ...Object.keys(caseStudies).map((slug) => `/things-i-make/${slug}`), ...roleStorySlugs.map((slug) => `/work/${slug}`), "/resume"];
    expect(paths.sort()).toEqual(expected.sort());
  });
});
