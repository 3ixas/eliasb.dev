/** Half stars as the film card shows them: 4.5 is ★★★★½. */
function stars(rating: number) {
  return "★".repeat(Math.floor(rating)) + (rating % 1 ? "½" : "");
}

/**
 * The film's two lines, each missing where its half is, and both as they are heard: "Watched 14 Sept" over the title and
 * "★★★★" under it, heard as "Watched 14 September, rated 4 out of 5".
 * The row leads with "Last watched" where the ticket says "Watched".
 */
export function filmLine(watched: { short: string; long: string } | null, rating: number | null, lead = "Watched") {
  if (!watched && !rating) return null;
  const rated = rating && `rated ${rating} out of 5`;
  return {
    dated: watched && `${lead} ${watched.short.replace(" ", "\u00a0")}`,
    stars: rating ? stars(rating) : null,
    spoken: watched ? [`${lead} ${watched.long}`, rated].filter(Boolean).join(", ") : `Rated ${rating} out of 5`,
  };
}
