import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { ekit, TOTAL, year } from "@/app/fixtures/github-year";
import { Homepage } from "@/components/site/homepage";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * The homepage with GitHub's year in it: the development server has no token for the real one, so nothing else shows the
 * lower page whole. Like the other fixtures it exists only with BOARD_FIXTURES=1.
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
      }}
    />
  );
}
