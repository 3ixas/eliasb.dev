import { type AssemblyKind, assemblyKind, smooth } from "@/components/parts/assembly";
import { type Assembly, assemble, type Key, type Pose, type Track } from "@/components/parts/assembly-engine";
import { whenIdle } from "@/components/parts/when-idle";

/**
 * The scroll assembly of everything whose stylesheet builds it from --a (DESIGN.md "Motion"). Writing --a as the page
 * scrolls restyles everything inside a thing and paints its shadows and paper grain again on every frame, and where one
 * object leaves as the next arrives, twice over. So --a is never written while the page scrolls: each thing is posed once,
 * unseen, from 0 to 1, in a quiet moment, what its HTML parts do is read back, and the assembly engine plays that as
 * native animations of `transform`, `translate`, `scale` and `opacity`, which no frame has to style or paint.
 *
 * What cannot be moved without painting is simplified. A wipe (`clip-path` or a mask that starts shut) comes in as a
 * fade over the same stretch of the scroll, a part slid by `left` is moved instead, and a shadow keeps its resting
 * shape. A drawing whose own shapes move inside its `<svg>` rises into place whole.
 */

/** How many poses are read: enough that a path between them reads as the curve it is. */
const POSES = 48;
/** The poses in which a part that moves is looked for. */
const LOOKS = [0, 0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92, 1];
/** How far a drawing rises, in px, and by when it is in place. */
const RISE = 28;
const RISEN = 0.62;

type Read = {
  transform: string;
  translate: string;
  scale: string;
  opacity: string;
  left: number;
  shut: string;
};

function read(element: Element): Read {
  const style = getComputedStyle(element);
  const positioned = style.position === "absolute" || style.position === "relative";
  return {
    transform: style.transform,
    translate: style.translate,
    scale: style.scale,
    opacity: style.opacity,
    left: positioned ? Number.parseFloat(style.left) || 0 : 0,
    shut: `${style.clipPath} ${style.maskImage}`,
  };
}
const same = (a: Read, b: Read) => a.transform === b.transform && a.translate === b.translate && a.scale === b.scale && a.opacity === b.opacity && Math.abs(a.left - b.left) < 0.5 && a.shut === b.shut;

/** Whether an element is inside a drawing, where nothing can move without the drawing being painted again. */
const drawn = (element: Element) => element instanceof SVGElement && element.ownerSVGElement !== null;

/** The movement as keys, without the poses that a straight run between their neighbours already gives. */
function keysOf(poses: readonly Pose[]): Key[] {
  const text = poses.map((pose) => JSON.stringify(pose));
  return poses.flatMap((pose, i) => (i > 0 && i < poses.length - 1 && text[i] === text[i - 1] && text[i] === text[i + 1] ? [] : [{ ...pose, at: i / (poses.length - 1) }]));
}

/** How much sooner a part sets off than its stylesheet says, and how much later it is home, as shares of the build. */
const SOONER = 0.1;
const LATER = 0.12;
/**
 * The time a part keeps. A stylesheet moves its parts at one speed inside their own stretch of `--a`, so each would start
 * and stop dead, one after another. Here each gets a longer stretch, which runs into its neighbours', and gathers way and
 * slows down inside it: the same path, flowing.
 */
function flowing(poses: readonly Pose[]): string | undefined {
  const text = poses.map((pose) => JSON.stringify(pose));
  const last = poses.length - 1;
  const from = Math.max(0, text.findIndex((pose) => pose !== text[0]) - 1) / last;
  const until = Math.min(last, text.findLastIndex((pose) => pose !== text[last]) + 1) / last;
  if (until <= from) return;
  const [leaves, home] = [Math.max(0, from - SOONER), Math.min(1, until + LATER)];
  const points = Array.from({ length: poses.length }, (_, i) => {
    const t = Math.min(1, Math.max(0, (i / last - leaves) / (home - leaves)));
    return (from + (until - from) * smooth(t)).toFixed(4);
  });
  return `linear(${points.join(", ")})`;
}

