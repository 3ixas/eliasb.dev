import { BLURS, PRINT } from "@/components/site/trial-lens-state";

/*
 * The ink of Optegra's print (calm climb): the photograph on its stock, painted once out of focus for the print lying on
 * the ground, and at each step from soft to sharp as what the trial lens's glass looks at. From then on the glass only draws
 * from those, so moving it is cheap. All lengths are the print's millimetres (trial-lens-state.ts).
 */

/** The white border round the photograph, and how the print lies: turned a little on its middle. */
export const BORDER = 5;
export const LIES = -1.6;
/** The ground painted round the print for the glass to see past its edge, its shadow in it. */
const AROUND = 9;
/** How finely a source is painted, in px a millimetre: as fine as the photograph itself, and no finer. */
const FINEST = 14.4;
/** How far out of focus the page is, in mm. */
const SOFT = 0.46;

export type Ground = { page: string; dark: boolean };
/** The page at one of its blurs (trial-lens-state.ts), and how finely it is painted. */
export type Source = { picture: HTMLCanvasElement; scale: number };

const sheet = (wide: number, high: number) => Object.assign(document.createElement("canvas"), { width: Math.round(wide), height: Math.round(high) });
function pen(canvas: HTMLCanvasElement) {
  const on = canvas.getContext("2d")!;
  on.imageSmoothingQuality = "high";
  return on;
}

/** The same picture out of focus by `by` px. Where a canvas has no blur, it is halved and halved again and brought back up. */
function soften(from: CanvasImageSource, wide: number, high: number, by: number): HTMLCanvasElement {
  const soft = sheet(wide, high);
  const on = pen(soft);
  if ("filter" in on) {
    on.filter = `blur(${by.toFixed(1)}px)`;
    // Past its own edge it is itself, so no border fades in.
    on.drawImage(from, -by, -by, wide + by * 2, high + by * 2);
    on.drawImage(from, 0, 0, wide, high);
    return soft;
  }
  const sizes = Array.from({ length: Math.max(1, Math.round(Math.log2(by))) }, (_, k) => 2 ** -(k + 1));
  let last = from;
  for (const size of [...sizes, ...sizes.slice(0, -1).reverse()]) {
    const next = sheet(Math.max(1, wide * size), Math.max(1, high * size));
    pen(next).drawImage(last, 0, 0, next.width, next.height);
    last = next;
  }
  pen(soft).drawImage(last, 0, 0, wide, high);
  return soft;
}

/** The print lying about its middle, drawn with the pen at its top left corner and turned as it lies. */
function lay(on: CanvasRenderingContext2D, scale: number, offset: number) {
  on.setTransform(scale, 0, 0, scale, offset * scale, offset * scale);
  on.translate(PRINT.wide / 2, PRINT.high / 2);
  on.rotate((LIES * Math.PI) / 180);
  on.translate(-PRINT.wide / 2, -PRINT.high / 2);
}

/** The stock: a matte white, lit from the upper left, with a tooth to it and a cut edge. */
function stock(on: CanvasRenderingContext2D) {
  on.fillStyle = "#fbfaf6";
  on.fillRect(0, 0, PRINT.wide, PRINT.high);
}
function matte(on: CanvasRenderingContext2D) {
  const light = on.createLinearGradient(0, 0, PRINT.wide, PRINT.high);
  light.addColorStop(0, "rgb(255 255 255 / 0.2)");
  light.addColorStop(0.42, "rgb(255 255 255 / 0.03)");
  light.addColorStop(1, "rgb(27 19 12 / 0.1)");
  on.fillStyle = light;
  on.fillRect(0, 0, PRINT.wide, PRINT.high);
  on.fillStyle = "#fff";
  on.fillRect(0, 0, PRINT.wide, 0.14);
  on.fillStyle = "rgb(120 112 98 / 0.5)";
  on.fillRect(0, PRINT.high - 0.16, PRINT.wide, 0.16);
  on.fillRect(PRINT.wide - 0.1, 0, 0.1, PRINT.high);
}
/** Its tooth: a fine speckle, the same on every visit. */
function tooth(on: CanvasRenderingContext2D) {
  const speck = sheet(96, 96);
  const pale = speck.getContext("2d")!;
  const grain = pale.createImageData(96, 96);
  let seed = 12;
  for (let k = 0; k < grain.data.length; k += 4) {
    seed = (seed * 16807) % 2147483647;
    const dark = (seed & 255) < 128;
    grain.data.set(dark ? [70, 62, 50, (seed >> 8) & 9] : [255, 255, 255, (seed >> 8) & 18], k);
  }
  pale.putImageData(grain, 0, 0);
  const pattern = on.createPattern(speck, "repeat")!;
  // At the canvas's own pixels, whatever the print's scale.
  pattern.setTransform(on.getTransform().inverse());
  on.fillStyle = pattern;
  on.fillRect(0, 0, PRINT.wide, PRINT.high);
}

