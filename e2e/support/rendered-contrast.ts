import { expect, type Page } from "@playwright/test";

export type ContrastReading = {
  text: string;
  color: string;
  background: string;
  /** Against the median background pixel. */
  median: number;
  /** Against the 10th or 90th percentile background pixel, whichever is worse. */
  worst: number;
  /** 3 for large text, 4.5 otherwise (WCAG 2.2 AA). */
  needs: number;
  /**
   * The text sits under a blend mode, so its colour on screen depends on the
   * backdrop and the reading can't be trusted.
   */
  blended: boolean;
};

/**
 * WCAG contrast measured from rendered pixels. Axe can't judge text over the
 * plaster grain (a ::before), the linen weave, or the night Board's
 * multiply-blended dim, and reports it as incomplete. This finds every
 * visible text run, renders the page with all text transparent, and compares
 * each run's colour with the pixels actually behind it, so overlays below the
 * text (the night dim included) are measured as drawn. Its ancestors' CSS
 * filters are applied to its colour; a blend mode can't be, so a run under one
 * is marked `blended`.
 *
 * It samples the middle of each line of a run, so a rotated stamp's own border
 * stays out of the background. Text hidden from assistive technology, or
 * visually hidden for it, is skipped; `{ seen: true }` measures text hidden from
 * assistive technology too, for a page whose aria-hidden words are on show (a
 * case study's price tags, whose names carry the same words), and `within`
 * measures only the text inside that selector (a turned object's back).
 */
export async function renderedContrast(page: Page, { seen = false, within }: { seen?: boolean; within?: string } = {}): Promise<ContrastReading[]> {
  // A full-page capture is now and then not a faithful picture of the layout it
  // was measured against (a few runs in a hundred, always the content far below
  // the top), which reads as a contrast failure. A real failure shows on every
  // attempt, so a failing reading is measured again before it is believed.
  let readings = await measureOnce(page, seen, within);
  for (let retry = 0; retry < 3 && readings.some((reading) => reading.median < reading.needs || reading.worst < reading.needs); retry++) {
    readings = await measureOnce(page, seen, within);
  }
  return readings;
}

/**
 * Settles lazy images, viewport-gated figures and web fonts before reading boxes
 * or taking the full-page capture. A rapid scrollTo/setTimeout loop deadlocks
 * Chromium's headless shell compositor under trace screencasting (#565), so
 * images load eagerly without scrolling and only elements whose render waits on
 * viewport intersection are scrolled into view one at a time.
 */
async function settlePage(page: Page) {
  await page.evaluate(async () => {
    const images = [...document.querySelectorAll("img")].filter((image) => image.checkVisibility({ visibilityProperty: true }));
    for (const image of images) {
      if (image.loading === "lazy") image.loading = "eager";
    }
    await Promise.all(
      images.map(
        (image) =>
          new Promise<void>((resolve) => {
            if (!image.getAttribute("src") && !image.getAttribute("srcset")) {
              resolve();
              return;
            }
            const finish = () => {
              void image
                .decode()
                .catch(() => undefined)
                .then(() => resolve());
            };
            if (image.complete) {
              finish();
              return;
            }
            image.addEventListener("load", finish, { once: true });
            image.addEventListener("error", () => resolve(), { once: true });
          }),
      ),
    );
  });

  let scrolled = false;
  const center = async (locator: ReturnType<Page["locator"]>) => {
    await locator.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    scrolled = true;
  };

  for (const plot of await page.locator(".sim__plot:visible").all()) {
    if ((await plot.getAttribute("data-drawn")) !== null) continue;
    await center(plot);
    await expect(plot).toHaveAttribute("data-drawn", /.+/);
  }
  const armed = page.locator("[data-armed]:visible");
  while ((await armed.count()) > 0) {
    const before = await armed.count();
    await center(armed.first());
    await expect.poll(() => armed.count()).toBeLessThan(before);
  }

  await page.evaluate(async (resetScroll) => {
    if (resetScroll || scrollY !== 0) scrollTo({ top: 0, behavior: "instant" });
    // A web font that swaps in after the boxes are measured moves them off the
    // pixels they are compared with.
    await document.fonts.ready;
    // Two frames let scroll listeners (chapter rail / section nav) and layout commit cleanly.
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  }, scrolled);
}

