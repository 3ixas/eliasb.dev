import { OUT } from "@/components/parts/panel";
import { packContributionActivity } from "@/components/site/contribution-calendar-model";
import { GitHubYear } from "@/components/site/github-year";
import { hostLabel } from "@/components/site/host-label";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { projects } from "@/content/projects";
import { profile } from "@/content/site";
import { nowMakingEntry, offTheClock as copy } from "@/content/stretch/off-the-clock";
import { siteCopy } from "@/content/stretch/site-copy";
import { asOfDate, pinStatus, type PinStatus } from "@/integrations/pin-rules";
import type { GitHubSignal, HistorySignal, LatestRepositorySignal } from "@/integrations/types";

/*
 * Off the clock's cells (DESIGN.md "The homepage, in order" 6; D6, D7). Each takes its integration's signal as it is,
 * live, saved or fallen back, and is complete in every state, so the grid keeps its shape. Each assembles with the
 * scroll (`data-asm`). Styles are in off-the-clock.css.
 */

/** Saved data gone stale says so, dated: "From Goodreads, as of 2 Nov", heard with the full date. Live data says nothing. */
export function Stale({ source, status }: { source: string; status: PinStatus }) {
  if (status.kind !== "stale") return null;
  return (
    <span className="otc__source">
      <time dateTime={status.asOf.iso}>
        <span aria-hidden="true">{copy.fromAsOf(source, status.asOf.short)}</span>
        <span className="sr-only">{copy.fromAsOf(source, status.asOf.long)}</span>
      </time>
    </span>
  );
}

/** "↗", and what a screen reader hears for a link that opens elsewhere. */
export function Out({ href }: { href: string }) {
  return (
    <>
      {" "}
      <span className="arrow arrow--out" aria-hidden="true">
        {OUT}
      </span>
      <span className="sr-only"> {siteCopy.newTab(hostLabel(href))}</span>
    </>
  );
}

/** The oddity's date as written: "28 September 1924", or "Born 28 September 1852"; the year alone for the archive. */
export function printedDate(event: HistorySignal["events"][number], day: ReturnType<typeof asOfDate> | null) {
  const date = day ? `${day.long} ${event.year}` : String(event.year);
  return event.kind === "birth" ? copy.curiosity.born(date) : date;
}

/** What I'm building now: its heading and live mark, then the project or repository, linked, and its line (S6). */
function Making({ making, live }: { making: NonNullable<ReturnType<typeof nowMakingEntry>>; live: boolean }) {
  return (
    <div className="otc__making" data-otc="making">
      <p className="otc__now">
        {live && <i className="otc__dot" aria-hidden="true" />}
        <strong>{copy.nowMaking.label}</strong>
        {live && <span className="otc__live">{copy.live(copy.nowMaking.sourceName)}</span>}
      </p>
      <p>
        <SiteLink href={making.href} className="otc__making-link">
          {making.name}
          {!isInternalHref(making.href) && <Out href={making.href} />}
        </SiteLink>
        {making.description && <span className="otc__making-line">{making.description}</span>}
      </p>
    </div>
  );
}

/**
 * The GitHub year: its heading, What I'm building now, and the year as one named picture. Saved data gone stale says
 * so. With no year and nothing being made, it still links to GitHub, so the grid keeps its shape.
 */
export function GitHubCell({ github, latest, now }: { github: GitHubSignal; latest: LatestRepositorySignal; now: Date }) {
  const status = pinStatus("github", github, now);
  const making = nowMakingEntry(latest.repository, projects);
  const activity = status.kind !== "removed" ? packContributionActivity(github.activity) : null;
  return (
    <div className="otc__gh" data-otc="github" data-state={status.kind === "stale" ? "stale" : "current"} data-asm="0.55">
      <h3 className="otc__k">{copy.github.heading}</h3>
      {making && <Making making={making} live={latest.state === "live"} />}
      {activity && <GitHubYear activity={activity} total={github.total} />}
      <Stale source={copy.github.sourceName} status={status} />
      {!activity && !making && (
        <p>
          <SiteLink href={profile.links.github} className="otc__making-link">
            {copy.github.sourceName}
            <Out href={profile.links.github} />
          </SiteLink>
        </p>
      )}
    </div>
  );
}
