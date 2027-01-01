import { expect, test } from "@playwright/test";
import { atRest, casePages, crowdedText, mismatchedParts, pages, rolePages, sideClips, slantedText, spoiltText, strayEdges, typedDots } from "./support/page-craft";
import { isPhone } from "./support/phone";

/*
 * The close inspection of 24 December 2026 found 49 small faults, most of them a few habits repeated from page to page.
 * These hold every page, not named parts of named pages, to what it found, so a new page or object is read as well.
 * What they cannot see is in docs/runbooks/close-inspection.md, which is walked by eye before a visual change is published.
 */

/** The rules do not turn on the theme, so one scheme reads them, at a phone's width and a laptop's. */
test.beforeEach(({ page, colorScheme }) => {
  const width = page.viewportSize()?.width;
  test.skip(colorScheme !== "light" || (width !== 390 && width !== 1440), "Read at 390 and 1440, in light");
});

for (const route of pages) {
  test.describe(route, () => {
    test.beforeEach(async ({ page }) => {
      test.slow(); // It reads the page at rest from top to foot first.
      await atRest(page, route);
    });

    test("nothing but the screen's edge cuts off what passes it", async ({ page }) => {
      await expect.poll(() => sideClips(page)).toEqual([]);
    });

    test("the page never slides sideways", async ({ page }) => {
      await page.evaluate(() => window.scrollTo({ left: 500, top: window.scrollY, behavior: "instant" }));
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    });

    test("every word shows whole, clear of other words", async ({ page }) => {
      await expect.poll(() => spoiltText(page)).toEqual([]);
    });

    test("words keep clear of the object beside them", async ({ page }) => {
      await expect.poll(() => crowdedText(page, route)).toEqual([]);
    });

    test("buttons, boxes and thumbnails share one size and one corner", async ({ page }) => {
      await expect.poll(() => mismatchedParts(page)).toEqual([]);
    });

    test("headings and paragraphs share their edges", async ({ page }) => {
      await expect.poll(() => strayEdges(page)).toEqual([]);
    });

    test("nothing is set in italics", async ({ page }) => {
      await expect.poll(() => slantedText(page)).toEqual([]);
    });
  });
}

test.describe("The same part is the same on every page", () => {
  for (const route of [...rolePages, ...casePages]) {
    test(`${route} has the one back link`, async ({ page }) => {
      await page.goto(route);
      const link = page.locator(".story-back:visible").first();
      await expect(link).toHaveCSS("font-size", isPhone(page) ? "15px" : "16px");
      // The pen underline: a drawn mark under the words, not a rule.
      await expect.poll(() => link.evaluate((element) => getComputedStyle(element, "::after").maskImage)).toContain("svg");
    });
  }

  for (const route of [...rolePages.filter((page) => page !== "/work/optegra"), ...casePages]) {
    test(`${route} ends with a next panel`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("main a.panel")).toHaveCount(1);
    });
  }

  for (const route of ["/things-i-make/threshold", "/things-i-make/flowtime"]) {
    test(`${route}'s opening buttons stand on one line`, async ({ page }) => {
      await page.goto(route);
      const buttons = page.locator(".case-open__act");
      await expect(buttons).toHaveCount(2);
      await expect.poll(() => buttons.evaluateAll((all) => new Set(all.map((element) => Math.round(element.getBoundingClientRect().top))).size)).toBe(1);
    });
  }

  for (const route of ["/", "/things-i-make", "/things-i-make/threshold"]) {
    test(`Threshold's five sizes stand on one line on ${route}`, async ({ page }) => {
      await page.goto(route);
      const sizes = page.locator(".ja__type");
      await expect(sizes).toHaveCount(5);
      await expect.poll(() => sizes.evaluateAll((all) => new Set(all.map((element) => Math.round(element.getBoundingClientRect().top))).size)).toBe(1);
    });
  }

  test("the opening line has both its pen strokes", async ({ page }) => {
    await page.goto("/");
    for (const phrase of [".opening__employer", ".opening__own"]) {
      await expect
        .poll(() =>
          page.locator(phrase).evaluate((element) =>
            ["::before", "::after"].some((mark) => {
              const { content, maskImage } = getComputedStyle(element, mark);
              return content !== "none" && maskImage.includes("svg");
            }),
          ),
        )
        .toBe(true);
    }
  });

  test("the visitor's pass keeps its room above the footer", async ({ page }) => {
    await atRest(page, "/");
    // The pass's code comes after the page.
    const card = page.locator(".guest .pass__card").first();
    await expect(card).toBeAttached();
    const gap = () => card.evaluate((element) => document.querySelector(".site-foot")!.getBoundingClientRect().top - element.getBoundingClientRect().bottom);
    await expect.poll(gap).toBeGreaterThanOrEqual(24);
  });
});