/** What a part did through its poses, as movement that needs no painting; nothing if it did not move. */
function posesOf(reads: readonly Read[]): Pose[] | null {
  const whole = reads[reads.length - 1];
  const moves = (of: (pose: Read) => unknown) => reads.some((pose) => of(pose) !== of(whole));
  const slides = reads.some((at) => Math.abs(at.left - whole.left) >= 0.5) && whole.translate === "none";
  // A wipe: shut at the start, open from the pose it first moves to the one it last does.
  const wiped = moves((at) => at.shut) && !moves((at) => at.opacity) && /100%|transparent 0%/.test(reads[0].shut);
  const from = reads.findIndex((at) => at.shut !== reads[0].shut) - 1;
  const to = reads.findIndex((_, i) => reads.slice(i).every((later) => later.shut === whole.shut));
  const turns = moves((at) => at.transform);
  const shifts = moves((at) => at.translate);
  const scales = moves((at) => at.scale);
  const fades = moves((at) => at.opacity);
  if (!slides && !wiped && !turns && !shifts && !scales && !fades) return null;
  return reads.map((at, i) => ({
    ...(turns && { transform: at.transform }),
    ...(shifts && { translate: at.translate }),
    ...(slides && { translate: `${(at.left - whole.left).toFixed(1)}px 0` }),
    ...(scales && { scale: at.scale }),
    ...(fades && { opacity: Number(at.opacity) }),
    ...(wiped && {
      opacity: Number((Number(whole.opacity) * Math.min(1, Math.max(0, (i - from) / Math.max(1, to - from)))).toFixed(3)),
    }),
  }));
}

/**
 * Poses the thing from 0 to 1, reads back what each part does and leaves it whole, also if it is called off half way. It
 * yields after each pose, since a pose restyles all of the thing.
 */
function* bake(thing: HTMLElement, picture: boolean): Generator<void, Track[]> {
  const own = [thing, ...thing.querySelectorAll("*")].filter((element) => element === thing || element.parentElement?.closest("[data-asm]") === thing);
  const pose = (at: number) => {
    thing.style.setProperty("--a", smooth(at).toFixed(4));
    thing.dataset.asmState = at < 1 ? "assembling" : "whole";
  };
  const looks: Read[][] = [];
  const reads: Read[][] = [];
  let moving: Element[] = [];
  let parts: Element[] = [];
  thing.dataset.posing = "";
  try {
    for (const at of LOOKS) {
      pose(at);
      looks.push(own.map(read));
      yield;
    }
    moving = own.filter((_, i) => looks.some((look) => !same(look[i], looks[0][i])));
    parts = moving.filter((element) => !drawn(element));
    reads.push(...parts.map(() => []));
    for (let i = 0; parts.length && i < POSES; i++) {
      pose(i / (POSES - 1));
      parts.forEach((part, k) => reads[k].push(read(part)));
      yield;
    }
  } finally {
    thing.style.removeProperty("--a");
    delete thing.dataset.asmState;
    delete thing.dataset.posing;
  }

  const tracks: Track[] = parts.flatMap((part, k) => {
    const poses = posesOf(reads[k]);
    return poses ? [{ part: [part as HTMLElement], keys: keysOf(poses), time: flowing(poses) }] : [];
  });
  // A drawing whose shapes were to move comes in whole, unless a part that moves already carries it.
  const carried = (drawing: Element) => parts.some((part) => part !== thing && part.contains(drawing));
  const drawings = new Set(moving.filter(drawn).map((shape) => outermost(shape)));
  for (const drawing of drawings) {
    if (carried(drawing)) continue;
    const down = picture ? { translate: `0 ${RISE}px` } : {};
    const up = picture ? { translate: "0 0" } : {};
    tracks.push({
      part: [drawing as unknown as HTMLElement],
      keys: [
        { ...down, opacity: 0, at: 0, ease: "cubic-bezier(.2,.7,.3,1)" },
        { ...up, opacity: 1, at: RISEN },
      ],
    });
  }
  return tracks;
}

function outermost(shape: Element) {
  let drawing = shape as SVGElement;
  while (drawing.ownerSVGElement) drawing = drawing.ownerSVGElement;
  return drawing;
}

/** The stretch of page a thing stands still in while it is built (`data-stay`), if it has one. */
const stayOf = (thing: HTMLElement) => {
  const stay = thing.closest<HTMLElement>("[data-stay]");
  return stay && getComputedStyle(thing).position === "sticky" ? stay : null;
};

/**
 * The scroll a thing builds over, in px from its top reaching the foot of the screen. A picture starts as its
 * first part comes into view and is whole once it stands well above the middle, so its build takes most of a screen of
 * scroll and all of it is seen, however tall it is.
 */
function rangeOf(thing: HTMLElement, kind: AssemblyKind) {
  const height = window.innerHeight;
  const tall = thing.offsetHeight;
  const stay = stayOf(thing);
  if (stay) {
    const start = Math.min(tall, height) * 0.3;
    return { start, length: height - (parseFloat(getComputedStyle(thing).top) || 0) + (stay.offsetHeight - tall) * 0.92 - start };
  }
  // Whatever sits too near the page's end to get there finishes at the page's foot.
  const atFoot = thing.getBoundingClientRect().top - (document.documentElement.scrollHeight - height - window.scrollY) + 8;
  if (kind.picture) {
    const start = Math.min(tall, height) * 0.1;
    const whole = Math.min(height * 0.96, (height + tall) / 2 + height * 0.14, height - atFoot);
    return { start: Math.min(start, whole - 80), length: Math.max(80, whole - start) };
  }
  const start = height * 0.06;
  return {
    start,
    length: Math.max(80, Math.min(kind.k * 0.82 * height, height - start - atFoot)),
  };
}

