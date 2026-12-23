"use client";

import type { CSSProperties, MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useState } from "react";
import { getDirectorProgress, getVisibleDirectors } from "@/lib/catalog";
import type { Director, MovieState, RatingValue, SyncSnapshot } from "@/types/movie";
import { StarRating } from "@/components/checklist/star-rating";
import { posterUrl } from "@/lib/posters";

type ChecklistViewProps = {
  directors: Director[];
  movieStates: Record<string, MovieState>;
  syncSnapshot: SyncSnapshot;
  userEmail?: string | null;
  isAdmin?: boolean;
  onToggleWatched: (movieId: string, watched: boolean) => void;
  onSetRating: (movieId: string, rating: RatingValue) => void;
  readOnly?: boolean;
};

export function ChecklistView({
  directors,
  movieStates,
  onSetRating,
  readOnly = false,
}: ChecklistViewProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [isAccountLaunching, setIsAccountLaunching] = useState(false);
  const [openDirectorIds, setOpenDirectorIds] = useState<string[]>([]);
  const deferredQuery = useDeferredValue(query);

  const directorLookup = Object.fromEntries(directors.map((director) => [director.id, director]));
  const visibleDirectors = getVisibleDirectors(directors, movieStates, deferredQuery, "all");
  const [columnCount, setColumnCount] = useState(1);
  const directorColumns = Array.from({ length: columnCount }, () => [] as typeof visibleDirectors);

  visibleDirectors.forEach((director, directorIndex) => {
    directorColumns[directorIndex % columnCount].push(director);
  });

  useEffect(() => {
    function syncColumnCount() {
      if (window.innerWidth >= 1380) {
        setColumnCount(3);
        return;
      }

      if (window.innerWidth >= 980) {
        setColumnCount(2);
        return;
      }

      setColumnCount(1);
    }

    syncColumnCount();
    window.addEventListener("resize", syncColumnCount);

    return () => window.removeEventListener("resize", syncColumnCount);
  }, []);

  function toggleDirector(directorId: string) {
    setOpenDirectorIds((currentIds) =>
      currentIds.includes(directorId)
        ? currentIds.filter((currentId) => currentId !== directorId)
        : [...currentIds, directorId],
    );
  }

  function openSettings(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();

    if (isAccountLaunching) {
      return;
    }

    setIsAccountLaunching(true);
    window.setTimeout(() => {
      router.push("/settings");
    }, 340);
  }

  return (
    <main className="shell shell--catalog">
      <section className="catalog-topbar">
        <div className="catalog-brand">
          <h1>감독 체크리스트</h1>
        </div>
        <div className="catalog-tools">
          <input
            className="search-input search-input--compact"
            type="search"
            value={queryInput}
            onChange={(event) => {
              const nextValue = event.target.value;
              setQueryInput(nextValue);
              if (!isComposing) {
                setQuery(nextValue);
              }
            }}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={(event) => {
              setIsComposing(false);
              setQuery(event.currentTarget.value);
            }}
            placeholder="검색"
            aria-label="감독명 또는 영화명 검색"
          />
          <div className="catalog-meta">
            {!readOnly ? (
              <Link
                className={isAccountLaunching ? "account-link account-link--launching" : "account-link"}
                href="/settings"
                onClick={openSettings}
                aria-label="계정 및 설정"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="account-link__icon">
                  <path d="M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2Z" />
                  <path d="M4.8 20.2c.9-3.5 3.6-5.5 7.2-5.5s6.3 2 7.2 5.5" />
                </svg>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="director-grid">
        {visibleDirectors.length === 0 ? (
          <div className="empty-card">
            <p className="eyebrow">No Results</p>
            <h2>조건에 맞는 감독이나 영화가 없습니다.</h2>
            <p>검색어를 지우거나 필터를 변경해 보세요.</p>
          </div>
        ) : null}

        {directorColumns.map((columnDirectors, columnIndex) => (
          <div className="director-column" key={`director-column-${columnIndex}`}>
            {columnDirectors.map((director) => {
              const isOpen = openDirectorIds.includes(director.id);
              const progress = getDirectorProgress(directorLookup[director.id] ?? director, movieStates);
              const directorIndex = visibleDirectors.findIndex((visibleDirector) => visibleDirector.id === director.id);
              const cardStyle = {
                "--card-progress": `${progress.percentage}%`,
                "--card-order-delay": `${Math.min(directorIndex * 40, 240)}ms`,
              } as CSSProperties;

              return (
                <article
                  key={director.id}
                  className={isOpen ? "director-card director-card--open" : "director-card"}
                  style={cardStyle}
                >
                  <button
                    type="button"
                    className="director-toggle"
                    onClick={() => toggleDirector(director.id)}
                    aria-expanded={isOpen}
                  >
                    <div className="director-heading">
                      <span className="director-index">{director.sortOrder}</span>
                      <div>
                        <p className="director-name">{director.nameKo}</p>
                        <p className="director-name-sub">{director.nameOriginal}</p>
                      </div>
                    </div>
                    <div className="director-meta">
                      <span>{progress.watchedCount}/{progress.totalCount}</span>
                    </div>
                  </button>

                  {isOpen ? (
                    <div className="movie-list">
                      <div className="director-detail-progress">
                        <div className="director-detail-progress__copy">
                          <strong>{progress.percentage}%</strong>
                          <span>
                            {progress.watchedCount} / {progress.totalCount} watched
                          </span>
                        </div>
                        <div className="director-detail-progress__bar" aria-hidden="true">
                          <div
                            className="director-detail-progress__fill"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>
                      {director.movies.map((movie) => {
                        const state = movieStates[movie.id];
                        const watched = state?.watched ?? false;

                        return (
                          <div
                            key={movie.id}
                            className={watched ? "movie-row movie-row--watched" : "movie-row"}
                          >
                            <MoviePoster src={posterUrl(movie)} title={movie.titleKo} />
                            <div className="movie-copy">
                              <p className="movie-title">{movie.titleKo}</p>
                              <p className="movie-meta">
                                {movie.year}
                                {movie.titleOriginal ? ` · ${movie.titleOriginal}` : ""}
                              </p>
                            </div>
                            <div className="movie-actions">
                              <StarRating
                                title={movie.titleKo}
                                value={state?.rating ?? null}
                                onChange={(rating) => onSetRating(movie.id, rating)}
                                disabled={readOnly}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        ))}
      </section>
    </main>
  );
}

function MoviePoster({ src, title }: { src: string | null; title: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <span className="movie-poster movie-poster--empty" aria-hidden="true" />;
  }

  return (
    // TMDB 이미지는 이미 작은 크기(w92)로 받아 오므로 next/image 최적화를 거치지 않는다.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="movie-poster"
      src={src}
      alt={`${title} 포스터`}
      width={32}
      height={48}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