/** The print as it lies on the ground, out of focus, on its canvas (trial-lens.css gives it its shadow). */
export function paintPrint(canvas: HTMLCanvasElement, photo: HTMLImageElement, scale: number, room: number) {
  canvas.width = Math.round((PRINT.wide + room * 2) * scale);
  canvas.height = Math.round((PRINT.high + room * 2) * scale);
  const on = pen(canvas);
  lay(on, scale, room);
  stock(on);
  const [wide, high] = [PRINT.wide - BORDER * 2, PRINT.high - BORDER * 2];
  on.drawImage(soften(photo, wide * scale, high * scale, SOFT * scale), BORDER, BORDER, wide, high);
  tooth(on);
  matte(on);
}

/** What the glass looks at, in focus: the print on the ground round it. */
export function paintSource(photo: HTMLImageElement, wanted: number, ground: Ground): Source {
  const scale = Math.min(FINEST, wanted);
  const sharp = sheet((PRINT.wide + AROUND * 2) * scale, (PRINT.high + AROUND * 2) * scale);
  const on = pen(sharp);
  on.fillStyle = ground.page;
  on.fillRect(0, 0, sharp.width, sharp.height);
  lay(on, scale, AROUND);
  Object.assign(on, { shadowColor: `rgb(20 14 6 / ${ground.dark ? 0.7 : 0.3})`, shadowBlur: 4.4 * scale, shadowOffsetX: 0.9 * scale, shadowOffsetY: 2.4 * scale });
  stock(on);
  on.shadowColor = "transparent";
  on.drawImage(photo, BORDER, BORDER, PRINT.wide - BORDER * 2, PRINT.high - BORDER * 2);
  matte(on);
  return { picture: sharp, scale };
}

/** The same at one of its blurs: the softer it is, the fewer pixels hold it. */
export function blurSource(sharp: Source, page: number): Source {
  const by = SOFT * 1.15 * BLURS[page] * sharp.scale;
  if (by === 0) return sharp;
  const less = Math.min(1, 3.2 / by);
  const [wide, high] = [Math.round(sharp.picture.width * less), Math.round(sharp.picture.height * less)];
  return { picture: soften(sharp.picture, wide, high, by * less), scale: sharp.scale * less };
}

/**
 * How the glass bends what is under it: evenly and an eighth as large again across its middle, then folding back towards its
 * edge in rings a pixel or two wide, where a strong lens squeezes in what lies beyond it.
 */
export const LARGER = 1.12;
const EVEN = 0.84;
const RINGS = 36;
const bends = Array.from({ length: RINGS }, (_, k) => {
  const r = 1 - (k / (RINGS - 1)) * (1 - EVEN);
  const out = (r - EVEN) / (1 - EVEN);
  return { r, larger: LARGER - 0.54 * out ** 2.1 };
});

/**
 * The page through the glass, its middle over (x, y) on the print. `glass` is the glass's radius on the print in mm; the
 * canvas is the square round it. Each ring is the whole picture at its own size, the widest first and the next over it.
 */
export function drawGlass(canvas: HTMLCanvasElement, { picture, scale }: Source, glass: number, x: number, y: number, ground: Ground) {
  const on = canvas.getContext("2d")!;
  const half = canvas.width / 2;
  const px = half / glass;
  on.setTransform(1, 0, 0, 1, 0, 0);
  on.fillStyle = ground.page;
  on.fillRect(0, 0, canvas.width, canvas.height);
  for (const { r, larger } of bends) {
    const to = (px * larger) / scale;
    on.save();
    on.beginPath();
    on.arc(half, half, r * half, 0, Math.PI * 2);
    on.clip();
    on.fillRect(0, 0, canvas.width, canvas.height);
    on.drawImage(picture, half - (x + AROUND) * px * larger, half - (y + AROUND) * px * larger, picture.width * to, picture.height * to);
    on.restore();
  }
}
