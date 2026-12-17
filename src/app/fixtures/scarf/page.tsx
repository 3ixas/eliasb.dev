import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { GitHubCell, OffTheClockPanel } from "@/components/site/off-the-clock-cells";
import { GitHubScarf } from "@/components/site/github-scarf";
import { ekit, NOW, TOTAL, year } from "@/app/fixtures/github-year";
import type { ActivityDay, LatestRepositorySignal } from "@/integrations/types";

type Repository = NonNullable<LatestRepositorySignal["repository"]>;

export const metadata: Metadata = { robots: { index: false, follow: false } };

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
  const now = NOW;
  const signals = {
    github: { state: days.length ? ("live" as const) : ("unavailable" as const), activity: days, total, updatedAt: stale ? "2026-12-09T12:00:00.000Z" : now.toISOString(), href: "https://github.com/3ixas" },
    latest: { state: saved ? ("unavailable" as const) : ("live" as const), repository: making, updatedAt: now.toISOString() },
    now,
  };

  return (
    <div data-site data-home="">
      <main id="main-content" tabIndex={-1}>
        <div style={{ height: "600vh" }} />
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
