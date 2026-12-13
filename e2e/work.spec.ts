import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SIM, simulate, statsOf } from "../src/components/site/simulation-model";
import { findKeys, finds, foundLine, objectName, receiptCopy } from "../src/content/stretch/finds";
import { roleStories } from "../src/content/stretch/role-stories";
import { simulationCopy } from "../src/content/stretch/simulation-copy";
import { passRecords } from "../src/content/stretch/staff-pass";
import { workObjects } from "../src/content/stretch/work-picture-facts";
import { storyLink, workPictures } from "../src/content/stretch/work-pictures";
import { expectMarksShow } from "./support/forced-colors";
import { expectEndState } from "./support/reduced-motion";
import { renderedContrast } from "./support/rendered-contrast";
import { expectStableUnderResize } from "./support/resize";

/*
 * Work (docs/design/DESIGN.md "The homepage, in order" 3, "Pictures", "Finds"; Take D 4): three pictures in a staggered
 * gallery, BNP Paribas's running its pricing engine, each with an object that turns it to a drawn back and is found the
 * first time; and the visit's receipt above Say hello, which reads the same state as the pass. Loaded with reduced
 * motion (the config's default) unless a test says otherwise.
 */

const slugs = ["bnp-paribas", "joveen", "optegra"] as const;
const work = (page: Page) => page.locator("section#work");
const plate = (page: Page, slug: (typeof slugs)[number]) => work(page).locator(`article#${slug}`);
const handle = (page: Page, slug: (typeof slugs)[number], open = false) => plate(page, slug).getByRole("button", { name: objectName(workObjects[slug].subject, open), exact: true });
const receipt = (page: Page) => page.locator(".receipt");
const squash = (text: string) => text.replace(/\s+/g, " ").trim();
const width = (page: Page) => page.viewportSize()?.width ?? 0;
/** Again's first run: the next seed on from the opening's, a thousand walks. */
const NEXT_SEED = 7919;
/** Each object answers a press only once React has attached its handler. */
const hydrated = async (page: Page) => {
  for (const slug of slugs) {
    await expect.poll(() => handle(page, slug).evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps$")))).toBe(true);
  }
};
/** Every picture turned to its back, each back's drawing loaded and shown. */
const openAll = async (page: Page) => {
  for (const slug of slugs) {
    await handle(page, slug).click();
    await expect(plate(page, slug).locator(".under .ud").first()).toBeVisible();
  }
};
const { optegra: optegraPicture } = workPictures;

test.describe("Work's pictures", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
  });

  test("a heading and no subheading, then the three pictures in order, each with its name, role and dates, figures and story link", async ({ page }) => {
    await expect(work(page).getByRole("heading", { level: 2 })).toHaveText(workPictures.heading);
    await expect(work(page).locator(".section__note")).toHaveCount(0);
    await expect(work(page).locator("article.plate")).toHaveCount(3);
    expect(await work(page).locator("article.plate").evaluateAll((all) => all.map((element) => element.id))).toEqual([...slugs]);
    for (const slug of slugs) {
      const { role, dates } = roleStories[slug];
      await expect(plate(page, slug).getByRole("heading", { level: 3 })).toHaveText(passRecords[slug].short);
      await expect(plate(page, slug).locator(".plate__meta")).toHaveText(`${role} · ${dates}`);
      const link = plate(page, slug).locator("a.plate__link");
      await expect(link).toHaveText(storyLink(passRecords[slug].short));
      await expect(link).toHaveAttribute("href", `/work/${slug}`);
    }
    const { bnp, joveen, optegra } = workPictures;
    await expect(plate(page, "bnp-paribas").locator(".plate__line")).toHaveText(`${bnp.figure.value} ${bnp.figure.label}`);
    for (const comparison of bnp.comparisons) {
      await expect(plate(page, "bnp-paribas").getByRole("img", { name: comparison.description, exact: true })).toHaveCount(1);
    }
    const lap = plate(page, "joveen").getByRole("img", { name: joveen.latency.description, exact: true });
    expect(squash(await lap.innerText())).toBe(squash(`${joveen.latency.title} ${joveen.latency.before.name} ${joveen.latency.before.value} ${joveen.latency.after.name} ${joveen.latency.after.value}`));
    await expect(plate(page, "joveen").getByRole("img", { name: joveen.filmstrip.description, exact: true })).toContainText(joveen.filmstrip.value);
    const iris = plate(page, "optegra").getByRole("img", { name: optegra.vitals.description, exact: true });
    // The Optegra figure reads "Core Web Vitals pass rate · Before 62% · After 88%" (S4).
    expect(squash(await iris.innerText())).toBe("Core Web Vitals pass rate Before 62% After 88%");
  });

  test("the gallery staggers: from 1025 px BNP Paribas's and Optegra's pictures sit left of their words and Joveen's right; narrower, each picture sits over its words", async ({ page }) => {
    const boxes = (slug: (typeof slugs)[number]) => Promise.all([plate(page, slug).locator(".plate__pic").boundingBox(), plate(page, slug).locator(".plate__text").boundingBox()]);
    for (const slug of slugs) {
      const [picture, text] = await boxes(slug);
      if (width(page) >= 1025) {
        if (slug === "joveen") expect(picture!.x, slug).toBeGreaterThanOrEqual(text!.x + text!.width - 1);
        else expect(text!.x, slug).toBeGreaterThanOrEqual(picture!.x + picture!.width - 1);
      } else {
        expect(text!.y + text!.height, slug).toBeGreaterThan(picture!.y + picture!.height);
      }
    }
  });

  test("no picture says instant rollback", async ({ page }) => {
    expect(await page.locator("body").innerText()).not.toMatch(/instant rollback/i);
  });

  test("the BNP Paribas engine shows its thousand with the readout in live units; Run again runs a new set, settles and says so once", async ({ page }) => {
    const picture = plate(page, "bnp-paribas");
    const values = picture.locator(".readout dd");
    await expect(picture.locator(".readout dt")).toHaveText([simulationCopy.paths, simulationCopy.price, simulationCopy.spread]);
    const opening = statsOf(simulate(SIM.seed, 1000), 1000);
    await expect(values).toHaveText(["1,000", simulationCopy.formatPrice(opening.change), simulationCopy.formatSpread(opening.spread)]);
    await expect(picture.getByRole("img", { name: workPictures.bnp.simulation.description, exact: true })).toHaveCount(1);
    await expect(picture.locator(".readout-mark")).toHaveText(workPictures.bnp.simulation.mark);
    const live = picture.locator("[aria-live='polite']");
    // The scroll and the load say nothing.
    await expect(live).toHaveText("");
    await expect(receipt(page).locator(".receipt__part").first()).toHaveText(receiptCopy.paths("1,000"));

    await picture.getByRole("button", { name: simulationCopy.again, exact: true }).click();
    const next = statsOf(simulate((SIM.seed + NEXT_SEED) >>> 0, 1000), 1000);
    await expect(live).toHaveText(simulationCopy.settled("1,000", next.change, next.spread));
    await expect(values).toHaveText(["1,000", simulationCopy.formatPrice(next.change), simulationCopy.formatSpread(next.spread)]);
    await expect(receipt(page).locator(".receipt__part").first()).toHaveText(receiptCopy.paths("2,000"));
  });

  test("each object is a 44 px button named for its picture, and turns it from the keyboard: Enter shows the back and finds it once, Escape turns it back to the object", async ({ page }) => {
    const found = receipt(page).locator(".receipt__found");
    await expect(found).toHaveText(receiptCopy.found(0));
    for (const [index, slug] of slugs.entries()) {
      const object = handle(page, slug);
      const box = (await object.boundingBox())!;
      expect(Math.min(box.width, box.height), slug).toBeGreaterThanOrEqual(44);
      await expect(object).toHaveAttribute("aria-expanded", "false");
      await object.focus();
      await page.keyboard.press("Enter");
      const turned = handle(page, slug, true);
      await expect(turned).toHaveAttribute("aria-expanded", "true");
      await expect(turned).toBeFocused();
      const name = finds.find(({ key }) => key === workObjects[slug].find)!.name;
      await expect(plate(page, slug).locator(".plate__pic [role='status']")).toHaveText(foundLine(name, index + 1));
      // The back is shown and drawn; the front is out of reach while it is.
      const back = plate(page, slug).locator(".under");
      await expect(back).toBeVisible();
      await expect(back.locator(".under__h")).toHaveText(workPictures[slug === "bnp-paribas" ? "bnp" : slug].back.heading);
      await expect(plate(page, slug).locator(".turn__front")).toHaveAttribute("inert", "");
      await expect(found).toHaveText(receiptCopy.found(index + 1));
      await page.keyboard.press("Escape");
      await expect(object).toHaveAttribute("aria-expanded", "false");
      await expect(object).toBeFocused();
      await expect(back).toBeHidden();
      await expect(plate(page, slug).locator(".turn__front")).not.toHaveAttribute("inert", "");
    }
    // Found once: turned again, nothing more is said or counted.
    await handle(page, "joveen").click();
    await expect(plate(page, "joveen").locator(".plate__pic [role='status']")).toHaveText(foundLine("stopwatch", 2));
    await expect(found).toHaveText(receiptCopy.found(3));
  });

  test("each back is described, Optegra's prints its figures, the labels show over 720 px, and a press on the back turns it back", async ({ page }) => {
    await openAll(page);
    for (const slug of slugs) {
      const back = workPictures[slug === "bnp-paribas" ? "bnp" : slug].back;
      await expect(plate(page, slug).locator(".under").getByRole("img", { name: back.description, exact: true }), slug).toHaveCount(1);
      if (slug !== "joveen") await expect(plate(page, slug).locator(".under dl"), slug).toBeVisible({ visible: width(page) > 720 });
    }
    const back = plate(page, "optegra").locator(".under");
    const { passing, changes } = optegraPicture.back;
    // "Core Web Vitals passing {88%}", and the two changes, −30% and +15% (D5).
    expect(squash(await back.locator(".ud-opt").innerText())).toBe(squash(`${passing.value} ${passing.label} ${changes.map(({ what, value }) => `${what} ${value}`).join(" ")}`));
    await back.click();
    await expect(handle(page, "optegra")).toHaveAttribute("aria-expanded", "false");
    await expect(back).toBeHidden();
  });

  test("the visit's set is one state: the receipt, the pass's back and its sockets agree, and they carry across a reload", async ({ page }) => {
    await handle(page, "bnp-paribas").click();
    await handle(page, "optegra").click();
    const pass = page.locator(".opening .pass").first();
    await expect(pass).toHaveAccessibleDescription(/, 2 found\.$/);
    const sockets = receipt(page).locator(".sockets i");
    await expect(sockets).toHaveCount(findKeys.length);
    await expect(sockets.and(page.locator("[data-on]"))).toHaveCount(2);
    await page.reload();
    await hydrated(page);
    await expect(receipt(page).locator(".receipt__found")).toHaveText(receiptCopy.found(2));
    await expect(pass).toHaveAccessibleDescription(/, 2 found\.$/);
    expect(await sockets.evaluateAll((all) => all.map((socket) => socket.hasAttribute("data-on")))).toEqual(findKeys.map((key) => key === "chip" || key === "eye"));
    // Already found, so the object says nothing this visit.
    await handle(page, "bnp-paribas").click();
    await expect(handle(page, "bnp-paribas", true)).toHaveAttribute("aria-expanded", "true");
    await expect(plate(page, "bnp-paribas").locator(".plate__pic [role='status']")).toHaveText("");
    // And across pages: the Role story's pass reads the same set.
    await page.goto("/work/bnp-paribas");
    await expect(page.locator(".pass").first()).toHaveAccessibleDescription(/, 2 found\.$/);
  });

  test("with all seven found the receipt strings them on a thread and the pass wears them as pins", async ({ page }) => {
    await page.evaluate((found) => sessionStorage.setItem("eb-visit", JSON.stringify({ found, paths: 0, flags: 0 })), [...findKeys]);
    await page.reload();
    await expect(receipt(page).locator(".receipt__found")).toHaveText(receiptCopy.found(7));
    await expect(receipt(page).locator(".receipt__found")).toHaveAttribute("data-all", "true");
    await expect(page.locator(".opening .pass__pins i")).toHaveCount(findKeys.length);
  });

  test("New seed runs the engine again and counts its walks", async ({ page }) => {
    const paths = receipt(page).locator(".receipt__part").first();
    await expect(paths).toHaveText(receiptCopy.paths("1,000"));
    await receipt(page).getByRole("button", { name: receiptCopy.seed, exact: true }).click();
    await expect(paths).toHaveText(receiptCopy.paths("2,000"));
    const next = statsOf(simulate((SIM.seed + NEXT_SEED) >>> 0, 1000), 1000);
    await expect(plate(page, "bnp-paribas").locator("[aria-live='polite']")).toHaveText(simulationCopy.settled("1,000", next.change, next.spread));
  });

  test("the receipt keeps the visit's count above Say hello", async ({ page }) => {
    const line = receipt(page);
    await expect(line).toHaveCount(1);
    expect(await line.evaluate((element) => element.nextElementSibling?.id)).toBe("say-hello");
    await expect(line.locator(".receipt__part")).toHaveText([receiptCopy.paths("1,000"), receiptCopy.found(0), receiptCopy.flags("0"), receiptCopy.seed]);
  });

  test("no text in Work or the receipt is under 13 px, a back's included, and nothing scrolls sideways", async ({ page }) => {
    await openAll(page);
    const small = await page.locator("section#work, .receipt").evaluateAll((roots) =>
      roots.flatMap((root) =>
        [...root.querySelectorAll<HTMLElement>("*")]
          .filter((element) => [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) && !element.closest(".sr-only"))
          .filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible")
          .map((element) => [element.textContent!.trim().slice(0, 30), parseFloat(getComputedStyle(element).fontSize)] as const)
          .filter(([, size]) => size < 13),
      ),
    );
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  test("has no axe violations with the pictures as they load and with every back open", async ({ page }) => {
    const axe = () => new AxeBuilder({ page }).include("section#work").include(".receipt").analyze();
    expect((await axe()).violations).toEqual([]);
    await openAll(page);
    expect((await axe()).violations).toEqual([]);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`every text in Work, its backs and the receipt passes AA (${scheme})`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Measured in Chromium");
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.reload();
      await hydrated(page);
      await page.evaluate(() => document.fonts.ready);
      // Figures are drawn for sight and hidden from assistive technology, which the measure skips, so they are measured shown.
      await page.evaluate(() => document.querySelectorAll("#work [aria-hidden='true'], .receipt [aria-hidden='true']").forEach((element) => element.removeAttribute("aria-hidden")));
      const fronts = (await page.locator("section#work, .receipt").evaluateAll((elements) => elements.map((element) => (element as HTMLElement).innerText))).join("\n");
      const failing = (readings: Awaited<ReturnType<typeof renderedContrast>>, texts: string) => readings.filter((reading) => texts.includes(reading.text) && (reading.median < reading.needs || reading.worst < reading.needs));
      expect(failing(await renderedContrast(page), fronts)).toEqual([]);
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

test.describe("Work's pictures with reduced motion", () => {
  test("each picture, object and back shows its end state from the first frame and keeps it", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    for (const slug of slugs) {
      const picture = plate(page, slug).locator(".plate__pic");
      await expectEndState(
        picture,
        // With reduced motion nothing is written: no assembly state, and the stylesheets read the end.
        () => picture.evaluate((element) => [element.getAttribute("data-asm-state"), getComputedStyle(element).opacity]),
        [null, "1"],
      );
      await handle(page, slug).click();
      // Turned, it is round at once, with its drawing at its end.
      await expect(picture).toHaveAttribute("data-shown", "");
      await expectEndState(picture, () => picture.evaluate((element) => [getComputedStyle(element).getPropertyValue("--rv").trim(), element.hasAttribute("data-open")]), ["1.000", true]);
      // The picture's name steps aside at once, and Run again keeps its place when pressed.
      await expect(plate(page, slug).locator(".plate__name")).toHaveCSS("transition-duration", "0s");
      await page.keyboard.press("Escape");
      await expect(picture).not.toHaveAttribute("data-open", "");
    }
  });
});

test.describe("Work's pictures in forced colours", () => {
  test.use({ forcedColors: "active", reducedMotion: "reduce" });

  test.beforeEach(({ browserName }) => {
    test.skip(browserName !== "chromium", "Forced-colours emulation is held on Chromium");
  });

  test("the pictures keep their edge and drawing, the figures and backs their data, the objects their own colours, and the receipt its sockets", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await openAll(page);
    const colours = await expectMarksShow(page, {
      picture: { selector: "#work .plate__pic", property: "border-top-color" },
      object: { selector: "#work .handle", property: "border-top-color" },
      engine: { selector: "#bnp-paribas canvas", property: "color" },
      crossed: { selector: "#work .cal > i.is-x", property: "background-color" },
      tick: { selector: "#work .clock line.is-on", property: "stroke" },
      frame: { selector: "#joveen .jt__f:not(.is-saved)", property: "outline-color" },
      was: { selector: "#optegra .iris line.is-was", property: "stroke" },
      gain: { selector: "#optegra .iris line.is-gain", property: "stroke" },
      back: { selector: "#optegra .under", property: "color" },
      square: { selector: "#optegra .ud-opt__grid i.is-gain", property: "background-color" },
      change: { selector: "#optegra .ud-opt__bar i", property: "background-color" },
      module: { selector: "#joveen .ud-jov__mods i", property: "background-color" },
      cell: { selector: "#bnp-paribas .ud-bnp__engine i", property: "background-color" },
      socket: { selector: ".receipt .sockets i", property: "border-top-color" },
    });
    // Before and after stay apart.
    expect(colours.was[0]).not.toBe(colours.gain[0]);
    // The bars' own numbers read in the text colour on a pill of the page's.
    for (const label of await page.locator("#work :is(.ud-lat, .ud-opt__bar) b").all()) {
      const [color, background] = await label.evaluate((element) => [getComputedStyle(element).color, getComputedStyle(element).backgroundColor]);
      expect(color).toBe(colours.back[0]);
      expect(background).not.toBe(color);
    }
    for (const object of await page.locator("#work .handle__obj").all()) await expect(object).toHaveCSS("forced-color-adjust", "none");
  });
});

test.describe("Work's pictures under resizing", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the engine's canvas and the pictures read the same after 25 height changes as on a fresh load", async ({ page, browserName }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    if (browserName === "webkit") test.slow();
    await page.goto("/");
    const at = await work(page).evaluate((element) => Math.round(element.getBoundingClientRect().top + window.scrollY));
    const measure = () =>
      page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>("#bnp-paribas canvas")!;
        const box = canvas.getBoundingClientRect();
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        return {
          canvas: [canvas.width, canvas.height, Math.round(Math.round(box.width) * ratio), Math.round(Math.round(box.height) * ratio)],
          pictures: [...document.querySelectorAll("#work .plate__pic")].map((element) => {
            const rect = element.getBoundingClientRect();
            return [Math.round(rect.width), Math.round(rect.height)];
          }),
        };
      });
    await expectStableUnderResize(page, measure, { at });
  });
});