/* The parts that are drawn once and used on every page: what each looks like is read on all of them, so a second version fails. */
for (const route of pages) {
  test(`${route}'s links, facts and foot are the site's own`, async ({ page }) => {
    await page.goto(route);

    // Links that lead on, 16 px (15 on a phone) with the stroke of a pen under them.
    const size = isPhone(page) ? "15px" : "16px";
    const links = page.locator("main :is(.story-back, .plate__link, .things__all):visible");
    await expect
      .poll(() =>
        links.evaluateAll((all, size) => all.filter((link) => getComputedStyle(link).fontSize !== size || !getComputedStyle(link, "::after").maskImage.includes("svg")).map((link) => link.textContent), size),
      )
      .toEqual([]);

    // Facts on one line are DotLine's, whose dot goes with the line break; a dot typed between words is left behind by it.
    await expect.poll(() => typedDots(page)).toEqual([]);

    // The time at the end of the page stands on the page's edge.
    await expect.poll(() => page.evaluate(() => {
      const words = document.createRange();
      words.selectNodeContents(document.querySelector(".site-foot__time")!);
      return Math.abs(words.getBoundingClientRect().left - document.querySelector(".site-header__name")!.getBoundingClientRect().left);
    })).toBeLessThanOrEqual(2);
  });
}

for (const [part, routes] of [
  ["main :is(.story-open__lede, .case-open__lede)", [...rolePages, ...casePages]],
  [".story-open__meta", [...rolePages, ...casePages]],
  [".say-hello__address", pages],
] as const) {
  test(`${part} is one ink and one size on every page`, async ({ page }) => {
    const seen = new Set<string>();
    for (const route of routes) {
      await page.goto(route);
      seen.add(
        await page
          .locator(part)
          .first()
          .evaluate((element) => [getComputedStyle(element).color, getComputedStyle(element).fontSize].join(" ")),
      );
    }
    expect([...seen]).toHaveLength(1);
  });
}

test("the homepage's section titles are one size", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.locator("main .section-heading:visible").evaluateAll((all) => new Set(all.map((title) => getComputedStyle(title).fontSize)).size)).toBe(1);
});

test("the 404's lanyard runs off the top of the screen", async ({ page }) => {
  await page.goto("/nothing-here");
  await expect
    .poll(() =>
      page
        .locator(".visitor .pass__lanyard > i")
        .first()
        .evaluate((strap) => strap.getBoundingClientRect().top + scrollY),
    )
    .toBeLessThanOrEqual(0);
});

test("a receipt's amount stands on its label's line", async ({ page }) => {
  await atRest(page, "/things-i-make/threshold");
  const split = () =>
    page
      .locator(".tro-rc__row:visible")
      .evaluateAll((rows) =>
        rows
          .filter((row) => row.children.length > 1 && Math.abs(row.firstElementChild!.getBoundingClientRect().bottom - row.lastElementChild!.getBoundingClientRect().bottom) > 6)
          .map((row) => row.textContent),
      );
  await expect.poll(split).toEqual([]);
});

for (const route of rolePages) {
  test(`${route}'s buttons stand on the left under what they run again`, async ({ page }) => {
    await atRest(page, route);
    const stray = () =>
      page.locator("main .plate__again:visible").evaluateAll((buttons) =>
        buttons
          .filter((button) => {
            const figure = button.closest("figure") ?? button.parentElement!;
            return Math.abs(button.getBoundingClientRect().left - figure.getBoundingClientRect().left) > 1;
          })
          .map((button) => button.className),
      );
    await expect.poll(stray).toEqual([]);
  });
}

