import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { ekit, TOTAL, year } from "@/app/fixtures/github-year";
import { Homepage } from "@/components/site/homepage";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * The homepage with every feed answering: the development server has none of them, so nothing else shows the lower page
 * whole. Like the other fixtures it exists only with BOARD_FIXTURES=1.
 */
export default async function HomeFixture() {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();
  const updatedAt = new Date().toISOString();
  return (
    <Homepage
      year={{
        github: { state: "live", activity: year, total: TOTAL, updatedAt, href: "https://github.com/3ixas" },
        latest: { state: "live", repository: ekit, updatedAt },
        reading: { state: "live", book: { title: "Dark Age", author: "Pierce Brown", startedAt: updatedAt, coverUrl: "/work/threshold/answer.webp" }, href: "https://www.goodreads.com/", updatedAt },
        film: { state: "live", film: { title: "The Invite", year: "2026", rating: 4.5, watchedOn: updatedAt.slice(0, 10), posterUrl: "/signals/running-central-london.webp", href: "https://letterboxd.com/3lxas/" }, href: "https://letterboxd.com/3lxas/", updatedAt },
      }}
    />
  );
}
