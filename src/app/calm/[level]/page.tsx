import type { Metadata } from "next";
import "@/app/home.css";
import "@/app/calm/calm.css";
import { ekit, TOTAL, year } from "@/app/fixtures/github-year";
import { CalmHomepage, levels, type Level } from "@/components/site/calm/calm-homepage";
import type { Year } from "@/components/site/off-the-clock";

/** For a choice on a preview: linked from nowhere and kept out of search. */
export const metadata: Metadata = { title: "Calmer homepage", robots: { index: false, follow: false } };
export const dynamicParams = false;
export const revalidate = 900;
export const generateStaticParams = () => levels.map((level) => ({ level }));

/** What the feeds send, for a machine that cannot reach them. */
function fixtures(): Year | undefined {
  if (process.env.BOARD_FIXTURES !== "1") return;
  const updatedAt = new Date().toISOString();
  return {
    github: { state: "live", activity: year, total: TOTAL, updatedAt, href: "https://github.com/3ixas" },
    latest: { state: "live", repository: ekit, updatedAt },
    reading: { state: "live", book: { title: "Dark Age", author: "Pierce Brown", startedAt: updatedAt, coverUrl: "/signals/history/montgolfier-balloon.webp" }, href: "https://www.goodreads.com/", updatedAt },
    film: { state: "live", film: { title: "The Invite", year: "2026", rating: 4.5, watchedOn: updatedAt.slice(0, 10), posterUrl: "/signals/history/cmll-wrestling.webp", href: "https://letterboxd.com/3lxas/" }, href: "https://letterboxd.com/3lxas/", updatedAt },
  };
}

export default async function CalmPage({ params }: { params: Promise<{ level: Level }> }) {
  return <CalmHomepage level={(await params).level} year={fixtures()} />;
}
