/*
 * Paints the card's print onto a canvas from the CSS pass itself (#448): a copy of the pass is laid out off screen, unturned,
 * and every word, rule, photo and mark is drawn where the browser put it. The scene and its fallback print the same values
 * from the same markup (PassCard), so they cannot disagree. Both faces are printed: the back from the pass's own drawn
 * back (.pass__back, PassBack), which the flat pass shows when turned.
 */

/** The face's width in texture pixels; its height follows the card. */
const FACE_WIDTH = 1024;
/** How long the print waits for a photo, in milliseconds. */
const PHOTO_WAIT = 4000;

/**
 * The hologram as a disc of its own: the foil, its roughness (green) and its film (red the film, green its thickness),
 * square over the disc; its centre and radius as fractions of the card's width and height.
 */
export type Holo = { image: HTMLImageElement; surface: HTMLCanvasElement; film: HTMLCanvasElement; x: number; y: number; r: number };
/** `canvas` is the face's colour, plain laminate; `back` the back's, printed at the face's size and read from behind. */
export type Print = { canvas: HTMLCanvasElement; aspect: number; back: HTMLCanvasElement; holo: Holo | null };

/** Paints the pass's face and back. `holo: false` leaves the hologram's maps out: a reprint keeps the disc it has. */
export async function paintPrint(pass: HTMLElement, foilImage: HTMLImageElement | null, { holo = true } = {}): Promise<Print> {
  const holder = document.createElement("div");
  holder.setAttribute("aria-hidden", "true");
  holder.inert = true;
  holder.style.cssText = "position:fixed;left:-10000px;top:0;pointer-events:none;contain:layout paint";
  const copy = pass.cloneNode(true) as HTMLElement;
  copy.style.transform = "none";
  copy.style.animation = "none";
  copy.style.transition = "none";
  copy.style.opacity = "1";
  // Its parts are printed where they rest, not caught part way through their own entrance (pass.css).
  copy.querySelectorAll<HTMLElement | SVGElement>("*").forEach(({ style }) => {
    style.animation = "none";
    style.transition = "none";
  });
  // The copy hangs outside its rail, so it keeps the card width the rail gave it (the opening's are smaller, #493).
  copy.style.setProperty("--card", getComputedStyle(pass).getPropertyValue("--card"));
  copy.removeAttribute("id");
  // Laid out face up, with its back laid out too (over the face, where the flat pass shows it when turned).
  copy.setAttribute("aria-pressed", "false");
  const back = copy.querySelector<HTMLElement>(".pass__back");
  if (back) back.style.display = "block";
  holder.append(copy);
  document.body.append(holder);
  try {
    const card = copy.querySelector<HTMLElement>(".pass__card");
    if (!card) throw new Error("The pass has no card to paint");
    await document.fonts.ready;
    // The copy is off screen, where a lazy image may never load (iOS Safari leaves it waiting): it loads at once, and the
    // print waits for it a few seconds at most, then prints without the photo rather than not at all.
    await Promise.all(
      [...card.querySelectorAll("img")].map((image) => {
        image.loading = "eager";
        return Promise.race([image.decode().catch(() => undefined), new Promise((done) => setTimeout(done, PHOTO_WAIT))]);
      }),
    );
    const print = paint(card, copy.dataset.state === "returned", foilImage, holo);
    paintSlotShadow(print.canvas, card);
    if (!back) throw new Error("The pass has no back to paint");
    // Yield between painting the front and back faces so neither pass chains into a single long frame.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    return { ...print, back: await paintBack(back, print.canvas.height) };
  } finally {
    holder.remove();
  }
}

