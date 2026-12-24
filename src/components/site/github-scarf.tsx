import { createContributionCalendar, formatContributionDate, packContributionActivity, unpackContributionActivity } from "@/components/site/contribution-calendar-model";
import { Out, Stale } from "@/components/site/off-the-clock-cells";
import { ScarfScene } from "@/components/site/deferred-objects";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { projects } from "@/content/projects";
import { profile } from "@/content/site";
import { nowMakingEntry, offTheClock as copy } from "@/content/stretch/off-the-clock";
import { pinStatus } from "@/integrations/pin-rules";
import type { GitHubSignal, LatestRepositorySignal } from "@/integrations/types";

const grouped = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** What I'm building now, beside the year it is the last of; alone, where there is no year. */
function Making({ making, live }: { making: NonNullable<ReturnType<typeof nowMakingEntry>>; live: boolean }) {
  return (
    <div className="scarf__making still__words">
      <p className="scarf__now">
        <span>{copy.nowMaking.label}</span>
        {live && <span>{copy.live(copy.nowMaking.sourceName)}</span>}
      </p>
      <p className="still__named">
        <SiteLink href={making.href} className="still__link">
          {making.name}
          {!isInternalHref(making.href) && <Out href={making.href} />}
        </SiteLink>
      </p>
      {making.description && <p className="still__line">{making.description}</p>}
    </div>
  );
}

/**
 * GitHub under the still life (calm climb; approved on board 5): the past year as a scarf still on the needles, with its
 * total, and What I'm building now. It takes the signals GitHubCell does, and says what that says: saved data gone stale is
 * dated, and with no year and nothing being made it still links to GitHub. Styles are in scarf.css.
 */
export function GitHubScarf({ github, latest, now }: { github: GitHubSignal; latest: LatestRepositorySignal; now: Date }) {
  const status = pinStatus("github", github, now);
  const entry = nowMakingEntry(latest.repository, projects);
  const making = entry && <Making making={entry} live={latest.state === "live"} />;
  const activity = status.kind !== "removed" ? packContributionActivity(github.activity) : null;
  const calendar = activity && createContributionCalendar(unpackContributionActivity(activity));
  if (!activity || !calendar) {
    return (
      <div className="scarf scarf--none">
        <div className="frame">
          {making || (
            <div className="scarf__making still__words">
              <p className="scarf__now">{copy.github.heading}</p>
              <p className="still__named">
                <SiteLink href={profile.links.github} className="still__link">
                  {copy.github.sourceName}
                  <Out href={profile.links.github} />
                </SiteLink>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }
  const today = calendar.days[calendar.days.length - 1];
  return (
    <ScarfScene
      year={{ weeks: calendar.weekCount, total: github.total }}
      activity={activity}
      words={{ total: grouped(github.total), today: `${formatContributionDate(today.date)}: ${grouped(today.count)}`, months: calendar.monthLabels.map(({ column, label }) => ({ column, label })) }}
      stale={<Stale source={copy.github.sourceName} status={status} />}
    >
      {making}
    </ScarfScene>
  );
}
