import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { OffTheClock } from "@/components/site/off-the-clock";
import type { Book, Film } from "@/integrations/types";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const fresh = new Date().toISOString();
const old = "2026-08-01T12:00:00.000Z";

const book: Book = { title: "Dark Age", author: "Pierce Brown", startedAt: fresh, coverUrl: "/work/threshold/answer.webp" };
const film: Film = { title: "The Invite", year: "2026", rating: 4.5, watchedOn: "2026-09-14", posterUrl: "/signals/running-central-london.webp", href: "https://letterboxd.com/3lxas/film/the-invite/" };

type Case = { book?: Book | null; bookSaved?: boolean; film?: Film | null; filmSaved?: boolean };
/** What the feeds can send, one at a time, beside a day like any other. */
const cases: Record<string, Case> = {
  plain: {},
  "book-uncovered": { book: { ...book, coverUrl: null } },
  "book-long": { book: { ...book, title: "The Extraordinary and Unabridged Chronicles of an Unusually Long Book Title", author: "Alexandra Featherstonehaugh and Maximilian Worthington-Smythe" } },
  "book-long-uncovered": { book: { ...book, title: "The Extraordinary and Unabridged Chronicles of an Unusually Long Book Title", author: "Alexandra Featherstonehaugh and Maximilian Worthington-Smythe", coverUrl: null } },
  "book-square": { book: { ...book, title: "How to Draw Everything", coverUrl: "/profile/elias.webp" } },
  "book-tall": { book: { ...book, title: "The Long Way to a Small, Angry Planet", coverUrl: "/signals/running-central-london.webp" } },
  "book-none": { book: null },
  "film-unposted": { film: { ...film, posterUrl: null, rating: null } },
  "film-long": { film: { ...film, title: "The Assassination of Jesse James by the Coward Robert Ford", rating: 3.5 } },
  "film-long-unposted": { film: { ...film, title: "The Assassination of Jesse James by the Coward Robert Ford", posterUrl: null, rating: 3.5 } },
  "film-undated": { film: { ...film, watchedOn: null } as Film },
  "film-none": { film: null },
  none: { book: null, film: null },
  saved: { bookSaved: true, filmSaved: true },
};

/**
 * Off the clock's three things from fixture feeds, one case at a time (`?case=book-none&v=1`), each with the page's own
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
        <OffTheClock
          year={{
            github: { state: "unavailable", activity: [], total: 0, updatedAt: null, href: "https://github.com/3ixas" },
            latest: { state: "unavailable", repository: null, updatedAt: null },
            reading: { state: "live", book: shown.book === undefined ? book : shown.book, href: "https://www.goodreads.com/", updatedAt: shown.bookSaved ? old : fresh },
            film: { state: "live", film: shown.film === undefined ? film : shown.film, href: "https://letterboxd.com/3lxas/", updatedAt: shown.filmSaved ? old : fresh },
          }}
        />
        <div style={{ height: "100vh" }} />
      </main>
    </div>
  );
}