/** How long posing may take of one quiet moment, in ms, and how long the page has to have been still first. */
const SLICE = 5;
const STILL_MS = 150;

/**
 * Assembles every `things` element with the scroll. Each is posed off the window and while the page is still, nearest
 * first, so no pose is seen and none takes from a frame of the scroll. One the scroll reaches first stays whole, as it is
 * without script, and is posed once it has gone by.
 */
export function bakeAssemblies(things: readonly HTMLElement[]) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const laid = new Map<HTMLElement, Assembly>();
  const waiting = new Set<HTMLElement>();
  let posing: { thing: HTMLElement; poses: Generator<void, Track[]> } | null = null;
  let alive = true;
  let turning = false;
  let moved = -STILL_MS;

  /** How far a thing is off the window, in px; 0 is on it. */
  const away = (thing: HTMLElement) => {
    const box = thing.getBoundingClientRect();
    return Math.max(0, box.top - window.innerHeight, -box.bottom);
  };
  const next = () => {
    const [nearest] = [...waiting]
      .map((thing) => ({ thing, off: away(thing) }))
      .filter(({ off }) => off > 0)
      .sort((a, b) => a.off - b.off);
    if (!nearest) return;
    const { thing } = nearest;
    waiting.delete(thing);
    laid.get(thing)?.stop();
    laid.delete(thing);
    if (!reduced.matches && thing.getClientRects().length) posing = { thing, poses: bake(thing, assemblyKind(thing.dataset.asm).picture) };
  };
  /** Leaves the thing being posed whole, to be posed again later. */
  const putBack = () => {
    if (!posing) return;
    posing.poses.return([]);
    waiting.add(posing.thing);
    posing = null;
  };
  const turn = () => {
    turning = false;
    if (!alive) return;
    // The page may have moved before there was anything to pose, and then nothing else asks again once it is still.
    if (performance.now() - moved < STILL_MS) return again();
    if (!posing) next();
    const until = performance.now() + SLICE;
    while (posing && performance.now() < until) {
      const { thing, poses } = posing;
      const step = poses.next();
      if (!step.done) continue;
      posing = null;
      const kind = assemblyKind(thing.dataset.asm);
      if (step.value.length) laid.set(thing, assemble(stayOf(thing) ?? thing, { tracks: step.value, range: () => rangeOf(thing, kind) }));
    }
    if (posing || [...waiting].some((thing) => away(thing) > 0)) queue();
  };
  const queue = () => {
    if (turning || !alive) return;
    turning = true;
    whenIdle(turn);
  };
  let rest = 0;
  /** Asks again once the page has been still. */
  const again = () => {
    window.clearTimeout(rest);
    rest = window.setTimeout(queue, STILL_MS + 10);
  };
  const onScroll = () => {
    moved = performance.now();
    if (posing && away(posing.thing) < window.innerHeight) putBack();
    if (posing || waiting.size) again();
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // A thing's own size sets its poses, so one that changes by a pixel is posed again; the first report is its first.
  const sizes = new Map<HTMLElement, string>();
  const resized = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const thing = target as HTMLElement;
      const size = `${Math.round(contentRect.width)} ${Math.round(contentRect.height)}`;
      if (sizes.get(thing) === size) continue;
      sizes.set(thing, size);
      if (posing?.thing === thing) putBack();
      waiting.add(thing);
    }
    queue();
  });
  things.forEach((thing) => resized.observe(thing));

  // Run again plays an object from its own clock, so its scroll steps aside until that is done.
  const replayed = new MutationObserver((records) => {
    for (const { target } of records) {
      const object = target as HTMLElement;
      const thing = object.closest<HTMLElement>("[data-asm]");
      if (thing) laid.get(thing)?.setAside("run" in object.dataset || "sent" in object.dataset);
    }
  });
  things.forEach((thing) =>
    replayed.observe(thing, {
      attributes: true,
      attributeFilter: ["data-run", "data-sent"],
      subtree: true,
    }),
  );

  return () => {
    alive = false;
    putBack();
    window.clearTimeout(rest);
    window.removeEventListener("scroll", onScroll);
    resized.disconnect();
    replayed.disconnect();
    laid.forEach((assembly) => assembly.stop());
  };
}
