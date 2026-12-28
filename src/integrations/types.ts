export type SignalState = "live" | "curated" | "pending" | "unavailable";

export type ActivityDay = {
  date: string;
  count: number;
};

/** The past year from GitHub's contribution calendar; unavailable means no pin. */
export type GitHubSignal = {
  state: SignalState;
  activity: ActivityDay[];
  total: number;
  updatedAt: string | null;
  href: string;
};

export type GitHubRepository = {
  name: string;
  description: string | null;
  href: string;
  /** When it was last pushed, as an ISO instant. */
  pushedAt: string;
};

/** My latest public repository, for Now making. */
export type LatestRepositorySignal = {
  state: SignalState;
  repository: GitHubRepository | null;
  updatedAt: string | null;
};

/** The book on my currently-reading shelf. */
export type Book = {
  title: string;
  author: string;
  /** When the book went onto the shelf, which is when I started it. */
  startedAt: string | null;
  coverUrl: string | null;
};

/**
 * Goodreads, live only: book is null when the shelf is empty. "pending" means
 * nothing has been fetched successfully yet, so there is nothing to show.
 */
export type ReadingSignal = {
  state: SignalState;
  book: Book | null;
  href: string;
  updatedAt: string | null;
};

/** The latest film in my Letterboxd diary. */
export type Film = {
  title: string;
  year: string | null;
  /** Out of 5, in half stars. */
  rating: number | null;
  /** The diary date, YYYY-MM-DD. */
  watchedOn: string | null;
  posterUrl: string | null;
  href: string;
};

/** Letterboxd, live only: film is null when the diary is empty. */
export type FilmSignal = {
  state: SignalState;
  film: Film | null;
  href: string;
  updatedAt: string | null;
};
