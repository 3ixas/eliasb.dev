import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { GitHubCell, OffTheClockPanel } from "@/components/site/off-the-clock-cells";
import { GitHubScarf } from "@/components/site/github-scarf";
import type { ActivityDay, LatestRepositorySignal } from "@/integrations/types";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** His public year, as github.com/users/3ixas/contributions gave it on 17 December 2026, from its first day. */
const START = Date.parse("2025-12-14T00:00:00Z");
const COUNTS = "0 0 2 5 0 6 0 0 0 0 0 0 0 0 0 2 1 1 1 0 3 0 3 10 16 10 32 2 0 0 0 0 0 0 4 7 11 4 4 3 7 4 4 3 3 0 2 0 8 0 5 0 0 6 0 0 0 5 4 2 8 5 0 2 6 9 0 9 0 0 0 1 18 28 5 0 0 1 18 3 7 0 1 2 12 7 0 6 2 0 2 3 8 0 27 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 5 0 46 2 13 0 6 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 17 1 3 0 0 0 0 0 0 0 8 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 13 43 8 42 73 0 10 29 4 21 5 2 27 3 2 0 8 0 0 0 0 3 16 0 40 21 4 11 11 2 5 1 2 0 0 8 22 3 0 0 0 0 0 0 0 0 0 0 54 30 0 0 0 2 0 2 27 6 20 28 14 30 5 31 12 40 21 6 1 6 4 20 73 28 40 72 96 21 3 16 54 22 8 47 7 32 17 6 14 6 37 31 33 22 23 6 29 0 14 2 0 22 24 113 7 6 2 37 20 10 6 26 31 23 57 20 5 14 21 20 32 53 14 16 33 23 17 6 45 43 119 51 33 21 20 58 16 11 25 25 14 39 1".split(" ").map(Number);
const year: ActivityDay[] = COUNTS.map((count, index) => ({ date: new Date(START + index * 86_400_000).toISOString().slice(0, 10), count }));
const TOTAL = 3218;

type Repository = NonNullable<LatestRepositorySignal["repository"]>;
const ekit: Repository = { name: "ekit", description: "Elias’s personal agent skills and shared instructions for Codex, Claude Code and OpenCode.", href: "https://github.com/3ixas/ekit", pushedAt: "2026-12-17T10:00:00Z" };
const of = (days: ActivityDay[], total = days.reduce((sum, { count }) => sum + count, 0)) => ({ days, total });
/** The year as it stood this many days before, so that today is each weekday in turn: the plain one is a Thursday's. */
const ago = (days: number) => of(year.slice(0, year.length - days));

type Case = { days?: ActivityDay[]; total?: number; stale?: boolean; making?: Repository | null; saved?: boolean };
/** What GitHub can send, one at a time. */
const cases: Record<string, Case> = {
  plain: {},
  wednesday: ago(1),
  tuesday: ago(2),
  monday: ago(3),
  sunday: ago(4),
  saturday: ago(5),
  friday: ago(6),
  zero: of(year.map((day) => ({ ...day, count: 0 }))),
  heavy: of(year.map((day, index) => ({ ...day, count: 20 + ((index * 37) % 41) }))),
  mixed: of(year.map((day, index) => ({ ...day, count: (index * index * 7 + index) % 6 }))),
  stale: { stale: true },
  "year-none": { days: [] },
  "year-none-long": { days: [], making: { ...ekit, name: "an-extraordinarily-long-repository-name-for-a-small-thing", description: `${ekit.description} `.repeat(3).trim() } },
  "making-none": { making: null },
  "making-short": { making: { ...ekit, description: "Agent skills." } },
  "making-plain": { making: { ...ekit, description: null } },
  "making-long": { making: { ...ekit, name: "an-extraordinarily-long-repository-name-for-a-small-thing", description: `${ekit.description} `.repeat(3).trim() } },
  "making-project": { making: { ...ekit, name: "threshold", href: "https://github.com/3ixas/threshold" } },
  "making-saved": { saved: true },
  none: { days: [], making: null },
};

/**
 * GitHub's year from fixture data, one case at a time (`?case=sunday&v=1`), with the page's own scroll: the development
 * server has no token for the real one. Like the other fixtures it exists only with BOARD_FIXTURES=1.
 */
export default async function ScarfFixture({ searchParams }: { searchParams: Promise<{ case?: string }> }) {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();
  const shown = cases[(await searchParams).case ?? "plain"];
  if (!shown) notFound();
  const { days = year, total = TOTAL, stale = false, making = ekit, saved = false } = shown;
  const now = new Date("2026-12-17T12:00:00.000Z");
  const signals = {
    github: { state: days.length ? ("live" as const) : ("unavailable" as const), activity: days, total, updatedAt: stale ? "2026-12-09T12:00:00.000Z" : now.toISOString(), href: "https://github.com/3ixas" },
    latest: { state: saved ? ("unavailable" as const) : ("live" as const), repository: making, updatedAt: now.toISOString() },
    now,
  };

  return (
    <div data-site data-home="">
      <main id="main-content" tabIndex={-1}>
        <div style={{ height: "400vh" }} />
        <section id="off-the-clock" className="section" aria-labelledby="off-the-clock-heading">
          <h2 id="off-the-clock-heading" className="sr-only">
            Off the clock
          </h2>
          <GitHubScarf {...signals} />
          <div className="frame">
            <OffTheClockPanel training={null} book={null} film={null} history={null} year={<GitHubCell {...signals} />} />
          </div>
        </section>
        <div style={{ height: "100vh" }} />
      </main>
    </div>
  );
}