function paint(card: HTMLElement, returned: boolean, foilImage: HTMLImageElement | null, withHolo: boolean): Omit<Print, "back"> {
  const box = card.getBoundingClientRect();
  const s = FACE_WIDTH / box.width;
  const height = Math.round(box.height * s);
  const canvas = document.createElement("canvas");
  canvas.width = FACE_WIDTH;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  const at = (rect: DOMRect) => ({ x: (rect.left - box.left) * s, y: (rect.top - box.top) * s, w: rect.width * s, h: rect.height * s });

  const style = getComputedStyle(card);
  const stock = context.createLinearGradient(0, 0, 0, height);
  stock.addColorStop(0, style.getPropertyValue("--stock").trim() || "#fff");
  stock.addColorStop(1, style.getPropertyValue("--stock-end").trim() || "#f5f4f0");
  context.fillStyle = stock;
  context.fillRect(0, 0, FACE_WIDTH, height);

  const band = card.querySelector<HTMLElement>(".pass__band");
  if (band) {
    const { x, y, w, h } = at(band.getBoundingClientRect());
    context.fillStyle = getComputedStyle(band).backgroundColor;
    context.fillRect(x, y, w, h);
    const light = context.createLinearGradient(0, y, 0, y + h * 0.6);
    light.addColorStop(0, "rgb(255 255 255 / 0.1)");
    light.addColorStop(1, "rgb(255 255 255 / 0)");
    context.fillStyle = light;
    context.fillRect(x, y, w, h);
    bandLines(context, x, y, w, h, s);
  }

  const photo = card.querySelector<HTMLImageElement>(".pass__photo");
  if (photo?.complete && photo.naturalWidth) {
    const rect = at(photo.getBoundingClientRect());
    const radius = parseFloat(getComputedStyle(photo).borderTopLeftRadius) * s;
    context.save();
    roundRect(context, rect.x, rect.y, rect.w, rect.h, radius);
    context.clip();
    context.fillStyle = getComputedStyle(photo).backgroundColor;
    context.fillRect(rect.x, rect.y, rect.w, rect.h);
    drawCover(context, returned ? greyscale(photo) : photo, rect);
    context.restore();
    context.strokeStyle = "rgb(0 0 0 / 0.25)";
    context.lineWidth = 0.5 * s;
    roundRect(context, rect.x, rect.y, rect.w, rect.h, radius);
    context.stroke();
  }

  const holo = card.querySelector<HTMLElement>(".pass__holo");
  if (holo) {
    if (!foilImage?.naturalWidth) throw new Error("Hologram foil texture not loaded");
    const { x, y, w } = at(holo.getBoundingClientRect());
    const r = w / 2;
    context.save();
    context.beginPath();
    context.arc(x + r, y + r, r, 0, Math.PI * 2);
    context.clip();
    context.drawImage(foilImage, x, y, w, w);
    context.restore();
    context.strokeStyle = "rgb(255 255 255 / 0.72)";
    context.lineWidth = s;
    context.beginPath();
    context.arc(x + r, y + r, r - s / 2, 0, Math.PI * 2);
    context.stroke();
    context.strokeStyle = "rgb(0 0 0 / 0.22)";
    context.lineWidth = 0.5 * s;
    context.beginPath();
    context.arc(x + r, y + r, r - 0.25 * s, 0, Math.PI * 2);
    context.stroke();
  }

  const code = card.querySelector<HTMLElement>(".pass__code");
  if (code) {
    // pass.css's barcode: bars of 1, 2, 1 and 2 px in each 13 px.
    const { x, y, w, h } = at(code.getBoundingClientRect());
    context.save();
    context.globalAlpha = Number(getComputedStyle(code).opacity);
    context.fillStyle = "#141416";
    for (let left = 0; left < w / s; left += 13) {
      for (const [from, to] of [
        [0, 1],
        [3, 5],
        [6, 7],
        [10, 12],
      ]) {
        const start = left + from;
        if (start >= w / s) break;
        context.fillRect(x + start * s, y, (Math.min(left + to, w / s) - start) * s, h);
      }
    }
    context.restore();
  }

  paintWords(context, card, box, s);
  return { canvas, holo: withHolo && holo && foilImage ? holoMaps(box, holo, foilImage) : null, aspect: box.height / box.width };
}

