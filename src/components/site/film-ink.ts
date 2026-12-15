import { FRAMES } from "@/components/site/lightbox-state";

/*
 * What Joveen's lightbox paints once and then only moves (calm climb): two lengths of 35 mm film, each painted twice, as
 * it looks with the light behind it and as it looks without. The perforations are cut right through, so whatever the film
 * lies on shows in them: the glass, the frame or the ground. Its pictures are the page's own screenshot, arriving.
 */

/** A frame's shape, from the page's own: as wide as the menu, as tall as the screenshot. */
const PAGE = { x: 106, y: 0, w: 1392, h: 800 };
export const FRAME_SHAPE = PAGE.w / PAGE.h;
/** From one frame to the next, in frames' widths; eight perforations go to each. */
export const PITCH = 1.056;
const PERFS = 8;
/** How much of the page has come: its parts in the order it asks for them. */
type Arrived = { menu?: boolean; /** How far down the line has come, 0 to 1. */ line?: number; button?: boolean; hold?: boolean; picture?: number; products?: number };
const ALL: Arrived = { menu: true, line: 1, button: true, hold: true, picture: 1, products: 5 };
const film = (...frames: Arrived[]): readonly Arrived[] => Array.from({ length: FRAMES }, (_, k) => frames[k] ?? ALL);
/** The page at each tenth of the old load time: before, whole at the tenth; after, whole at the sixth. */
export const LOADS = {
  before: film(
    {},
    { menu: true },
    { menu: true, hold: true },
    { menu: true, hold: true, line: 0.5 },
    { menu: true, hold: true, line: 1 },
    { menu: true, hold: true, line: 1, button: true },
    { menu: true, hold: true, line: 1, button: true, picture: 0.52 },
    { ...ALL, products: 0 },
    { ...ALL, products: 3 },
  ),
  after: film(
    { menu: true },
    { menu: true, hold: true, line: 1, button: true },
    { menu: true, hold: true, line: 1, button: true, picture: 0.56 },
    { ...ALL, products: 1 },
    { ...ALL, products: 3 },
  ),
} as const;

/** Where the page's parts are in its screenshot, in the screenshot's px. */
const PICTURE_TOP = 133;
const LINE = { x: 356, y: 186, w: 512, h: 196 };
const BUTTON = { x: 476, y: 387, w: 265, h: 51 };
const PRODUCTS = [
  [402, 486, 122, 264],
  [530, 496, 62, 252],
  [598, 452, 220, 296],
  [824, 470, 100, 280],
  [930, 486, 112, 274],
] as const;

type Context = CanvasRenderingContext2D;

