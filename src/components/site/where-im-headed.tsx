import Link from "next/link";
import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { HeadedScene } from "@/components/site/headed-scene";
import { shownSource, work, type HeadedBar } from "@/content/stretch/work";

const { heading, line, nouns, ends } = work.headed;

/** The id of a strand, which its end in the lead controls. */
export const strandId = (index: number) => `strand-${index}`;

/**
 * Where I'm headed (DESIGN.md "The homepage, in order" 5; the Take D prototype): the section heading, the lead, whose
 * three ends each light their strand below, and the three strands, each with its heading, line and story link. A strand's
 * rule draws as it assembles; lit, it takes its strand's colour (habits.css). Under the calm variant the three are cords
 * laid into one rope (headed-scene.tsx). The anchor stays `#how-i-work`.
 */
export function WhereImHeaded({ bars = work.headed.bars }: { /** The worst-case fixture passes its own. */ bars?: readonly HeadedBar[] }) {
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading">
      <HeadedScene
        line={line}
        nouns={nouns}
        ends={ends}
        titles={bars.map((bar) => bar.title)}
        controls={bars.map((_, index) => strandId(index))}
        heading={
          <SectionHeading id="headed-heading" mark={sectionMarks["how-i-work"]}>
            {heading}
          </SectionHeading>
        }
        parts={
          <ol className="headed__parts" data-asm="0.55">
            {bars.map((bar, index) => {
              const { link } = shownSource(bar.source);
              return (
                <li key={bar.label} id={strandId(index)} data-part={strandId(index)} style={{ "--i": index } as CSSProperties}>
                  {/* Calm climb prototype: the strand's line, where its cord cannot be drawn (headed.css). */}
                  <span className="headed__strand" aria-hidden="true" />
                  <h3>{bar.title}</h3>
                  <p>{bar.soFar.text}</p>
                  <Link className="headed__link" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ol>
        }
      />
    </section>
  );
}
