/*
 * BNP Paribas's stage on the homepage (calm climb, run 45; `?stage=a|b`, default a under `?v=1`, `0` the run before):
 * the row is a tall track and the sheet holds still in it while the scroll moves the camera. Each step of the scroll is
 * one beat, one move of the sheet's own build (plotter-sheet-build.ts, re-timed and not redrawn) and then a hold while
 * one line says what is showing; then it lets go. Whether the stage holds is the stylesheet's (plotter-stage.css): with
 * reduced motion or no script there is no track, and the lines stand under the sheet in order.
 */

export type Pacing = "a" | "b";

/** A move: from `s` to `until` of the scroll through the track, the build goes from `from` to `to`. */
type Move = { s: number; until: number; from: number; to: number };
/** The beats: the build's moves, when the sheet turns over to its back, and when each line shows. */
type Beats = { moves: readonly Move[]; turn: readonly [number, number]; lines: readonly (readonly [number, number])[] };

/**
 * Where each beat rests in the build: on the desk with its run in ink (0.05), the layers home on the wall of pins
 * (0.32), one price taut and the readout full (0.47), and face on with the clip on (0.83, the build done).
 * The track starts half a screen before the stage holds, so the first move is under way as it arrives.
 */
const pacings: Record<Pacing, Beats> = {
  a: {
    moves: [
      { s: 0, until: 0.14, from: 0, to: 0.05 },
      { s: 0.27, until: 0.44, from: 0.05, to: 0.32 },
      { s: 0.56, until: 0.67, from: 0.32, to: 0.47 },
      { s: 0.77, until: 0.87, from: 0.47, to: 0.83 },
    ],
    turn: [0.87, 0.93],
    lines: [
      [0.15, 0.27],
      [0.45, 0.56],
      [0.68, 0.77],
      [0.94, 2],
    ],
  },
  b: {
    moves: [
      { s: 0, until: 0.32, from: 0, to: 0.32 },
      { s: 0.5, until: 0.64, from: 0.32, to: 0.47 },
      { s: 0.75, until: 0.86, from: 0.47, to: 0.83 },
    ],
    turn: [0.86, 0.92],
    lines: [
      [0.33, 0.5],
      [0.65, 0.75],
      [0.93, 2],
    ],
  },
};

/** Slow away and slow home, so each move has weight and the holds have none. */
const weighty = (t: number) => t * t * (3 - 2 * t);
const along = (s: number, from: number, until: number) => weighty(Math.min(1, Math.max(0, (s - from) / (until - from))));
/** How long a line takes to come and go, in the scroll's share. */
const FADE = 0.015;

export function pacingOf(root: HTMLElement): Pacing | null {
  const stage = root.dataset.stage;
  return stage === "a" || stage === "b" ? stage : null;
}

/** How far the build is for how far the scroll is through the track. */
export function paced(pacing: Pacing) {
  const { moves } = pacings[pacing];
  return (s: number) => {
    let b = moves[0].from;
    for (const move of moves) if (s >= move.s) b = move.from + (move.to - move.from) * along(s, move.s, move.until);
    return b;
  };
}

/**
 * What the stage shows beside the build at `s`: the turn to the back (--rv, as a press turns it), each line's opacity, and
 * the words, which arrive with the first beat. Only while the track is laid; otherwise everything is left as it stands.
 */
export function stagePainter(pacing: Pacing, { picture, room, words, lines }: { picture: HTMLElement; room: HTMLElement; words: HTMLElement | null; lines: HTMLElement[] }) {
  const { turn, lines: shown } = pacings[pacing];
  let last = "";
  return (s: number) => {
    if (!room.offsetHeight) return;
    const rv = along(s, turn[0], turn[1]);
    const opacities = shown.map(([on, off]) => Math.min(along(s, on - FADE, on + FADE), 1 - along(s, off - FADE, off + FADE)));
    const arrived = along(s, 0, 0.1);
    const key = `${rv.toFixed(3)} ${arrived.toFixed(2)} ${opacities.map((o) => o.toFixed(2)).join(" ")}`;
    if (key === last) return;
    last = key;
    // The turn is the scroll's while it moves it; a press between beats still turns it the same way.
    if (rv > 0 || picture.style.getPropertyValue("--rv")) {
      picture.style.setProperty("--rv", rv.toFixed(3));
      picture.toggleAttribute("data-open", rv > 0);
      picture.toggleAttribute("data-shown", rv >= 1);
    }
    opacities.forEach((opacity, k) => {
      const line = lines[k];
      if (!line) return;
      line.style.opacity = opacity.toFixed(2);
      line.toggleAttribute("data-here", opacity > 0.5);
    });
    if (words) words.style.opacity = arrived.toFixed(2);
  };
}
