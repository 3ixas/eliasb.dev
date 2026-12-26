import type { ActivityDay, LatestRepositorySignal } from "@/integrations/types";

/** His public year, as github.com/users/3ixas/contributions gave it on 17 December 2026, from its first day. */
const START = Date.parse("2025-12-14T00:00:00Z");
const COUNTS = "0 0 2 5 0 6 0 0 0 0 0 0 0 0 0 2 1 1 1 0 3 0 3 10 16 10 32 2 0 0 0 0 0 0 4 7 11 4 4 3 7 4 4 3 3 0 2 0 8 0 5 0 0 6 0 0 0 5 4 2 8 5 0 2 6 9 0 9 0 0 0 1 18 28 5 0 0 1 18 3 7 0 1 2 12 7 0 6 2 0 2 3 8 0 27 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 5 0 46 2 13 0 6 2 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 17 1 3 0 0 0 0 0 0 0 8 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 13 43 8 42 73 0 10 29 4 21 5 2 27 3 2 0 8 0 0 0 0 3 16 0 40 21 4 11 11 2 5 1 2 0 0 8 22 3 0 0 0 0 0 0 0 0 0 0 54 30 0 0 0 2 0 2 27 6 20 28 14 30 5 31 12 40 21 6 1 6 4 20 73 28 40 72 96 21 3 16 54 22 8 47 7 32 17 6 14 6 37 31 33 22 23 6 29 0 14 2 0 22 24 113 7 6 2 37 20 10 6 26 31 23 57 20 5 14 21 20 32 53 14 16 33 23 17 6 45 43 119 51 33 21 20 58 16 11 25 25 14 39 1".split(" ").map(Number);
export const year: ActivityDay[] = COUNTS.map((count, index) => ({ date: new Date(START + index * 86_400_000).toISOString().slice(0, 10), count }));
export const TOTAL = 3218;

type Repository = NonNullable<LatestRepositorySignal["repository"]>;
export const ekit: Repository = { name: "ekit", description: "Elias’s personal agent skills and shared instructions for Codex, Claude Code and OpenCode.", href: "https://github.com/3ixas/ekit", pushedAt: "2026-12-17T10:00:00Z" };

/** When GitHub was asked. */
export const NOW = new Date("2026-12-17T12:00:00.000Z");
