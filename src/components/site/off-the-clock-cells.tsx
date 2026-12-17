import Image from "next/image";
import type { ReactNode } from "react";
import { BaselineOnly } from "@/components/parts/baseline-only";
import { OUT } from "@/components/parts/panel";
import { packContributionActivity } from "@/components/site/contribution-calendar-model";
import { GitHubYear } from "@/components/site/github-year";
import { HistoryBand, type HistoryBandEvent } from "@/components/site/history-band";
import { hostLabel } from "@/components/site/host-label";
import { isInternalHref, SiteLink } from "@/components/site/site-link";
import { projects } from "@/content/projects";
import { profile } from "@/content/site";
import { filmLine } from "@/content/stretch/film-line";
import { nowMakingEntry, offTheClock as copy } from "@/content/stretch/off-the-clock";
import { siteCopy } from "@/content/stretch/site-copy";
import { asOfDate, pinStatus, type PinStatus } from "@/integrations/pin-rules";
import type { FilmSignal, GitHubSignal, HistorySignal, LatestRepositorySignal, ReadingSignal } from "@/integrations/types";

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

/** The book or the film as a picture: its cover and its words, linking out; with nothing to show, its fallback line. */
function MediaCell({ item, href, cover, label, title, line, stale }: { item: "reading" | "film"; href: string | null; cover: ReactNode; label: ReactNode; title: string; line?: string; stale?: ReactNode }) {
  const body = (
    <>
      {cover}
      <span className="otc__media-text">
        <span className="otc__k">{label}</span>
        <span className="otc__title">
          {title}
          {href && !line && <Out href={href} />}
        </span>
        {line && (
          <span className="otc__line">
            {line}
            {href && <Out href={href} />}
          </span>
        )}
        {stale}
      </span>
    </>
  );
  return (
    <div className={`otc__cover otc__cover--${item}`} data-otc={item} data-asm="">
      {href ? (
        <SiteLink href={href} className="otc__media">
          {body}
        </SiteLink>
      ) : (
        <div className="otc__media">{body}</div>
      )}
    </div>
  );
}

/** The book on his currently-reading shelf, linking to Goodreads; between books, "Between books." with no cover. */
export function BookCell({ reading, now }: { reading: ReadingSignal; now: Date }) {
  const { book } = reading;
  const status = pinStatus("reading", reading, now);
  if (!book) return <MediaCell item="reading" href={null} cover={null} label={copy.reading.label} title={copy.reading.fallback} />;
  return (
    <MediaCell
      item="reading"
      href={reading.href}
      cover={book.coverUrl ? <span className="otc__cover-frame" data-picture=""><Image className="otc__cover-img" data-asm="picture" src={book.coverUrl} alt={copy.reading.coverAlt(book.title, book.author)} width={128} height={192} sizes="96px" /></span> : null}
      label={copy.reading.label}
      title={book.title}
      line={book.author}
      stale={<Stale source={copy.reading.sourceName} status={status} />}
    />
  );
}

/** The last film in his Letterboxd diary, dated by when he watched it (D6); with an empty diary, "Nothing logged yet." */
export function FilmCell({ signal, now }: { signal: FilmSignal; now: Date }) {
  const { film } = signal;
  const status = pinStatus("film", signal, now);
  if (!film) return <MediaCell item="film" href={null} cover={null} label={copy.watched.label} title={copy.watched.fallback} />;
  const day = film.watchedOn ? asOfDate(new Date(`${film.watchedOn}T12:00:00Z`)) : null;
  const watched = filmLine(day, film.rating, copy.watched.label);
  return (
    <MediaCell
      item="film"
      href={film.href}
      cover={film.posterUrl ? <span className="otc__cover-frame" data-picture=""><Image className="otc__cover-img" data-asm="picture" src={film.posterUrl} alt={copy.watched.posterAlt(film.title, film.year)} width={128} height={192} sizes="96px" /></span> : null}
      label={
        watched ? (
          <>
            <span aria-hidden="true">{watched.shown}</span>
            <span className="sr-only">{watched.spoken}</span>
          </>
        ) : (
          copy.watched.label
        )
      }
      title={film.title}
      stale={<Stale source={copy.watched.sourceName} status={status} />}
    />
  );
}

/** The oddity's date as written: "28 September 1924", or "Born 28 September 1852"; the year alone for the archive. */
export function printedDate(event: HistorySignal["events"][number], day: ReturnType<typeof asOfDate> | null) {
  const date = day ? `${day.long} ${event.year}` : String(event.year);
  return event.kind === "birth" ? copy.curiosity.born(date) : date;
}

/** This week in history: the live week, which says it is live from Wikipedia, or the archive's saved oddities, which say so (D7). */
export function HistoryCell({ history }: { history: HistorySignal }) {
  if (history.events.length === 0) return null;
  const day = history.weekOf ? asOfDate(new Date(`${history.weekOf}T12:00:00Z`)) : null;
  const events: HistoryBandEvent[] = history.events.map(({ year, text, image }) => ({
    year,
    text,
    ...(image
      ? {
          image: {
            src: image.src,
            alt: image.alt,
            width: image.width,
            height: image.height,
            creator: image.creator,
            licenseName: image.licenseName,
          },
        }
      : {}),
  }));
  return <HistoryBand events={events} dates={history.events.map((event) => printedDate(event, day))} source={day ? copy.live(copy.curiosity.sourceName) : copy.curiosity.fallback} />;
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

/**
 * Off the clock's grid (the Take D prototype): the running photo and the training week, the book and the film, this
 * week in history, and the GitHub year, staggered across twelve columns from 1025 px and stacked narrower. Under the calm
 * variant the still life and the scarf stand for them, above it, and the year is kept for when the scarf cannot be drawn
 * and for print (scarf.css).
 */
export function OffTheClockPanel({ training, book, film, history, year }: { training: ReactNode; book: ReactNode; film: ReactNode; history: ReactNode; year: ReactNode }) {
  return (
    <div className="otc">
      <BaselineOnly>
        {training}
        {book}
        {film}
        {history}
      </BaselineOnly>
      {year}
    </div>
  );
}
