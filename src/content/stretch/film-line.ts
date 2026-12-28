/** Half stars as the film card shows them: 4.5 is ★★★★½. */
function stars(rating: number) {
  return "★".repeat(Math.floor(rating)) + (rating % 1 ? "½" : "");
}

/** A line as it is shown, and as it is heard. */
type Line = { shown: string; heard: string };

/**
 * The film's two lines: "Watched 14 Sept" over its title, heard as "Watched 14 September", and "★★★★" under it, heard as
 * "Rated 4 out of 5". With no date the first is its lead alone, and with no rating there is no second.
 * The row leads with "Last watched" where the ticket says "Watched".
 */
export function filmLine(watched: { short: string; long: string } | null, rating: number | null, lead = "Watched"): { dated: Line; rated: Line | null } {
  return {
    dated: watched ? { shown: `${lead} ${watched.short.replace(" ", "\u00a0")}`, heard: `${lead} ${watched.long}` } : { shown: lead, heard: lead },
    rated: rating ? { shown: stars(rating), heard: `Rated ${rating} out of 5` } : null,
  };
}
