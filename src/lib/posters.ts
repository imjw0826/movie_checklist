import posterPaths from "@/data/posters.json";
import type { Movie } from "@/types/movie";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
const generated = posterPaths as Record<string, string>;

/** TMDB 포스터 경로("/abc.jpg")를 고른다. 관리자가 직접 넣은 값이 먼저, 없으면 스크립트가 모은 값. */
export function posterPathFor(movie: Pick<Movie, "id" | "posterPath">): string | null {
  const path = movie.posterPath?.trim() || generated[movie.id];
  return path && /^\/[\w.-]+\.(jpe?g|png|webp)$/i.test(path) ? path : null;
}

export function posterUrl(movie: Pick<Movie, "id" | "posterPath">, size: "w92" | "w154" | "w185" = "w92"): string | null {
  const path = posterPathFor(movie);
  return path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null;
}