const holoCache = new Map<string, { surface: HTMLCanvasElement; film: HTMLCanvasElement }>();

/**
 * The hologram's metal foil and thin film, derived from the generated guilloche texture (#486). Square over
 * the disc alone, for the disc the scene lays on the print (hanging.ts). Cached per foil URL because the maps depend
 * only on the shared foil image, not the pass's text or theme.
 */
function holoMaps(box: DOMRect, holo: HTMLElement, foilImage: HTMLImageElement): Holo {
  const rect = holo.getBoundingClientRect();
  const key = foilImage.currentSrc || foilImage.src;
  let cached = key ? holoCache.get(key) : undefined;
  if (!cached) {
    const size = 256;
    const r = size / 2;
    const surface = document.createElement("canvas");
    const film = document.createElement("canvas");
    for (const canvas of [surface, film]) canvas.width = canvas.height = size;
    const paint = surface.getContext("2d");
    const thin = film.getContext("2d");
    if (!paint || !thin) throw new Error("No 2D canvas");
    const sample = document.createElement("canvas");
    sample.width = sample.height = size;
    const sampleContext = sample.getContext("2d", { willReadFrequently: true })!;
    sampleContext.drawImage(foilImage, 0, 0, size, size);
    const src = sampleContext.getImageData(0, 0, size, size).data;
    const surfacePatch = paint.createImageData(size, size);
    const filmPatch = thin.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x + 0.5 - r;
        const dy = y + 0.5 - r;
        const i = (y * size + x) * 4;
        const luma = pixelLuma(src, i) / 255;
        // Raised guilloche waves stay glossier than the recessed diamond mesh.
        surfacePatch.data[i + 1] = Math.round(58 + (1 - luma) * 38);
        surfacePatch.data[i + 3] = 255;
        // Smooth optical thickness across the disc, shifted subtly by the guilloche relief so the silver pattern stays crisp
        // face-on and a clean diffraction band sweeps across the waves as the card turns.
        const sweep = 0.5 + (dx * 0.55 + dy * 0.35) / (2.2 * r);
        const thickness = Math.max(0, Math.min(1, sweep + (luma - 0.72) * 0.45));
        filmPatch.data[i] = Math.round(145 + luma * 75);
        filmPatch.data[i + 1] = Math.round(255 * thickness);
        filmPatch.data[i + 3] = 255;
      }
    }
    paint.putImageData(surfacePatch, 0, 0);
    thin.putImageData(filmPatch, 0, 0);
    cached = { surface, film };
    if (key) holoCache.set(key, cached);
  }
  return { image: foilImage, surface: cached.surface, film: cached.film, x: (rect.left + rect.width / 2 - box.left) / box.width, y: (rect.top + rect.height / 2 - box.top) / box.height, r: rect.width / 2 / box.width };
}

/**
 * Every word of the card's text, in its own face, size and colour, where the browser laid it out. Drawn at the page's own
 * size under a scale, so a variable face picks the same optical size as on the page, and each word is fitted to the width
 * the browser gave it, so a word can never run into the next.
 */
function paintWords(context: CanvasRenderingContext2D, card: HTMLElement, box: DOMRect, s: number) {
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  context.save();
  context.scale(s, s);
  context.textBaseline = "alphabetic";
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    if (!element) continue;
    const computed = getComputedStyle(element);
    const clip = clippingBox(element, card);
    context.font = `${computed.fontStyle} ${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`;
    context.fillStyle = computed.color;
    if ("letterSpacing" in context) context.letterSpacing = computed.letterSpacing === "normal" ? "0px" : computed.letterSpacing;
    const text = node.textContent ?? "";
    const struck = computed.textDecorationLine.includes("line-through");
    const size = parseFloat(computed.fontSize);
    for (const match of text.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rects = [...range.getClientRects()].filter(({ width }) => width);
      const lines = rects.length > 1 ? brokenLines(range, node, match.index, match[0]) : rects.map((rect) => ({ text: match[0], rect }));
      for (const { text: line, rect } of lines) {
        const middle = rect.top + rect.height / 2;
        if (clip && (middle < clip.top || middle > clip.bottom)) continue;
        const metrics = context.measureText(line);
        const [left, baseline] = [rect.left - box.left, rect.bottom - box.top - metrics.fontBoundingBoxDescent];
        context.fillText(line, left, baseline, rect.width);
        if (struck) context.fillRect(left, baseline - size * 0.27, rect.width, Math.max(1, size * 0.06));
      }
    }
  }
  context.restore();
}