test.describe("BNP Paribas's engine with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("reduced motion switched on mid-scroll settles the engine at its thousand, and Run again keeps it there", async ({ page }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    await page.goto("/");
    await hydrated(page);
    const picture = plate(page, "bnp-paribas");
    const paths = picture.locator(".readout dd").first();
    const end = await picture.evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY + window.innerHeight);
    let shown = 0;
    for (let top = 0; top <= end && !(shown > 10 && shown < 1000); top += 60) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      shown = Number((await paths.innerText()).replace(/,/g, ""));
    }
    expect(shown, "part of the way through").toBeGreaterThan(10);
    expect(shown, "part of the way through").toBeLessThan(1000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(paths).toHaveText("1,000");
    await expect(receipt(page).locator(".receipt__part").first()).toHaveText(receiptCopy.paths("1,000"));
    await picture.getByRole("button", { name: simulationCopy.again, exact: true }).click();
    await expect(paths).toHaveText("1,000");
    await expect(receipt(page).locator(".receipt__part").first()).toHaveText(receiptCopy.paths("2,000"));
  });

  test("scrolling through the picture runs ten, a hundred, then a thousand paths, and says nothing", async ({ page }, info) => {
    test.skip(!/-(390|1440)-light$/.test(info.project.name), "Phone and desktop widths");
    await page.goto("/");
    await hydrated(page);
    const picture = plate(page, "bnp-paribas");
    const paths = picture.locator(".readout dd").first();
    const live = picture.locator("[aria-live='polite']");
    const end = await picture.evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY + window.innerHeight);
    const seen: number[] = [];
    for (let top = 0; top <= end; top += 120) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      seen.push(Number((await paths.innerText()).replace(/,/g, "")));
    }
    await expect(paths).toHaveText("1,000");
    expect(seen.some((count) => count <= 10), "ten or fewer").toBe(true);
    expect(seen.some((count) => count > 10 && count <= 100), "tens").toBe(true);
    expect(seen.some((count) => count > 100 && count < 1000), "hundreds").toBe(true);
    await expect(live).toHaveText("");
  });
});
