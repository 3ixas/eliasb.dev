import { assemble, type Assembly, type Pose, type Track } from "@/components/parts/assembly-engine";

/*
 * How the drawn objects are put together as they come up the screen: every one that is not a crafted object, which has a
 * build of its own (plotter-sheet-build.ts and its like). Each is a line or two in one table: its pieces, how far from
 * its place each starts, and when they set off. Pieces come a short way, along the ground or up from it, and never from
 * overhead. A piece's own place, turn and size in the stylesheet are where it ends.
 */

/** Pieces that come together: how far off they start (px, degrees, a share of their size), and when. */
type Pieces = {
  of: string;
  x?: number;
  y?: number;
  turn?: number;
  scale?: number;
  /** When the first sets off and the last is home; between them they share the time, each on its way before the last is still. */
  from?: number;
  until?: number;
};

const BUILDS: Readonly<Record<string, readonly Pieces[]>> = {
  /* BNP Paribas */
  ".fs__obj": [{ of: ".fs__plateBox", x: -30, turn: -4, until: 0.6 }, { of: ".fs__stripBox .fs__art", x: 54, from: 0.14, until: 0.8 }, { of: ".fs__state, .fs__lab", from: 0.55, until: 1 }],
  ".pt__obj": [{ of: ".pt__bay", y: 26, until: 0.7 }, { of: ".pt__slip", x: 46, turn: 9, from: 0.3, until: 0.8 }, { of: ".pt__stamp", scale: 1.35, from: 0.62, until: 1 }],
  ".tp__obj": [{ of: ".tp__paper", x: -34, y: 18, turn: -5, until: 0.76 }, { of: ".tp__pin", x: 14, y: 14, scale: 1.25, from: 0.6, until: 1 }],
  /* Joveen */
  ".st__obj": [{ of: ".st__layer", x: 34, y: 34, until: 0.86 }, { of: ".st__onto", from: 0.4, until: 0.9 }, { of: ".st__names li", x: 14, from: 0.36, until: 1 }],
  ".dw__obj": [{ of: ".dw__drawer", x: -64, until: 0.86 }, { of: ".dw__log li", from: 0.24, until: 1 }],
  ".dv__obj": [{ of: ".dv__dev", y: 34, turn: 2, until: 0.8 }, { of: ".dv__tick", scale: 0.4, from: 0.4, until: 1 }],
  /* Optegra */
  ".ps__obj": [{ of: ".ps__at--0", x: -30, turn: 7, until: 0.8 }, { of: ".ps__at--1", x: 44, turn: -8, from: 0.2, until: 1 }],
  ".rl__obj": [{ of: ".rl__t", x: 48, turn: 4, until: 0.8 }, { of: ".rl__balls i", scale: 0.4, from: 0.14, until: 0.86 }, { of: ".rl__tick", scale: 0.4, from: 0.44, until: 1 }],
  ".sp__obj": [{ of: ".sp__print--0", x: -38, turn: -5, until: 0.66 }, { of: ".sp__print--1", x: 38, turn: 5, from: 0.12, until: 0.78 }, { of: ".sp__fork", from: 0.4, until: 0.8 }, { of: ".sp__pile i", x: 26, turn: 6, from: 0.3, until: 0.9 }, { of: ".sp__pencil", x: 52, y: 14, turn: 7, from: 0.42, until: 1 }],
  /* The case studies */
  ".prd-sheet": [{ of: ".prd-sheet", y: 26, turn: 2.4, until: 0.7 }, { of: ".prd-sheet > *", y: 10, from: 0.24, until: 1 }],
  ".case-obj--rc": [{ of: ".tro-rc__slip", x: 40, y: 20, turn: 6, until: 0.8 }, { of: ".case-seg > *", from: 0.4, until: 1 }],
  ".tlink-folder": [{ of: ".tlink__print", x: -34, turn: -5, until: 0.66 }, { of: ".tlink__label", x: 40, turn: 2, from: 0.14, until: 0.8 }, { of: ".tlink__map", scale: 0.86, from: 0.4, until: 1 }],
  ".case-obj--tp": [{ of: ".atp__ev", x: -34, until: 0.86 }, { of: ".atp__read > div", y: 12, from: 0.2, until: 0.9 }, { of: ".atp__head", from: 0.7, until: 1 }],
  ".case-obj--sr": [{ of: ".asr__svg:not(.asr__svg--plate)", until: 0.6 }, { of: ".asr__svg--plate", x: 26, y: 22, from: 0.08, until: 1 }],
  ".case-obj--tc": [{ of: ".ft-card", x: -26, y: 20, turn: -4, until: 0.6 }, { of: ".ft-card__row", x: -14, from: 0.2, until: 0.92 }, { of: ".ft-card__total", from: 0.74, until: 1 }],
  ".case-obj--sx": [{ of: ".fsx__div", y: 46, until: 0.76 }, { of: ".fsx__csv", x: -70, turn: 5, from: 0.4, until: 1 }],
  /* The Work archive */
  ".plate__pic--hs": [{ of: ".hs-board", y: 22, turn: -1.5, until: 0.6 }, { of: ".hs-form", x: -34, from: 0.14, until: 0.72 }, { of: ".hs-card", x: 34, turn: 2, from: 0.28, until: 0.88 }],
  ".plate__pic--ret": [{ of: ".ret-req", x: -34, until: 0.6 }, { of: ".ret-rack", y: 24, from: 0.14, until: 0.7 }, { of: ".ret-w", from: 0.36, until: 0.76 }, { of: ".ret-res", x: 34, from: 0.36, until: 1 }],
  ".plate__pic--apl": [{ of: ".apl-q", x: -34, until: 0.6 }, { of: ".apl-a", x: 34, from: 0.16, until: 0.8 }, { of: ".apl-well", y: 20, from: 0.24, until: 0.84 }, { of: ".apl-quill", x: 40, y: 10, from: 0.36, until: 1 }],
  /* The homepage's last shelf, and its other projects */
  ".still": [
    { of: '[data-thing="print"]', x: -26, turn: -6, until: 0.6 },
    { of: '[data-thing="book"]', x: 30, turn: 4, from: 0.16, until: 0.78 },
    { of: '[data-thing="ticket"]', x: 34, turn: 9, from: 0.34, until: 1 },
    { of: ".still__shade", from: 0.2, until: 0.96 },
  ],
  ".pictured": [{ of: ".pictured__shot", x: -22, turn: -2.5, until: 1 }],
};

