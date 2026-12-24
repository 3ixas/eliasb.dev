import type { ReactNode } from "react";
import { CinemaTicket } from "@/components/site/cinema-ticket";
import { Hand, rng } from "@/components/site/hand";
import { Out, printedDate, Stale } from "@/components/site/off-the-clock-cells";
import { Paperback } from "@/components/site/paperback";
import { RunPrint } from "@/components/site/run-print";
import { SiteLink } from "@/components/site/site-link";
import { StillLifeScene } from "@/components/site/deferred-objects";
import { StillThing } from "@/components/site/still-thing";
import { TearOffCalendar, type Leaf, type Tears } from "@/components/site/tear-off-calendar";
import { stackArt, StillPaints } from "@/components/site/weight-stack-parts";
import { filmLine } from "@/content/stretch/film-line";
import { offTheClock as copy } from "@/content/stretch/off-the-clock";
import { asOfDate, pinStatus } from "@/integrations/pin-rules";
import type { FilmSignal, HistorySignal, ReadingSignal } from "@/integrations/types";

/*
 * Off the clock's still life (calm climb; approved on board 5): a weight stack whose plates are the training week, the book
 * he is reading, the ticket from the last film, this week in history as a tear-off calendar, and the running photo as a
 * print. Each thing takes its integration's signal as it is, live, saved or fallen back: with no book or no film there is no
 * thing, and the words say so. Styles are in still-life.css.
 */

/** The thing is the same press as its words, for a pointer; the words are the link everyone else has. */
const Press = ({ href }: { href: string }) => <a className="still__press" href={href} target="_blank" rel="noopener noreferrer" aria-hidden="true" tabIndex={-1} />;

/** A title this long is set smaller. */
const LONG = 44;
/** The words under a thing: what it is, its name, linked, and a line. */
function Words({ label, name, href, line, stale }: { label: ReactNode; name: string; href?: string; line?: string; stale?: ReactNode }) {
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

function Book({ reading, now }: { reading: ReadingSignal; now: Date }) {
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
      <Press href={href} />
    </StillThing>
  );
}

function Film({ signal, now }: { signal: FilmSignal; now: Date }) {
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
                <span aria-hidden="true">{watched.shown}</span>
                <span className="sr-only">{watched.spoken}</span>
              </>
            ) : (
              label
            )
          }
          name={film.title}
          href={film.href}
          stale={<Stale source={sourceName} status={pinStatus("film", signal, now)} />}
        />
      }
    >
      <CinemaTicket title={film.title} day={day?.short ?? null} poster={film.posterUrl ? { src: film.posterUrl, alt: posterAlt(film.title, film.year) } : null} />
      <Press href={film.href} />
    </StillThing>
  );
}

/** A torn edge across a leaf: the holes it was held by, deep and shallow, from the left. */
function holes(seed: number, deep: number) {
  const random = rng(seed);
  return Array.from({ length: 55 }, (_, n) => [Math.round((n / 54) * 1000) / 10, Math.round((n % 2 ? random() * deep * 0.3 : deep * (0.6 + random() * 0.4)) * 100) / 100] as const);
}
const tears: Tears = {
  leaf: `polygon(${holes(8, 3).map(([x, y]) => `${x}% ${y}px`)},100% 100%,0 100%)`,
  stubs: [30, 31, 32].map(
    (seed) =>
      `polygon(0 0,100% 0,${holes(seed, 5)
        .reverse()
        .map(([x, y]) => `${x}% calc(100% - ${y}px)`)})`,
  ),
};

function leavesOf(history: HistorySignal): Leaf[] {
  const day = history.weekOf ? asOfDate(new Date(`${history.weekOf}T12:00:00Z`)) : null;
  const source = day ? copy.live(copy.curiosity.sourceName) : copy.curiosity.fallback;
  const [date, month] = day ? day.long.split(" ") : [null, null];
  return history.events.map((event) => ({
    date: printedDate(event, day),
    day: date,
    month,
    year: String(event.year),
    born: event.kind === "birth",
    text: event.text,
    source: event.image ? `${source}\n${copy.curiosity.imageCredit} ${event.image.creator}\u00a0· ${event.image.licenseName.replaceAll(" ", "\u00a0").replaceAll("-", "-\u2060")}` : source,
    image: event.image && { src: event.image.src, alt: event.image.alt, width: event.image.width, height: event.image.height },
  }));
}

const { days, photoCaption } = copy.training;
/** The caption as it is written on the print: two lines, broken after the comma. */
const [first, second] = photoCaption.split(/(?<=,) /);

/** Puts the pin in today's plate and says today's session before the first paint: the page is cached, so the server never knows the day. */
const todayFirst = `(s=>{const d=${JSON.stringify(days.map(({ short, session }) => [short, session]))},t=new Intl.DateTimeFormat("en-GB",{weekday:"short",timeZone:"Europe/London"}).format(),i=d.findIndex(x=>x[0]===t);if(i<0)return;s.querySelector(".stack").dataset.day=i;s.querySelector("[data-session]").textContent=d[i][1]})(document.currentScript.previousElementSibling)`;

/** The section's heading, and the still life below it. */
export function StillLife({
  heading,
  history,
  reading,
  film,
  now,
  trainingNow,
}: {
  heading: ReactNode;
  history: HistorySignal;
  reading: ReadingSignal;
  film: FilmSignal;
  now: Date;
  trainingNow?: string;
}) {
  const leaves = leavesOf(history);
  return (
    <StillLifeScene heading={heading} paints={<StillPaints />} art={stackArt} now={trainingNow} script={trainingNow ? null : <script dangerouslySetInnerHTML={{ __html: todayFirst }} />}>
      <Book key="book" reading={reading} now={now} />
      <Film key="ticket" signal={film} now={now} />
      {leaves.length > 0 && <TearOffCalendar key="calendar" leaves={leaves} tears={tears} />}
      <StillThing key="print" thing="print">
        <RunPrint
          writing={
            <svg className="print__words" viewBox="0 0 160 208" aria-hidden="true" focusable="false">
              <Hand text={first} x={17} y={180} size={7.2} rotate={-1.4} seed={5} />
              <Hand text={second} x={36} y={197} size={7.2} rotate={-1.2} seed={9} />
            </svg>
          }
        />
      </StillThing>
    </StillLifeScene>
  );
}
