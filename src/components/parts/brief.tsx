import { Fragment, type ReactNode } from "react";

/** Words cut short for a glance (docs/design/DESIGN.md "Read at a glance"). */
export function Brief({ short }: { short: ReactNode }) {
  return <span className="brief-short">{short}</span>;
}

/** Words with their **starred** ones set to be noticed on the way past: one a screen (docs/design/DESIGN.md "Read at a glance"). */
export function noticed(text: string, say: (text: string) => ReactNode = (words) => words): ReactNode {
  // Split on the stars, every second piece was between two.
  return text.split("**").map((words, index) =>
    index % 2 ? (
      <b key={index} className="noticed">
        {say(words)}
      </b>
    ) : (
      <Fragment key={index}>{words && say(words)}</Fragment>
    ),
  );
}

/** A paragraph or a point by its short form: `null` leaves it out, and none keeps it. */
export function shortened(full: string, short: string | null | undefined, say: (text: string) => ReactNode): ReactNode {
  if (short === undefined) return say(full);
  return <Brief short={short === null ? null : noticed(short, say)} />;
}
