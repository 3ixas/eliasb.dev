import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { GitHubScarf } from "@/components/site/github-scarf";
import { Hand } from "@/components/site/hand";
import { GitHubCell } from "@/components/site/off-the-clock-cells";
import { RunPrint } from "@/components/site/run-print";
import { ObjectBuilder } from "@/components/site/object-builder";
import { Book, Film } from "@/components/site/still-life";
import { StillPaints, StillThing } from "@/components/site/still-thing";
import { offTheClock as copy } from "@/content/stretch/off-the-clock";
import { getGitHubSignal, getLatestRepositorySignal } from "@/integrations/github";
import { getReadingSignal } from "@/integrations/goodreads";
import { getFilmSignal } from "@/integrations/letterboxd";
import type { FilmSignal, GitHubSignal, LatestRepositorySignal, ReadingSignal } from "@/integrations/types";

/** GitHub's two signals, for a page that has them already, and what he reads and watches, for one that has those too. */
export type Year = { github: GitHubSignal; latest: LatestRepositorySignal; reading?: ReadingSignal; film?: FilmSignal };

/** The caption as it is written on the print: two lines, broken after the comma. */
const [first, second] = copy.training.photoCaption.split(/(?<=,) /);

/**
 * Off the clock (DESIGN.md "The homepage, in order" 7): its heading, three things on one line, the run, the book and the
 * film, and then GitHub's year as a scarf (github-scarf.tsx), with the year as plain squares for a visitor the scarf
 * cannot be drawn for. It reads the live signals, each of which falls back to written copy, so it is whole whatever the
 * feeds do.
 */
export async function OffTheClock({ year }: { year?: Year }) {
  const now = new Date();
  const [reading, film, latest, github] = await Promise.all([
    year?.reading ?? getReadingSignal(),
    year?.film ?? getFilmSignal(),
    year?.latest ?? getLatestRepositorySignal(),
    year?.github ?? getGitHubSignal(),
  ]);
  return (
    <section id="off-the-clock" className="section" aria-labelledby="off-the-clock-heading">
      <div className="frame">
        <SectionHeading id="off-the-clock-heading" mark={sectionMarks["off-the-clock"]}>
          {copy.heading}
        </SectionHeading>
        <div className="still">
          <StillPaints />
          <StillThing thing="print">
            <RunPrint
              writing={
                <svg className="print__words" viewBox="0 0 160 208" aria-hidden="true" focusable="false">
                  <Hand text={first} x={17} y={180} size={7.2} rotate={-1.4} seed={5} />
                  <Hand text={second} x={36} y={197} size={7.2} rotate={-1.2} seed={9} />
                </svg>
              }
            />
          </StillThing>
          <Book reading={reading} now={now} />
          <Film signal={film} now={now} />
        </div>
      </div>
      <GitHubScarf github={github} latest={latest} now={now} />
      <div className="frame">
        <div className="otc">
          <GitHubCell github={github} latest={latest} now={now} />
        </div>
      </div>
      <ObjectBuilder within="#off-the-clock" />
    </section>
  );
}
