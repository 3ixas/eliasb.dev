import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { HeadedScene } from "@/components/site/deferred-objects";
import { work } from "@/content/stretch/work";

const { heading, line, intro } = work.headed;

/** A point: its phrase to remember, and the rest of it. */
export type Point = { aim: string; rest: string };

/**
 * Where I'm headed (DESIGN.md "The homepage, in order"): the heading, one line, and the three things he is working
 * towards, each of whose phrases draws its cord out of the rope they are laid into (headed-scene.tsx). The anchor stays
 * `#how-i-work`.
 */
export function WhereImHeaded({ towards = work.headed.towards }: { /** The worst-case fixture passes its own. */ towards?: readonly Point[] }) {
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading">
      <HeadedScene
        heading={
          <SectionHeading id="headed-heading" mark={sectionMarks["how-i-work"]}>
            {heading}
          </SectionHeading>
        }
        line={line}
        intro={intro}
        towards={towards}
      />
    </section>
  );
}