async function measureOnce(page: Page, seen: boolean, within: string | undefined): Promise<ContrastReading[]> {
  await settlePage(page);

  const runs = await page.evaluate(
    ({ onShow, scope }) => {
      // Any CSS colour (rgb(), color(srgb …), color-mix() results) to 0–255 RGBA,
      // through the ancestors' filters, innermost first, as the browser draws it.
      const swatch = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        return canvas.getContext("2d", { willReadFrequently: true })!;
      };
      const rgba = (colour: string, filters: string[]) => {
        let current = swatch();
        current.fillStyle = colour;
        current.fillRect(0, 0, 1, 1);
        for (const filter of filters) {
          const next = swatch();
          next.filter = filter;
          next.drawImage(current.canvas, 0, 0);
          current = next;
        }
        const [r, g, b, a] = current.getImageData(0, 0, 1, 1).data;
        return [r, g, b, a / 255];
      };

      const found: { text: string; color: string; rgba: number[]; opacity: number; blended: boolean; large: boolean; x: number; y: number; w: number; h: number }[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const element = node.parentElement;
        if (!node.textContent?.trim() || !element) continue;
        if (scope && !element.closest(scope)) continue;
        // A rolling figure (#456) is seen on its face, which assistive technology skips for its value: measure the digit
        // each window shows, not the digits rolled out of it.
        const face = element.closest(".roll__face");
        if (element.closest(face ? ".sr-only, [hidden]" : onShow ? ".sr-only, script, style, noscript, [hidden]" : "[aria-hidden='true'], .sr-only, script, style, noscript, [hidden]")) continue;
        if (face && element.parentElement?.matches(".roll__strip")) {
          const window = element.closest(".roll__digit")!.getBoundingClientRect();
          const own = element.getBoundingClientRect();
          if (own.top < window.top || own.bottom > window.bottom) continue;
        }
        if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        // Visually hidden for assistive technology by clipping (a Work panel's header on a phone, #493): not seen, so not measured.
        let clipped = false;
        for (let ancestor: Element | null = element; ancestor && !clipped; ancestor = ancestor.parentElement) clipped = getComputedStyle(ancestor).clipPath === "inset(50%)";
        if (clipped) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        // One reading per line: a run that wraps is measured where its words are, not across the box spanning both lines,
        // which takes in whatever sits beside it (a pen stroke under the phrase before it, say).
        // A line an ancestor's overflow cuts away (a clamped description's later lines) is not seen, so it is not measured.
        const clips = [] as DOMRect[];
        for (let ancestor = element.parentElement as Element | null; ancestor; ancestor = ancestor.parentElement) {
          const own = getComputedStyle(ancestor);
          if (own.overflowX !== "visible" || own.overflowY !== "visible") clips.push(ancestor.getBoundingClientRect());
        }
        const seen = (box: DOMRect) =>
          clips.every((clip) => box.top + box.height / 2 >= clip.top && box.top + box.height / 2 <= clip.bottom && box.left + box.width / 2 >= clip.left && box.left + box.width / 2 <= clip.right);
        const lines = [...range.getClientRects()].filter((box) => box.width >= 4 && box.height >= 4 && box.bottom + scrollY > 0 && seen(box));
        if (lines.length === 0) continue;
        const style = getComputedStyle(element);
        // Words in a drawing are painted with its fill.
        const ink = element instanceof SVGElement ? style.fill : style.color;
        const size = parseFloat(style.fontSize);
        let opacity = 1;
        let blended = false;
        const filters: string[] = [];
        for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
          const own = getComputedStyle(ancestor);
          opacity *= Number(own.opacity);
          if (own.filter !== "none") filters.push(own.filter);
          if (own.mixBlendMode !== "normal") blended = true;
        }
        for (const box of lines) {
          found.push({
            text: node.textContent.trim().slice(0, 60),
            color: ink,
            rgba: rgba(ink, filters),
            opacity,
            blended,
            large: size >= 24 || (Number(style.fontWeight) >= 700 && size >= 18.66),
            x: box.left + scrollX + box.width * 0.2,
            y: box.top + scrollY + box.height * 0.25,
            w: box.width * 0.6,
            h: box.height * 0.5,
          });
        }
      }
      return found;
    },
    { onShow: seen, scope: within },
  );

  const hidden = await page.addStyleTag({
    content:
      "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; } text, tspan { fill: transparent !important; }",
  });
  await page.waitForTimeout(200);
  const screenshot = await page.screenshot({ fullPage: true });
  await hidden.evaluate((tag) => (tag as HTMLStyleElement).remove());

  return page.evaluate(
    async ({ png, runs }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.drawImage(image, 0, 0);
      // The screenshot is in device pixels; the boxes are in CSS pixels.
      const scale = devicePixelRatio;

      const linear = (channel: number) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      const luminance = ([r, g, b]: number[]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

      return runs.flatMap((run) => {
        const left = Math.max(0, Math.round(run.x * scale));
        const top = Math.max(0, Math.round(run.y * scale));
        const right = Math.min(canvas.width, Math.round((run.x + run.w) * scale));
        const bottom = Math.min(canvas.height, Math.round((run.y + run.h) * scale));
        if (right - left < 1 || bottom - top < 1) return [];
        const data = context.getImageData(left, top, right - left, bottom - top).data;
        const pixels: number[][] = [];
        for (let i = 0; i < data.length; i += 4) pixels.push([data[i], data[i + 1], data[i + 2]]);
        pixels.sort((p, q) => luminance(p) - luminance(q));
        const [r, g, b, a] = run.rgba;
        const alpha = a * run.opacity;
        const against = (quantile: number) => {
          const background = pixels[Math.min(pixels.length - 1, Math.floor(pixels.length * quantile))];
          const text = [r, g, b].map((channel, i) => channel * alpha + background[i] * (1 - alpha));
          return ratio(luminance(text), luminance(background));
        };
        const median = pixels[Math.floor(pixels.length / 2)];
        return [
          {
            text: run.text,
            color: run.color,
            background: `rgb(${median.join(", ")})`,
            median: Number(against(0.5).toFixed(2)),
            worst: Number(Math.min(against(0.1), against(0.9)).toFixed(2)),
            needs: run.large ? 3 : 4.5,
            blended: run.blended,
          },
        ];
      });
    },
    { png: screenshot.toString("base64"), runs },
  );
}

/**
 * The text inside `within` that fails AA, drawn words that are hidden from assistive technology included. An object's print
 * is judged against what most of its ground is: a dial's figure or a tag's line has a tick or an edge beside it.
 * `engraved` names what is cut into an object's own metal, as its maker's name is: a logotype, which AA leaves out.
 */
export async function failingContrast(page: Page, within: string, engraved: readonly string[] = []) {
  const readings = await renderedContrast(page, { seen: true, within });
  return readings.filter(({ text, median, needs }) => median < needs && !engraved.includes(text)).map(({ text, median }) => `${text.slice(0, 50)}: ${median.toFixed(2)}`);
}
