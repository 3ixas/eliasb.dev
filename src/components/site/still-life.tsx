import type { ReactNode } from "react";
import { CinemaTicket } from "@/components/site/cinema-ticket";
import { Out, Stale } from "@/components/site/off-the-clock-cells";
import { Paperback } from "@/components/site/paperback";
import { PressToPlay } from "@/components/site/press-to-play";
import { SiteLink } from "@/components/site/site-link";
import { StillThing } from "@/components/site/still-thing";
import { filmLine } from "@/content/stretch/film-line";
import { offTheClock as copy } from "@/content/stretch/off-the-clock";
import { asOfDate, pinStatus } from "@/integrations/pin-rules";
import type { FilmSignal, ReadingSignal } from "@/integrations/types";

/*
 * Two of Off the clock's three things: the book he is reading and the ticket from the last film. Each takes its
 * integration's signal as it is, live, saved or fallen back: with no book or no film there is no thing, and the words say
 * so. Styles are in still-life.css.
 */

/** A title this long is set smaller. */
const LONG = 44;
/** The words under a thing: what it is, its name, linked, and a line. */
function Words({ label, name, href, line, stale }: { label: ReactNode; name: string; href?: string; line?: ReactNode; stale?: ReactNode }) {
  return (
    <>
      <p className="still__quiet">{label}</p>
      <p className="still__named" data-long={name.length > LONG || undefined}>
        {href ? (
          <SiteLink href={href} className="still__link">
            {name}
            <Out href={href} />
          </SiteLink>
        ) : (
          name
        )}
      </p>
      {line && <p className="still__line">{line}</p>}
      {stale}
    </>
  );
}

export function Book({ reading, now }: { reading: ReadingSignal; now: Date }) {
  const { book, href } = reading;
  const { label, fallback, sourceName, coverAlt } = copy.reading;
  if (!book) {
    return (
      <div className="still__item" data-item="book" data-none="">
        <div className="still__words">
          <Words label={label} name={fallback} />
        </div>
      </div>
    );
  }
  return (
    <StillThing thing="book" words={<Words label={label} name={book.title} href={href} line={book.author} stale={<Stale source={sourceName} status={pinStatus("reading", reading, now)} />} />}>
      <Paperback title={book.title} author={book.author} cover={book.coverUrl ? { src: book.coverUrl, alt: coverAlt(book.title, book.author) } : null} />
      <PressToPlay />
    </StillThing>
  );
}

export function Film({ signal, now }: { signal: FilmSignal; now: Date }) {
  const { film } = signal;
  const { label, fallback, sourceName, posterAlt } = copy.watched;
  if (!film) {
    return (
      <div className="still__item" data-item="ticket" data-none="">
        <div className="still__words">
          <Words label={label} name={fallback} />
        </div>
      </div>
    );
  }
  const day = film.watchedOn ? asOfDate(new Date(`${film.watchedOn}T12:00:00Z`)) : null;
  const watched = filmLine(day, film.rating, label);
  return (
    <StillThing
      thing="ticket"
      words={
        <Words
          label={
            watched ? (
              <>
                <span aria-hidden="true">{watched.dated ?? label}</span>
                <span className="sr-only">{watched.spoken}</span>
              </>
            ) : (
              label
            )
          }
          name={film.title}
          href={film.href}
          line={watched?.stars && <span aria-hidden="true">{watched.stars}</span>}
          stale={<Stale source={sourceName} status={pinStatus("film", signal, now)} />}
        />
      }
    >
      <CinemaTicket title={film.title} day={day?.short ?? null} rating={film.rating} poster={film.posterUrl ? { src: film.posterUrl, alt: posterAlt(film.title, film.year) } : null} />
      <PressToPlay />
    </StillThing>
  );
}
