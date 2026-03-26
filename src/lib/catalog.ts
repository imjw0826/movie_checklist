import { directors } from "@/data/directors";
import type { Director, Movie, MovieFilter, MovieState, RatingValue } from "@/types/movie";

function normalizeRating(value: number | null | undefined): RatingValue | null {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return null;
  }

  const rounded = Math.round(value * 2) / 2;

  if (rounded < 0.5 || rounded > 5) {
    return null;
  }

  return rounded as RatingValue;
}

export function normalizeMovieState(movieId: string, value?: Partial<MovieState> | null): MovieState {
  const watched = Boolean(value?.watched);
  const nextRating = normalizeRating(value?.rating);
  const rating = watched ? nextRating : null;

  return {
    movieId,
    watched,
    rating,
    updatedAt: value?.updatedAt ?? null,
  };
}

export function matchesSearch(movie: Movie, director: Director, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();

  if (!query) {
    return true;
  }

  return [movie.titleKo, movie.titleOriginal, director.nameKo, director.nameOriginal]
    .filter(Boolean)
    .some((value) => value!.toLowerCase().includes(query));
}

export function matchesFilter(movieId: string, filter: MovieFilter, states: Record<string, MovieState>): boolean {
  const movieState = states[movieId];

  switch (filter) {
    case "watched":
      return movieState?.watched === true;
    case "unwatched":
      return movieState?.watched !== true;
    case "rated":
      return movieState?.rating != null;
    case "all":
    default:
      return true;
  }
}

export function getVisibleDirectors(
  catalog: Director[],
  states: Record<string, MovieState>,
  query: string,
  filter: MovieFilter,
): Director[] {
  return catalog
    .map((director) => {
      const movies = director.movies.filter((movie) => {
        const matchesQuery = matchesSearch(movie, director, query);
        const passesFilter = matchesFilter(movie.id, filter, states);
        return matchesQuery && passesFilter;
      });

      return {
        ...director,
        movies,
      };
    })
    .filter((director) => director.movies.length > 0);
}

export function getDirectorProgress(director: Director, states: Record<string, MovieState>) {
  const watchedCount = director.movies.filter((movie) => states[movie.id]?.watched).length;
  return {
    watchedCount,
    totalCount: director.movies.length,
    percentage: director.movies.length === 0 ? 0 : Math.round((watchedCount / director.movies.length) * 100),
  };
}

export function getOverallProgress(states: Record<string, MovieState>, catalog: Director[] = directors) {
  const allMovies = catalog.flatMap((director) => director.movies);
  const watchedCount = allMovies.filter((movie) => states[movie.id]?.watched).length;
  const ratedCount = allMovies.filter((movie) => states[movie.id]?.watched && states[movie.id]?.rating != null).length;

  return {
    watchedCount,
    ratedCount,
    totalCount: allMovies.length,
    percentage: allMovies.length === 0 ? 0 : Math.round((watchedCount / allMovies.length) * 100),
  };
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeCatalog(catalog: Director[]) {
  return catalog.map((director, directorIndex) => {
    const directorId = slugify(director.id || director.nameOriginal || director.nameKo || `director-${directorIndex + 1}`);

    return {
      ...director,
      id: directorId,
      sortOrder: directorIndex + 1,
      movies: director.movies.map((movie, movieIndex) => ({
        ...movie,
        id: slugify(movie.id || movie.titleOriginal || movie.titleKo || `movie-${movieIndex + 1}`),
        directorId,
        year: Number(movie.year) || new Date().getFullYear(),
      })),
    };
  });
}

export function getMovieIdSet(catalog: Director[]) {
  return new Set(catalog.flatMap((director) => director.movies.map((movie) => movie.id)));
}

export function formatSyncLabel(value: string | null): string {
  if (!value) {
    return "아직 동기화되지 않음";
  }

  const date = new Date(value);
  return `${date.toLocaleDateString("ko-KR")} ${date.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  })} 동기화`;
}
