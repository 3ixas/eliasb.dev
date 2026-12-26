import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { GitHubScarf } from "@/components/site/github-scarf";
import { Hand } from "@/components/site/hand";
import { GitHubCell } from "@/components/site/off-the-clock-cells";
import type { Year } from "@/components/site/off-the-clock";
import { RunPrint } from "@/components/site/run-print";
import { Book, Film } from "@/components/site/still-life";
import { StillThing } from "@/components/site/still-thing";
import { StillPaints } from "@/components/site/weight-stack-parts";
import { offTheClock as copy } from "@/content/stretch/off-the-clock";
import { getGitHubSignal, getLatestRepositorySignal } from "@/integrations/github";
import { getReadingSignal } from "@/integrations/goodreads";
import { getFilmSignal } from "@/integrations/letterboxd";

const [first, second] = copy.training.photoCaption.split(/(?<=,) /);

/** Off the clock with three things on one line, the run, the book and the film, and GitHub's year as a small finished scarf. */
export async function CalmOffTheClock({ year }: { year?: Year }) {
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
        <div className="still still--line">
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
    </section>
  );
}
