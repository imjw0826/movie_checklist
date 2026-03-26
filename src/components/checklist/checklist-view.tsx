"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { getDirectorProgress, getVisibleDirectors, formatSyncLabel } from "@/lib/catalog";
import type { Director, MovieFilter, MovieState, RatingValue, SyncSnapshot } from "@/types/movie";
import { StarRating } from "@/components/checklist/star-rating";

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

const FILTERS: { label: string; value: MovieFilter }[] = [
  { label: "전체", value: "all" },
  { label: "본 영화", value: "watched" },
  { label: "안 본 영화", value: "unwatched" },
  { label: "평점 있음", value: "rated" },
];

export function ChecklistView({
  directors,
  movieStates,
  syncSnapshot,
  userEmail,
  isAdmin = false,
  onToggleWatched,
  onSetRating,
  readOnly = false,
}: ChecklistViewProps) {
  const [query, setQuery] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [isComposing, setIsComposing] = useState(false);
  const [filter, setFilter] = useState<MovieFilter>("all");
  const [openDirectorIds, setOpenDirectorIds] = useState<string[]>([]);
  const deferredQuery = useDeferredValue(query);

  const directorLookup = Object.fromEntries(directors.map((director) => [director.id, director]));
  const visibleDirectors = getVisibleDirectors(directors, movieStates, deferredQuery, filter);
  const syncLabel =
    syncSnapshot.pendingCount > 0
      ? `${syncSnapshot.pendingCount}건 저장 중`
      : formatSyncLabel(syncSnapshot.lastSyncedAt);

  function toggleDirector(directorId: string) {
    setOpenDirectorIds((currentIds) =>
      currentIds.includes(directorId)
        ? currentIds.filter((currentId) => currentId !== directorId)
        : [...currentIds, directorId],
    );
  }

  return (
    <main className="shell shell--catalog">
      <section className="catalog-topbar">
        <div className="catalog-brand">
          <p className="eyebrow">Director Index</p>
          <h1>감독 체크리스트</h1>
          <p className="catalog-copy">
            감독별 필모그래피를 가볍고 단정한 카드 레이아웃으로 정리했습니다.
          </p>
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
            <span className="sync-chip">{syncLabel}</span>
            {userEmail ? <span className="email-chip">{userEmail}</span> : null}
            {!readOnly && isAdmin ? (
              <Link className="ghost-link" href="/admin">
                관리자
              </Link>
            ) : null}
            {!readOnly ? (
              <Link className="ghost-link" href="/settings">
                설정
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="filter-bar" role="tablist" aria-label="영화 필터">
        <div className="filter-row">
          {FILTERS.map((entry) => (
            <button
              key={entry.value}
              type="button"
              className={entry.value === filter ? "filter-chip filter-chip--active" : "filter-chip"}
              onClick={() => setFilter(entry.value)}
            >
              {entry.label}
            </button>
          ))}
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

        {visibleDirectors.map((director) => {
          const isOpen = openDirectorIds.includes(director.id);
          const progress = getDirectorProgress(directorLookup[director.id] ?? director, movieStates);
          const cardStyle = {
            "--card-progress": `${progress.percentage}%`,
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
                  <span className="director-index">{String(director.sortOrder).padStart(2, "0")}</span>
                  <div>
                    <p className="director-name">{director.nameKo}</p>
                    <p className="director-name-sub">{director.nameOriginal}</p>
                  </div>
                </div>
                <div className="director-meta">
                  <span>
                    {progress.watchedCount}/{progress.totalCount}
                  </span>
                  <strong>{progress.percentage}%</strong>
                  <small>{isOpen ? "CLOSE" : "OPEN"}</small>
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
                        <div className="movie-copy">
                          <p className="movie-title">{movie.titleKo}</p>
                          <p className="movie-meta">
                            {movie.year}
                            {movie.titleOriginal ? ` · ${movie.titleOriginal}` : ""}
                          </p>
                        </div>
                        <div className="movie-actions">
                          <button
                            type="button"
                            className={watched ? "watch-toggle watch-toggle--active" : "watch-toggle"}
                            onClick={() => onToggleWatched(movie.id, !watched)}
                            disabled={readOnly}
                            aria-pressed={watched}
                          >
                            {watched ? "봤음" : "안 봄"}
                          </button>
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
      </section>
    </main>
  );
}