test("Threshold's choices start on the edge of what they choose for", async ({ page }) => {
  await atRest(page, "/things-i-make/threshold");
  const gaps = await page.locator(".case-seg:visible").evaluateAll((all) =>
    all.map((group) => {
      const word = document.createRange();
      word.selectNodeContents(group.querySelector("button")!);
      return Math.abs(word.getBoundingClientRect().left - group.parentElement!.getBoundingClientRect().left);
    }),
  );
  expect(gaps.length).toBeGreaterThan(0);
  expect(gaps.filter((gap) => gap > 1)).toEqual([]);
});

/* The review of 28 December 2026: siblings that did not share a line, one text in two inks, and a drawing that never drew. */

for (const route of ["/work/bnp-paribas", "/things-i-make/threshold", "/things-i-make/flowtime"]) {
  test(`${route}'s next panel is flat, its two sides on one centre line`, async ({ page }) => {
    await page.goto(route);
    const panel = page.locator(".next-panel");
    await expect(panel).toHaveCSS("background-image", "none");
    test.skip(page.viewportSize()!.width === 390, "One over the other on a phone");
    const apart = () =>
      panel.evaluate((element) => {
        const [line, name] = [...element.children].map((side) => side.getBoundingClientRect());
        return Math.abs(line.top + line.height / 2 - (name.top + name.height / 2));
      });
    await expect.poll(apart).toBeLessThanOrEqual(1);
  });
}

test("the second lines of the path's steps, and the titles off the clock, each share a line", async ({ page }) => {
  test.skip(page.viewportSize()!.width === 390, "One under another on a phone");
  await atRest(page, "/fixtures/home");
  // A title long enough to wrap, so the layout holds the lines and not luck. It may end level with its neighbour, not start.
  await page.locator("[data-item='book'] .still__link").evaluate((link) => link.prepend("The longest title on the whole shelf, by some way: "));
  for (const [siblings, edge] of [[".line__steps span", "top"], [".still .still__named", "bottom"], [".still .still__line", "top"]] as const) {
    const lines = page.locator(siblings);
    await expect.poll(() => lines.count()).toBeGreaterThan(1);
    const spread = () =>
      lines.evaluateAll((all, side) => {
        const edges = all.map((each) => each.getBoundingClientRect()[side]);
        return Math.max(...edges) - Math.min(...edges);
      }, edge);
    await expect.poll(spread, { message: siblings }).toBeLessThanOrEqual(1);
  }
});

for (const route of rolePages) {
  test(`${route}'s chapters are read in one ink`, async ({ page }) => {
    await atRest(page, route);
    const inks = () =>
      page.locator(".essay__prose .essay__words:visible").evaluateAll((all) => {
        const found = new Set<string>();
        for (const words of all) {
          const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const parent = walk.currentNode.parentElement!;
            // What stands out on purpose, a lead or a find, is in the ink.
            if (!walk.currentNode.textContent!.trim() || parent.closest("b, strong, h2, h3, .essay__lead, .runs, .skip, .sf, .ph, .sr-only, figure, button, a")) continue;
            found.add(getComputedStyle(parent).color);
          }
        }
        return [...found];
      });
    await expect.poll(async () => (await inks()).length).toBe(1);
  });
}

test("no stroke takes its colour from a gradient its own box is too flat to hold", async ({ page }) => {
  await atRest(page, "/things-i-make/argus-risk");
  const strokes = () =>
    page.locator("main svg path, main svg line").evaluateAll((all) => {
      const drawn = (all as SVGGraphicsElement[]).flatMap((shape) => {
        const gradient = document.getElementById(getComputedStyle(shape).stroke.match(/#([^")]+)/)?.[1] ?? "");
        return gradient && shape.ownerSVGElement!.getBoundingClientRect().width > 0 ? [{ shape, gradient }] : [];
      });
      const lost = drawn.filter(({ shape, gradient }) => {
        const { width, height } = shape.getBBox();
        return (width === 0 || height === 0) && gradient.getAttribute("gradientUnits") !== "userSpaceOnUse";
      });
      return { drawn: drawn.length > 0, lost: lost.map(({ shape }) => shape.getAttribute("d")) };
    });
  await expect.poll(strokes).toEqual({ drawn: true, lost: [] });
});
