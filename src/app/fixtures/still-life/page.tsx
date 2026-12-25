import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { StillLife } from "@/components/site/still-life";
import { savedHistorySignal } from "@/integrations/history";
import type { Book, Film, HistoryEvent, HistorySignal } from "@/integrations/types";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const now = new Date("2026-10-02T12:00:00.000Z");
const fresh = "2026-10-01T12:00:00.000Z";
const old = "2026-08-01T12:00:00.000Z";

const book: Book = { title: "Dark Age", author: "Pierce Brown", startedAt: fresh, coverUrl: "/signals/history/montgolfier-balloon.webp" };
const film: Film = { title: "The Invite", year: "2026", rating: 4.5, watchedOn: "2026-09-14", posterUrl: "/signals/history/cmll-wrestling.webp", href: "https://letterboxd.com/3lxas/film/the-invite/" };
const picture = (src: string, width: number, height: number): HistoryEvent["image"] => ({ src, alt: "A picture from the week", creator: "The Museum of Flight", sourceUrl: "https://commons.wikimedia.org/", licenseName: "CC BY-SA 4.0", licenseUrl: null, width, height });
const wide = picture("/work/joveen/home-desktop.webp", 1600, 800);
const tall = picture("/signals/history/cmll-wrestling.webp", 676, 960);
const fact = (text: string, image?: HistoryEvent["image"], kind: HistoryEvent["kind"] = "event", year = 1924): HistoryEvent => ({ year, kind, text, sourceUrl: "https://en.wikipedia.org/", ...(image ? { image } : {}) });
const week = (...events: HistoryEvent[]): HistorySignal => ({ state: "live", weekOf: "2026-09-28", sourceUrl: "https://en.wikipedia.org/wiki/September_28", updatedAt: fresh, events });

const short = "The first Ford Model T is built.";
/** The longest the feed takes (history.ts), to the letter. */
const longest = "A team from the United States Army lands its two remaining Douglas World Cruisers at Seattle, completing the first circumnavigation of the world by air after one hundred and seventy-five days, seventy-four stops and more than twenty-seven thousand miles flown.".padEnd(260, "!");

type Case = { book?: Book | null; bookSaved?: boolean; film?: Film | null; filmSaved?: boolean; history?: HistorySignal };
/** What the feeds can send, one at a time, beside a day like any other. */
const cases: Record<string, Case> = {
  plain: {},
  "book-uncovered": { book: { ...book, coverUrl: null } },
  "book-long": { book: { ...book, title: "The Extraordinary and Unabridged Chronicles of an Unusually Long Book Title", author: "Alexandra Featherstonehaugh and Maximilian Worthington-Smythe" } },
  "book-long-uncovered": { book: { ...book, title: "The Extraordinary and Unabridged Chronicles of an Unusually Long Book Title", author: "Alexandra Featherstonehaugh and Maximilian Worthington-Smythe", coverUrl: null } },
  "book-square": { book: { ...book, title: "How to Draw Everything", coverUrl: "/profile/elias.webp" } },
  "book-tall": { book: { ...book, title: "The Long Way to a Small, Angry Planet", coverUrl: "/signals/history/cmll-wrestling.webp" } },
  "book-none": { book: null },
  "film-unposted": { film: { ...film, posterUrl: null, rating: null } },
  "film-long": { film: { ...film, title: "The Assassination of Jesse James by the Coward Robert Ford", rating: 3.5 } },
  "film-long-unposted": { film: { ...film, title: "The Assassination of Jesse James by the Coward Robert Ford", posterUrl: null, rating: 3.5 } },
  "film-undated": { film: { ...film, watchedOn: null } as Film },
  "film-none": { film: null },
  none: { book: null, film: null, history: savedHistorySignal() },
  saved: { bookSaved: true, filmSaved: true, history: savedHistorySignal() },
  "fact-short": { history: week(fact(short), fact(longest)) },
  "fact-long": { history: week(fact(longest), fact(short)) },
  "fact-long-wide": { history: week(fact(longest, wide), fact(longest, tall)) },
  "fact-long-tall": { history: week(fact(longest, tall), fact(longest, wide)) },
  "fact-wide": { history: week(fact(short, wide)) },
  "fact-birth": { history: week(fact("Henri Moissan, French chemist who first isolated fluorine", tall, "birth", 1852), fact(short)) },
  "fact-none": { history: week() },
};

/**
 * Off the clock's still life from fixture feeds, one case at a time (`?case=book-none&v=1`), each with the page's own
 * scroll. Like the other fixtures it exists only when the server is started with BOARD_FIXTURES=1.
 */
export default async function StillLifeFixture({ searchParams }: { searchParams: Promise<{ case?: string }> }) {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();
  const shown = cases[(await searchParams).case ?? "plain"];
  if (!shown) notFound();

  return (
    <div data-site data-home="">
      <main id="main-content" tabIndex={-1}>
        <div style={{ height: "100vh" }} />
        <section id="off-the-clock" className="section" aria-labelledby="off-the-clock-heading">
          <div className="frame">
            <StillLife
              heading={<div className="section-heading"><h2 id="off-the-clock-heading">Off the clock</h2></div>}
              reading={{ state: "live", book: shown.book === undefined ? book : shown.book, href: "https://www.goodreads.com/", updatedAt: shown.bookSaved ? old : fresh }}
              film={{ state: "live", film: shown.film === undefined ? film : shown.film, href: "https://letterboxd.com/3lxas/", updatedAt: shown.filmSaved ? old : fresh }}
              history={shown.history ?? week(fact(short, wide), fact(longest))}
              now={now}
              trainingNow="2026-10-03T12:00:00Z"
            />
          </div>
        </section>
        <div style={{ height: "100vh" }} />
      </main>
    </div>
  );
}
