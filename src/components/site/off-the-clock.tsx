import { SectionHeading } from "@/components/parts/section-heading";
import { sectionMarks } from "@/components/parts/section-marks";
import { GitHubCell } from "@/components/site/off-the-clock-cells";
import { GitHubScarf } from "@/components/site/github-scarf";
import { StillLife } from "@/components/site/still-life";
import { offTheClock } from "@/content/stretch/off-the-clock";
import { getGitHubSignal, getLatestRepositorySignal } from "@/integrations/github";
import { getReadingSignal } from "@/integrations/goodreads";
import { getCachedHistorySignal } from "@/integrations/history-cache";
import { getFilmSignal } from "@/integrations/letterboxd";
import type { FilmSignal, GitHubSignal, LatestRepositorySignal, ReadingSignal } from "@/integrations/types";

/** GitHub's two signals, for a page that has them already, and what he reads and watches, for one that has those too. */
export type Year = { github: GitHubSignal; latest: LatestRepositorySignal; reading?: ReadingSignal; film?: FilmSignal };

/**
 * Off the clock (DESIGN.md "The homepage, in order" 6): its heading, then a still life of the running photo, the training
 * week, the book, the film and this week in history (still-life.tsx), then GitHub's year as a scarf (github-scarf.tsx),
 * with the year as plain squares for a visitor the scarf cannot be drawn for. It reads the live signals, each of which
 * falls back to written copy, so it is whole whatever the feeds do.
 */
export async function OffTheClock({ year }: { year?: Year }) {
  const now = new Date();
  const [history, reading, film, latest, github] = await Promise.all([
    getCachedHistorySignal(),
    year?.reading ?? getReadingSignal(),
    year?.film ?? getFilmSignal(),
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
        <div className="otc">
          <GitHubCell github={github} latest={latest} now={now} />
        </div>
      </div>
    </section>
  );
}