/** A word too long for its line (the address on the 404's pass), as the browser broke it: each line's letters and box. */
function brokenLines(range: Range, node: Node, start: number, word: string) {
  const lines: { text: string; rect: DOMRect }[] = [];
  let at = start;
  for (const letter of word) {
    range.setStart(node, at);
    range.setEnd(node, (at += letter.length));
    const rect = range.getBoundingClientRect();
    const line = lines.at(-1);
    if (line && Math.abs(line.rect.top - rect.top) < rect.height / 2) {
      line.text += letter;
      line.rect = new DOMRect(line.rect.left, line.rect.top, rect.right - line.rect.left, line.rect.height);
    } else lines.push({ text: letter, rect });
  }
  return lines;
}

/** The nearest box between the text and the card that hides what overflows it (the band's two-line clamp). */
function clippingBox(element: HTMLElement, card: HTMLElement): DOMRect | null {
  for (let at: HTMLElement | null = element; at && at !== card; at = at.parentElement) {
    if (getComputedStyle(at).overflow !== "visible") return at.getBoundingClientRect();
  }
  return null;
}

function drawCover(context: CanvasRenderingContext2D, image: CanvasImageSource & { width: number; height: number }, rect: { x: number; y: number; w: number; h: number }) {
  const { width, height } = image instanceof HTMLImageElement ? { width: image.naturalWidth, height: image.naturalHeight } : image;
  const k = Math.max(rect.w / width, rect.h / height);
  const w = width * k;
  const h = height * k;
  context.drawImage(image, rect.x + (rect.w - w) / 2, rect.y + (rect.h - h) / 2, w, h);
}

/** A returned pass's photo: greyscale with a touch of contrast, as pass.css draws it. */
function greyscale(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return canvas;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const value = Math.max(0, Math.min(255, (pixelLuma(data, i) - 128) * 1.05 + 128));
    data[i] = data[i + 1] = data[i + 2] = value;
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

const pixelLuma = (data: Uint8ClampedArray, i: number) => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  context.beginPath();
  context.roundRect(x, y, w, h, r);
}

/** pass.css's band lines, white at 5%, 1 px wide every 6 px, at 118°. */
function bandLines(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: number) {
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  context.fillStyle = "rgb(255 255 255 / 0.05)";
  context.translate(x, y);
  context.rotate(((118 - 90) * Math.PI) / 180);
  const reach = Math.hypot(w, h);
  for (let at = -reach; at < reach; at += 6 * s) context.fillRect(at, -reach, s, reach * 2);
  context.restore();
}

