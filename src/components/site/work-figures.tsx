import type { CSSProperties } from "react";

/*
 * The figures beside Work's pictures and on their backs (DESIGN.md "Figures"; Take D 4), each in its own unit and
 * drawn on the server: working days crossed off a calendar and a filmstrip of a load (the dials are work-dials.tsx).
 * Each is hidden from assistive technology; the block it sits in is named by its description. Their arrival reads --t
 * (the words' assembly) or --pl (the picture's play) in work.css.
 */

/** Working days crossed off a two-week sheet: `days` of its ten. */
export function Calendar({ days }: { days: number }) {
  return (
    <span className="cal" style={{ "--n": days } as CSSProperties}>
      <span className="cal__rings">
        <i />
        <i />
      </span>
      {Array.from({ length: 10 }, (_, day) => (day < days ? <i key={day} className="is-x" style={{ "--k": day } as CSSProperties} /> : <i key={day} />))}
    </span>
  );
}

/** A load as a filmstrip, a frame for each tenth of the old load: whole by frame `whole`; the rest is the time saved. */
export function Filmstrip({ frames, whole }: { frames: number; whole: number }) {
  return (
    <span className="jt__strip">
      {Array.from({ length: frames }, (_, frame) => (
        <i key={frame} className={frame < whole ? "jt__f" : "jt__f is-saved"} style={{ "--k": frame, "--fill": Math.min(1, (frame + 1) / whole).toFixed(3) } as CSSProperties} />
      ))}
    </span>
  );
}

/** Repeated drawn parts (tiles, squares, cells): `count` of them, each told its index as --k; `kind` names one's class. */
export function Repeat({ count, kind }: { count: number; kind?: (index: number) => { className?: string; style?: CSSProperties } | undefined }) {
  return Array.from({ length: count }, (_, index) => {
    const own = kind?.(index);
    return <i key={index} className={own?.className} style={{ "--k": index, ...own?.style } as CSSProperties} />;
  });
}
