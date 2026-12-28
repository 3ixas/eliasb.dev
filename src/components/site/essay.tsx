import type { ReactNode } from "react";
import { SectionHeading } from "@/components/parts/section-heading";

/** A point of a chapter: its lead, what it says, and the object that shows it, where one does. */
export type EssayPoint = { key: string; lead: ReactNode; text: ReactNode; object?: ReactNode };

/** Words at the left and the object they are about beside them, or words alone. */
function Row({ words, object }: { words: ReactNode; object?: ReactNode }) {
  return (
    <div className="essay__row">
      <div className="essay__words">{words}</div>
      {object}
    </div>
  );
}

/**
 * A chapter of a long-form page (DESIGN.md "Long-form pages"): its heading beside its own drawing, its paragraphs, then
 * its points, each opening with its lead. The words always start at the page's left, and an object always stands at
 * their right, whether it is the chapter's or a point's. `along` names a chapter whose points stand along one drawing.
 * Styles are in essay.css.
 */
export function EssayChapter({
  id,
  label,
  mark,
  lead,
  paragraphs = [],
  points,
  object,
  along,
}: {
  id: string;
  label: string;
  mark: ReactNode;
  lead?: ReactNode;
  paragraphs?: readonly ReactNode[];
  points?: readonly EssayPoint[];
  object?: ReactNode;
  along?: "line";
}) {
  const list = points && (
    <ul>
      {points.map((point) => (
        <li key={point.key}>
          <Row
            words={
              <>
                <strong>{point.lead}</strong> {point.text}
              </>
            }
            object={point.object}
          />
        </li>
      ))}
    </ul>
  );
  return (
    <section className={along ? `essay__prose essay__prose--${along}` : "essay__prose"} id={id} aria-labelledby={`${id}-heading`} tabIndex={-1}>
      <Row
        words={
          <>
            <SectionHeading id={`${id}-heading`} mark={mark}>
              {label}
            </SectionHeading>
            {lead}
            {paragraphs.map((words, index) => (
              <p key={index}>{words}</p>
            ))}
          </>
        }
        object={object}
      />
      {along ? (
        <div className="essay__along">
          {list}
          <span className="essay__cover" aria-hidden="true" />
        </div>
      ) : (
        list
      )}
    </section>
  );
}
