import type { CSSProperties } from "react";
import { Brief } from "@/components/parts/brief";
import { SectionHeading } from "@/components/parts/section-heading";
import { HeadedScene } from "@/components/site/deferred-objects";
import { homeGlance } from "@/content/stretch/glance";
import { work, type HeadedBar } from "@/content/stretch/work";

const { heading, line, nouns, ends } = work.headed;

/** The id of a strand, which its end in the lead controls. */
export const strandId = (index: number) => `strand-${index}`;

/**
 * Where I'm headed (DESIGN.md "The homepage, in order" 5; the Take D prototype): the section heading, the lead, whose
 * three ends each light their strand below, and the three strands, each with its heading, line and story link. A strand's
 * rule draws as it assembles; lit, it takes its strand's colour (habits.css). the three are cords
 * laid into one rope (headed-scene.tsx), and each says what he wants to get better at next (glance.ts). The anchor stays `#how-i-work`.
 */
export function WhereImHeaded({ bars = work.headed.bars }: { /** The worst-case fixture passes its own. */ bars?: readonly HeadedBar[] }) {
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading">
      <HeadedScene
        line={line}
        nouns={nouns}
        ends={ends}
        aims={homeGlance.headed.map(({ title }) => title)}
        controls={bars.map((_, index) => strandId(index))}
        heading={<SectionHeading id="headed-heading">{heading}</SectionHeading>}
        parts={
          <ol className="headed__parts" data-asm="0.55">
            {bars.map((bar, index) => {
              const next = homeGlance.headed[index];
              return (
                <li key={bar.label} id={strandId(index)} data-part={strandId(index)} style={{ "--i": index } as CSSProperties}>
                  {/* The strand's line, where its cord cannot be drawn (headed.css). */}
                  <span className="headed__strand" aria-hidden="true" />
                  <h3>{next ? <Brief short={next.title} /> : bar.title}</h3>
                  <p>{next ? <Brief short={next.text} /> : bar.soFar.text}</p>
                </li>
              );
            })}
          </ol>
        }
      />
    </section>
  );
}
