import Link from "next/link";
import type { CSSProperties } from "react";
import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { HeadedLead } from "@/components/site/headed-lead";
import { shownSource, work, type HeadedBar } from "@/content/stretch/work";

const { heading, line, nouns, ends } = work.headed;

/** The id of a strand, which its end in the lead controls. */
export const strandId = (index: number) => `strand-${index}`;

/**
 * Where I'm headed (DESIGN.md "The homepage, in order" 5; the Take D prototype): the section heading, the lead, whose
 * three ends each light their strand below, and the three strands, each with its heading, line and story link. A strand's
 * rule draws as it assembles; lit, it takes its strand's colour (habits.css). The anchor stays `#how-i-work`.
 */
export function WhereImHeaded({ bars = work.headed.bars }: { /** The worst-case fixture passes its own. */ bars?: readonly HeadedBar[] }) {
  return (
    <section id="how-i-work" className="section headed" aria-labelledby="headed-heading">
      <div className="frame">
        <SectionHeading id="headed-heading" mark={sectionMarks["how-i-work"]}>
          {heading}
        </SectionHeading>
        <HeadedLead line={line} nouns={nouns} ends={ends} titles={bars.map((bar) => bar.title)} controls={bars.map((_, index) => strandId(index))} />
        <ol className="headed__parts" data-asm="0.55">
          {bars.map((bar, index) => {
            const { link } = shownSource(bar.source);
            return (
              <li key={bar.label} id={strandId(index)} style={{ "--i": index } as CSSProperties}>
                {/* Calm climb prototype: under a variant the strand's line is the picture; its words stay on the ground. */}
                <span className="headed__strand" data-asm="picture" data-picture="" aria-hidden="true" />
                <h3>{bar.title}</h3>
                <p>{bar.soFar.text}</p>
                <Link className="headed__link" href={link.href}>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