/** Leaves slowly, arrives slowly: something with a little weight. */
const HOME = "cubic-bezier(.4,0,.2,1)";
/** Of a group's time, how much each piece takes when there are several. */
const TAKES = 0.55;
/** On a phone everything stands nearer its place. */
const NARROW = 0.6;

function tracksOf(object: HTMLElement, pieces: readonly Pieces[]): Track[] {
  const near = window.innerWidth <= 720 ? NARROW : 1;
  return pieces.flatMap(({ of, x = 0, y = 0, turn = 0, scale = 1, from = 0, until = 1 }) => {
    const all = object.matches(of) ? [object] : [...object.querySelectorAll<HTMLElement>(of)].filter((piece) => piece.getClientRects().length);
    const takes = all.length > 1 ? (until - from) * TAKES : until - from;
    const apart = all.length > 1 ? (until - from - takes) / (all.length - 1) : 0;
    return all.map((piece, index): Track => {
      const own = getComputedStyle(piece);
      const [left = "0px", up = "0px"] = own.translate === "none" ? [] : own.translate.split(" ");
      const turned = own.rotate === "none" ? "0deg" : own.rotate;
      const size = own.scale === "none" ? 1 : Number.parseFloat(own.scale);
      const at = from + index * apart;
      const opacity = Number(own.opacity);
      const start: Pose = {
        ...((x || y) && { translate: `calc(${left} + ${x * near}px) calc(${up} + ${y * near}px)` }),
        ...(turn && { rotate: `calc(${turned} + ${turn}deg)` }),
        ...(scale !== 1 && { scale: String(size * scale) }),
      };
      const whole: Pose = { ...((x || y) && { translate: `${left} ${up}` }), ...(turn && { rotate: turned }), ...(scale !== 1 && { scale: String(size) }) };
      return {
        part: [piece],
        keys: [
          { at, ...start, opacity: 0, ease: HOME },
          // Solid early, so it is seen to come and not to fade.
          { at: at + takes * 0.4, opacity },
          { at: at + takes, ...whole, opacity },
        ],
      };
    });
  });
}

/**
 * BNP Paribas's price line (price-line.css): a sheet of the page's own colour stands over what the scroll has yet to
 * draw, and is slid down off the drawing.
 */
const uncover = (line: HTMLElement) =>
  assemble(line, {
    tracks: () => [{ part: [line.querySelector<HTMLElement>(".essay__cover")!], keys: [{ at: 0, transform: "translateY(0px)", opacity: 1 }, { at: 1, transform: `translateY(${line.offsetHeight}px)`, opacity: 1 }] }],
    range: () => ({ start: window.innerHeight * 0.26, length: line.offsetHeight }),
    exact: true,
  });

/** Builds every drawn object in `page`; returns how to stop. */
export function buildObjects(page: ParentNode & Node) {
  const builds = new Map<HTMLElement, Assembly>();
  const build = () => {
    const each = (name: string, start: (object: HTMLElement) => Assembly) =>
      page.querySelectorAll<HTMLElement>(name).forEach((object) => builds.has(object) || builds.set(object, start(object)));
    for (const [name, pieces] of Object.entries(BUILDS)) each(name, (object) => assemble(object, { tracks: () => tracksOf(object, pieces) }));
    each(".essay__along", uncover);
  };
  build();
  // An object, or some of its pieces, can be swapped for a twin once the page has been sent whole (deferred.tsx): it is
  // built afresh from the twin's. One already whole stays whole.
  const swapped = new MutationObserver((changes) => {
    const taken = changes.filter(({ removedNodes }) => [...removedNodes].some((node) => node instanceof Element)).map(({ target }) => target);
    const gone = taken.length ? [...builds.keys()].filter((object) => !object.isConnected || taken.some((target) => object.contains(target))) : [];
    if (!gone.length) return;
    gone.forEach((object) => {
      builds.get(object)!.stop();
      builds.delete(object);
    });
    build();
  });
  swapped.observe(page, { childList: true, subtree: true });
  return () => {
    swapped.disconnect();
    builds.forEach((each) => each.stop());
  };
}
