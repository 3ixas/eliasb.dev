import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { work } from "@/content/stretch/work";

const { heading, line, intro } = work.headed;

/** A point: its phrase to remember, and the rest of it. */
type Point = { aim: string; rest: string };

/**
 * Where I'm headed (DESIGN.md "The homepage, in order"): the heading, one line, and the three things he is working
 * towards, each under a line of its own colour. The anchor stays `#how-i-work`. Styles are in headed.css.
 */
export function WhereImHeaded({ towards = work.headed.towards }: { /** The worst-case fixture passes its own. */ towards?: readonly Point[] }) {
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading">
      <div className="frame">
        <SectionHeading id="headed-heading" mark={sectionMarks["how-i-work"]}>
          {heading}
        </SectionHeading>
        <p className="headed__lead">{line}</p>
        <p className="headed__intro" id="headed-intro">
          {intro}
        </p>
        <ul className="headed__parts" aria-labelledby="headed-intro">
          {towards.map(({ aim, rest }) => (
            <li key={aim}>
              <p>
                <span className="headed__aim">{aim}</span>
                {rest}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