/** An inline SVG drawn through an image, with the gradients it uses from the page (its own come with it). */
async function svgImage(svg: SVGSVGElement, width = 192, height = width) {
  const ids = [...new Set([...svg.innerHTML.matchAll(/url\(#([\w-]+)\)/g)].map((match) => match[1]))].filter((id) => !svg.querySelector(`[id="${id}"]`));
  const defs = ids.map((id) => document.getElementById(id)?.outerHTML ?? "").join("");
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${svg.getAttribute("viewBox")}" preserveAspectRatio="${svg.getAttribute("preserveAspectRatio") ?? "xMidYMid meet"}" width="${Math.ceil(width)}" height="${Math.ceil(height)}"><defs>${defs}</defs>${svg.innerHTML}</svg>`)}`;
  await image.decode().catch(() => undefined);
  return image;
}

/**
 * The back, from its layout: the stock, then in the order the page draws them every box with a fill or a border (the
 * slot) and every drawing (the back's art), each drawn at the texture's own size, then the words (the dates). Printed at
 * the face's size; the card's geometry maps it so it reads from behind (models.ts).
 */
async function paintBack(card: HTMLElement, height: number) {
  const box = card.getBoundingClientRect();
  const s = FACE_WIDTH / box.width;
  const canvas = document.createElement("canvas");
  canvas.width = FACE_WIDTH;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D canvas");
  const style = getComputedStyle(card);
  const stock = context.createLinearGradient(0, 0, 0, height);
  stock.addColorStop(0, style.getPropertyValue("--stock").trim() || "#fff");
  stock.addColorStop(1, style.getPropertyValue("--stock-end").trim() || "#f5f4f0");
  context.fillStyle = stock;
  context.fillRect(0, 0, FACE_WIDTH, height);
  const at = (rect: DOMRect) => ({ x: (rect.left - box.left) * s, y: (rect.top - box.top) * s, w: rect.width * s, h: rect.height * s });
  const parts = [...card.querySelectorAll<HTMLElement | SVGSVGElement>("*")].filter((element) => !element.parentElement?.closest("svg"));
  const drawings = new Map(
    await Promise.all(
      parts
        .filter((part): part is SVGSVGElement => part instanceof SVGSVGElement)
        .map(async (svg) => {
          const rect = at(svg.getBoundingClientRect());
          return [svg, { image: await svgImage(svg, rect.w, rect.h), rect }] as const;
        }),
    ),
  );
  for (const element of parts) {
    const drawing = drawings.get(element as SVGSVGElement);
    if (drawing) {
      // A back without its art would print blank: the flat pass, which draws it, is shown instead.
      if (!drawing.image.naturalWidth) throw new Error("The pass's back did not draw");
      context.drawImage(drawing.image, drawing.rect.x, drawing.rect.y, drawing.rect.w, drawing.rect.h);
      continue;
    }
    if (element instanceof SVGElement) continue;
    const computed = getComputedStyle(element);
    const { x, y, w, h } = at(element.getBoundingClientRect());
    if (!w || !h) continue;
    const radius = Math.min(parseFloat(computed.borderTopLeftRadius) * s, w / 2, h / 2);
    const fill = computed.backgroundColor;
    if (fill && !/rgba\(0, 0, 0, 0\)|transparent/.test(fill)) {
      context.fillStyle = fill;
      roundRect(context, x, y, w, h, radius);
      context.fill();
    }
    const border = parseFloat(computed.borderTopWidth);
    if (border && computed.borderTopStyle !== "none") {
      context.save();
      context.strokeStyle = computed.borderTopColor;
      context.lineWidth = border * s;
      roundRect(context, x + (border * s) / 2, y + (border * s) / 2, w - border * s, h - border * s, Math.max(0, radius - (border * s) / 2));
      context.stroke();
      context.restore();
    }
  }
  paintWords(context, card, box, s);
  return canvas;
}

/**
 * Where the clip's loop goes through the slot it stands a little off the face and throws a
 * soft shadow onto the print just below the slot, under the light from the upper left. The clip always hangs there, so
 * the shadow is printed rather than cast.
 */
function paintSlotShadow(canvas: HTMLCanvasElement, card: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const box = card.getBoundingClientRect();
  const s = canvas.width / box.width;
  const em = box.width / 14.5;
  const cx = canvas.width / 2 + 0.12 * em * s;
  const cy = (0.9 + 0.8 + 0.42) * em * s;
  context.save();
  context.translate(cx, cy);
  context.scale(1, 0.42);
  const shade = context.createRadialGradient(0, 0, 0, 0, 0, 0.9 * em * s);
  shade.addColorStop(0, "rgb(0 0 0 / 0.16)");
  shade.addColorStop(1, "rgb(0 0 0 / 0)");
  context.fillStyle = shade;
  context.fillRect(-em * s, -em * s, 2 * em * s, 2 * em * s);
  context.restore();
}