/** The page's line lifted off its picture, which has not come yet: what is dark in the print, on nothing. */
function liftLine(shot: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = LINE.w;
  canvas.height = LINE.h;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(shot, LINE.x, LINE.y, LINE.w, LINE.h, 0, 0, LINE.w, LINE.h);
  const image = context.getImageData(0, 0, LINE.w, LINE.h);
  const { data } = image;
  for (let k = 0; k < data.length; k += 4) {
    const light = (data[k] * 0.3 + data[k + 1] * 0.59 + data[k + 2] * 0.11) / 255;
    data[k + 3] = 255 * Math.min(1, Math.max(0, (0.66 - light) / 0.3));
    data[k] = data[k + 1] = data[k + 2] = 34;
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

/** The page as far as it has come, in a frame `w` wide at the origin. */
function paintPage(on: Context, shot: HTMLImageElement, line: HTMLCanvasElement, { menu, line: lined = 0, button, hold, picture = 0, products = 0 }: Arrived, w: number) {
  const s = w / PAGE.w;
  const piece = (x: number, y: number, pw: number, ph: number) => on.drawImage(shot, x, y, pw, ph, x, y, pw, ph);
  on.save();
  on.beginPath();
  on.rect(0, 0, w, w / FRAME_SHAPE);
  on.clip();
  on.scale(s, s);
  on.translate(-PAGE.x, -PAGE.y);
  on.fillStyle = "#fdfdfb";
  on.fillRect(0, 0, 1600, 800);
  if (menu) piece(0, 0, 1600, PICTURE_TOP);
  if (hold) {
    const wait = on.createLinearGradient(0, PICTURE_TOP, 1600, 800);
    wait.addColorStop(0, "#dcdfe2");
    wait.addColorStop(0.5, "#e8eaec");
    wait.addColorStop(1, "#d8dbdf");
    on.fillStyle = wait;
    on.fillRect(0, PICTURE_TOP, 1600, 800);
  }
  if (lined && picture === 0) on.drawImage(line, 0, 0, LINE.w, LINE.h * lined, LINE.x, LINE.y, LINE.w, LINE.h * lined);
  if (button) {
    on.beginPath();
    on.roundRect(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 6);
    on.save();
    on.clip();
    piece(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h);
    on.restore();
  }
  if (picture) piece(0, PICTURE_TOP, 1600, (800 - PICTURE_TOP) * picture);
  // A product still on its way keeps its place.
  if (hold && button) {
    for (const [x, y, pw, ph] of PRODUCTS.slice(products)) {
      on.beginPath();
      on.roundRect(x, y, pw, ph, 12);
      on.fillStyle = picture === 1 ? "#f0f1f2" : "#f6f7f7";
      on.fill();
      on.strokeStyle = "rgb(120 126 134 / 0.35)";
      on.lineWidth = 4;
      on.stroke();
    }
  }
  on.restore();
}

/** Edge print's digits, drawn as strokes in a 4 × 6 cell: film's own plain figures, not set type. */
const DIGITS = ["M.5 0H3.5V6H.5Z", "M1.2 1L2.4 0V6", "M.5 0H3.5V3H.5V6H3.5", "M.5 0H3.5V6H.5M.8 3H3.5", "M.5 0V3.4H3.5M3 0V6", "M3.5 0H.5V3H3.5V6H.5", "M3.5 0H.5V6H3.5V3H.5", "M.5 0H3.5L1.5 6", "M.5 0H3.5V6H.5ZM.5 3H3.5", "M3.5 3H.5V0H3.5V6H.5"];

export type Cut = {
  /** A frame's width, the film's height and the room round it on its canvas, in px. */
  frame: number;
  /** The film before its first frame, and at least as much after its last, in frames' widths. */
  leader: number;
  tall: number;
  room: number;
  /** The film's whole length, in px. */
  length: number;
};

/** Where frame `n` starts along the film, in px. */
export const frameStart = ({ frame, leader }: Pick<Cut, "frame" | "leader">, n: number) => frame * (leader + (n - 1) * PITCH);

/** Light that got in at the cut end before the film was wound on: amber through red to black. */
function fog(on: Context, from: number, to: number, tall: number) {
  const burn = on.createLinearGradient(from, 0, to, tall * 0.16);
  for (const [at, colour] of [
    [0, "rgb(255 214 138)"],
    [0.16, "rgb(250 172 74)"],
    [0.36, "rgb(226 98 28)"],
    [0.56, "rgb(138 34 14)"],
    [0.78, "rgb(52 14 12 / 0.8)"],
    [1, "rgb(20 14 16 / 0)"],
  ] as const)
    burn.addColorStop(at, colour);
  on.fillStyle = burn;
  on.fillRect(Math.min(from, to), 0, Math.abs(to - from), tall);
}

/** One film, painted whole: with the light behind it (`lit`), or lying in the room's. */
export function paintFilm(canvas: HTMLCanvasElement, shot: HTMLImageElement, load: readonly Arrived[], cut: Cut, lit: boolean) {
  const { frame, leader, tall, room, length } = cut;
  const dpr = Math.min(window.devicePixelRatio || 1, frame < 160 ? 2 : 3);
  canvas.width = Math.round(length * dpr);
  canvas.height = Math.round((tall + room * 2) * dpr);
  canvas.style.width = `${length}px`;
  const on = canvas.getContext("2d");
  if (!on) return;
  on.imageSmoothingQuality = "high";
  on.scale(dpr, dpr);
  on.translate(0, room);
  const u = frame / 175;
  const high = frame / FRAME_SHAPE;
  const top = (tall - high) / 2;
  const line = liftLine(shot);

  // Cut by hand: neither end is quite square, and the long edges bow, because film curls across its width.
  const edge = (grow: number) => {
    on.beginPath();
    on.moveTo(1.5 * u - grow, -grow);
    on.lineTo(length - 7 * u + grow, -grow);
    on.lineTo(length - 1 * u + grow, tall + grow);
    on.lineTo(4.5 * u - grow, tall + grow);
    on.closePath();
  };
  if (!lit) {
    // Lying on the glass or the frame, it all but touches.
    on.save();
    on.shadowColor = "rgb(0 0 0 / 0.5)";
    on.shadowBlur = 5 * dpr;
    on.shadowOffsetY = 2 * dpr;
    edge(0);
    on.fillStyle = "#131216";
    on.fill();
    on.restore();
  }
  on.save();
  edge(0);
  on.clip();
  on.fillStyle = lit ? "#1d1617" : "#17161a";
  on.fillRect(0, 0, length, tall);
  fog(on, 0, frame * leader * 0.86, tall);
  fog(on, length, length - frame * Math.min(0.6, leader * 0.86), tall);

  load.forEach((arrived, k) => {
    const x = frameStart(cut, k + 1);
    on.save();
    on.beginPath();
    on.roundRect(x, top, frame, high, 2.5 * u);
    on.clip();
    on.translate(x, top);
    paintPage(on, shot, line, arrived, frame);
    // Slide film: a little warm at the top, a little dense at the corners.
    const warm = on.createLinearGradient(0, 0, frame * 0.4, high);
    warm.addColorStop(0, "rgb(255 238 206 / 0.2)");
    warm.addColorStop(1, "rgb(60 34 30 / 0.07)");
    on.fillStyle = warm;
    on.fillRect(0, 0, frame, high);
    const dense = on.createRadialGradient(frame / 2, high / 2, high * 0.55, frame / 2, high / 2, frame * 0.62);
    dense.addColorStop(0, "rgb(30 16 12 / 0)");
    dense.addColorStop(1, "rgb(30 16 12 / 0.22)");
    on.fillStyle = dense;
    on.fillRect(0, 0, frame, high);
    on.restore();
    on.strokeStyle = "rgb(0 0 0 / 0.7)";
    on.lineWidth = 1;
    on.beginPath();
    on.roundRect(x, top, frame, high, 2.5 * u);
    on.stroke();
  });

  // Edge print: each frame's number and its arrow, and the maker's bars, in the amber film is printed with.
  on.strokeStyle = on.fillStyle = "#f0ac45";
  for (let n = 1; n <= FRAMES; n++) {
    const x = frameStart(cut, n);
    const size = 1.02 * u;
    const y = tall - 7.1 * u;
    on.lineWidth = 0.95;
    on.lineJoin = "round";
    [...String(n)].forEach((digit, k) => {
      on.save();
      on.translate(x + frame * 0.07 + k * 5.2 * size, y);
      on.scale(size, size);
      on.stroke(new Path2D(DIGITS[Number(digit)]));
      on.restore();
    });
    on.beginPath();
    on.moveTo(x + frame * 0.15, y + 0.6 * u);
    on.lineTo(x + frame * 0.15 + 4.6 * u, y + 3 * u);
    on.lineTo(x + frame * 0.15, y + 5.4 * u);
    on.fill();
    let bar = x + frame * 0.56;
    for (const [w, gap] of [[1, 1.4], [2.4, 1.2], [1, 2.6], [1, 1.2], [3, 1.4], [1, 1.2], [1, 2.4], [2, 1.2], [1, 1.2]]) {
      on.fillRect(bar, y, w * u, 5.6 * u);
      bar += (w + gap) * u;
    }
  }
  if (!lit) {
    // No light behind it: its pictures are only what the room gives back through them.
    on.fillStyle = "rgb(17 16 21 / 0.66)";
    on.fillRect(0, 0, length, tall);
  }

  // The curl across its width, and the long slow waves a length of film lies in.
  const curl = on.createLinearGradient(0, 0, 0, tall);
  for (const [at, colour] of [
    [0, "rgb(255 255 255 / 0.26)"],
    [0.05, "rgb(255 255 255 / 0.1)"],
    [0.2, "rgb(255 255 255 / 0)"],
    [0.8, "rgb(0 0 0 / 0)"],
    [1, "rgb(0 0 0 / 0.34)"],
  ] as const)
    curl.addColorStop(at, colour);
  on.fillStyle = curl;
  on.fillRect(0, 0, length, tall);
  for (let x = frame * 0.5, k = 0; x < length; x += frame * (k % 2 ? 2.3 : 1.7), k++) {
    const wide = frame * (0.34 + (k % 3) * 0.1);
    const wave = on.createLinearGradient(x, 0, x + wide, wide * 0.1);
    const strong = lit ? 0.07 : 0.15;
    wave.addColorStop(0, "rgb(255 255 255 / 0)");
    wave.addColorStop(0.45, `rgb(255 255 255 / ${strong})`);
    wave.addColorStop(0.56, `rgb(255 255 255 / ${strong * 0.7})`);
    wave.addColorStop(1, "rgb(255 255 255 / 0)");
    on.fillStyle = wave;
    on.fillRect(x, 0, wide, tall);
  }
  on.restore();

  // The perforations, cut through: rows of eight to a frame, in step along the whole film.
  const step = (frame * PITCH) / PERFS;
  const perf = { w: step * 0.58, h: 10 * u, y: 9 * u };
  const first = (frameStart(cut, 1) - step * 0.2) % step;
  const holes = new Path2D();
  for (let x = first; x < length - 6 * u; x += step) {
    holes.roundRect(x, perf.y, perf.w, perf.h, 2.2 * u);
    holes.roundRect(x, tall - perf.y - perf.h, perf.w, perf.h, 2.2 * u);
  }
  on.globalCompositeOperation = "destination-out";
  on.fill(holes);
  on.globalCompositeOperation = "source-over";
  // Film has a thickness: the far lip of each hole catches the light.
  on.strokeStyle = lit ? "rgb(255 220 170 / 0.5)" : "rgb(255 255 255 / 0.17)";
  on.lineWidth = 0.7;
  on.stroke(holes);
  on.strokeStyle = "rgb(255 255 255 / 0.34)";
  on.beginPath();
  on.moveTo(2 * u, 0.4);
  on.lineTo(length - 7 * u, 0.4);
  on.stroke();
}
