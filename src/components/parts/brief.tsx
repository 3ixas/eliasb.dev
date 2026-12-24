import { Fragment, type ReactNode } from "react";
import { BaselineOnly } from "@/components/parts/baseline-only";
import { CalmOnly } from "@/components/parts/calm-only";

/** What `main`'s page says in full, and the calm variant's short form of it (docs/design/DESIGN.md "Read at a glance"); the stylesheet shows one until the other leaves. */
export function Brief({ full, short }: { full: ReactNode; short: ReactNode }) {
  return (
    <>
      <BaselineOnly>
        <span className="brief-full">{full}</span>
      </BaselineOnly>
      <CalmOnly>
        <span className="brief-short">{short}</span>
      </CalmOnly>
    </>
  );
}

/** Words with their **starred** ones set to be noticed on the way past: one a screen (docs/design/DESIGN.md "Read at a glance"). */
export function noticed(text: string, say: (text: string) => ReactNode = (words) => words): ReactNode {
  // Split on the stars, every second piece was between two.
  return text.split("**").map((words, index) => (index % 2 ? <b key={index} className="noticed">{say(words)}</b> : <Fragment key={index}>{words && say(words)}</Fragment>));
}

/** A paragraph or a point by its short form: `null` leaves it out of the calm variant, and none keeps it. */
export function shortened(full: string, short: string | null | undefined, say: (text: string) => ReactNode): ReactNode {
  if (short === undefined) return say(full);
  return <Brief full={say(full)} short={short === null ? null : noticed(short, say)} />;
}
