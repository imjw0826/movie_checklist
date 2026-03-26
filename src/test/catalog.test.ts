import { describe, expect, it } from "vitest";
import { directors } from "@/data/directors";
import { getOverallProgress, getVisibleDirectors, normalizeMovieState } from "@/lib/catalog";
import type { MovieState } from "@/types/movie";

describe("catalog helpers", () => {
  it("filters by movie title and watched status", () => {
    const states: Record<string, MovieState> = {
      parasite: {
        movieId: "parasite",
        watched: true,
        rating: 5,
        updatedAt: null,
      },
    };

    const visible = getVisibleDirectors(directors, states, "기생충", "watched");

    expect(visible).toHaveLength(1);
    expect(visible[0]?.id).toBe("bong-joon-ho");
    expect(visible[0]?.movies.map((movie) => movie.id)).toEqual(["parasite"]);
  });

  it("counts watched and rated movies across the full catalog", () => {
    const states: Record<string, MovieState> = {
      parasite: { movieId: "parasite", watched: true, rating: 5, updatedAt: null },
      oldboy: { movieId: "oldboy", watched: true, rating: null, updatedAt: null },
      memento: { movieId: "memento", watched: false, rating: 4, updatedAt: null },
    };

    const progress = getOverallProgress(states);

    expect(progress.watchedCount).toBe(2);
    expect(progress.ratedCount).toBe(1);
    expect(progress.totalCount).toBeGreaterThan(150);
  });

  it("drops rating values when a movie is marked as unwatched", () => {
    const state = normalizeMovieState("memento", {
      watched: false,
      rating: 5,
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    expect(state.watched).toBe(false);
    expect(state.rating).toBeNull();
  });

  it("keeps half-star ratings for watched movies", () => {
    const state = normalizeMovieState("memento", {
      watched: true,
      rating: 3.5,
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    expect(state.rating).toBe(3.5);
  });
});
