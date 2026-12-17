import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { BookCell, FilmCell, GitHubCell, HistoryCell, OffTheClockPanel } from "@/components/site/off-the-clock-cells";
import { GitHubScarf } from "@/components/site/github-scarf";
import { StillLife } from "@/components/site/still-life";
import { TrainingCell } from "@/components/site/training-today";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { getGitHubSignal, getLatestRepositorySignal } from "@/integrations/github";
import { getReadingSignal } from "@/integrations/goodreads";
import { getCachedHistorySignal } from "@/integrations/history-cache";
import { getFilmSignal } from "@/integrations/letterboxd";
import type { GitHubSignal, LatestRepositorySignal } from "@/integrations/types";

/** GitHub's two signals, for a page that has them already. */
export type Year = { github: GitHubSignal; latest: LatestRepositorySignal };

/**
 * Off the clock (DESIGN.md "The homepage, in order" 6; D6, D7): its heading, then the running photo, the training week,
 * the book, the film, this week in history and the GitHub year. It reads the live signals, each of which falls back to
 * written copy, so the grid keeps its shape whatever the feeds do. Under the calm variant they are a still life under the
 * heading (still-life.tsx) and then GitHub's year as a scarf (github-scarf.tsx).
 */
export async function OffTheClock({ year }: { year?: Year }) {
  const now = new Date();
  const [history, reading, film, latest, github] = await Promise.all([
    getCachedHistorySignal(),
    getReadingSignal(),
    getFilmSignal(),
    year?.latest ?? getLatestRepositorySignal(),
    year?.github ?? getGitHubSignal(),
  ]);
  return (
    <section id="off-the-clock" className="section" aria-labelledby="off-the-clock-heading">
      <div className="frame">
        <StillLife
          heading={
            <SectionHeading id="off-the-clock-heading" mark={sectionMarks["off-the-clock"]}>
              {offTheClock.heading}
            </SectionHeading>
          }
          history={history}
          reading={reading}
          film={film}
          now={now}
        />
      </div>
      <GitHubScarf github={github} latest={latest} now={now} />
      <div className="frame">
        <OffTheClockPanel
          training={<TrainingCell />}
          book={<BookCell reading={reading} now={now} />}
          film={<FilmCell signal={film} now={now} />}
          history={<HistoryCell history={history} />}
          year={<GitHubCell github={github} latest={latest} now={now} />}
        />
      </div>
    </section>
  );
}
