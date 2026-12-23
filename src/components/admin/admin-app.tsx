"use client";

import Link from "next/link";
import { useState } from "react";
import { useCatalog } from "@/hooks/use-catalog";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingScreen } from "@/components/common/loading-screen";
import { setRequestStatus, usePendingRequests } from "@/hooks/use-requests";
import { applyRequest } from "@/lib/requests";
import type { CatalogRequest, Director } from "@/types/movie";

function emptyDirector(index: number): Director {
  return {
    id: `director-${index + 1}`,
    nameKo: "",
    nameOriginal: "",
    sortOrder: index + 1,
    movies: [],
  };
}

export function AdminApp() {
  const { pushToast } = useToast();
  const { catalog, isLoading, isSaving, saveCatalog } = useCatalog(pushToast);

  if (isLoading) {
    return <LoadingScreen label="관리자 페이지를 불러오는 중..." />;
  }

  return (
    <AdminEditor
      initialCatalog={catalog}
      isSaving={isSaving}
      onSave={saveCatalog}
    />
  );
}

function AdminEditor({
  initialCatalog,
  isSaving,
  onSave,
}: {
  initialCatalog: Director[];
  isSaving: boolean;
  onSave: (catalog: Director[]) => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [draftCatalog, setDraftCatalog] = useState<Director[]>(initialCatalog);
  const pendingRequests = usePendingRequests(true);
  const [decidingId, setDecidingId] = useState<string | null>(null);

  /** 승인: 지금 편집 중인 초안에 반영하고 곧바로 저장한 뒤 요청을 '추가됨'으로 바꾼다. */
  async function approveRequest(request: CatalogRequest) {
    setDecidingId(request.id);
    try {
      const { catalog: nextCatalog, added } = applyRequest(draftCatalog, request);
      if (added) {
        await onSave(nextCatalog);
        setDraftCatalog(nextCatalog);
      }
      await setRequestStatus(request.id, "approved");
      pushToast(added ? `‘${request.titleKo}’을 추가했습니다.` : "이미 목록에 있어 요청만 승인했습니다.", "success");
    } catch {
      pushToast("요청을 처리하지 못했습니다.");
    } finally {
      setDecidingId(null);
    }
  }

  async function rejectRequest(request: CatalogRequest) {
    setDecidingId(request.id);
    try {
      await setRequestStatus(request.id, "rejected");
    } catch {
      pushToast("요청을 처리하지 못했습니다.");
    } finally {
      setDecidingId(null);
    }
  }

  function updateDirector(directorIndex: number, patch: Partial<Director>) {
    const nextCatalog = structuredClone(draftCatalog);
    nextCatalog[directorIndex] = {
      ...nextCatalog[directorIndex],
      ...patch,
    };
    setDraftCatalog(nextCatalog);
  }

  function updateMovie(
    directorIndex: number,
    movieIndex: number,
    patch: Partial<Director["movies"][number]>,
  ) {
    const nextCatalog = structuredClone(draftCatalog);
    nextCatalog[directorIndex].movies[movieIndex] = {
      ...nextCatalog[directorIndex].movies[movieIndex],
      ...patch,
    };
    setDraftCatalog(nextCatalog);
  }

  function addDirector() {
    setDraftCatalog((currentCatalog) => [...currentCatalog, emptyDirector(currentCatalog.length)]);
    pushToast("감독 초안이 추가되었습니다.", "success");
  }

  function removeDirector(directorIndex: number) {
    setDraftCatalog((currentCatalog) => currentCatalog.filter((_, index) => index !== directorIndex));
  }

  function addMovie(directorIndex: number) {
    const nextCatalog = structuredClone(draftCatalog);
    nextCatalog[directorIndex].movies.push({
      id: `movie-${Date.now()}`,
      directorId: nextCatalog[directorIndex].id,
      titleKo: "",
      titleOriginal: "",
      year: new Date().getFullYear(),
    });
    setDraftCatalog(nextCatalog);
  }

  function removeMovie(directorIndex: number, movieIndex: number) {
    const nextCatalog = structuredClone(draftCatalog);
    nextCatalog[directorIndex].movies = nextCatalog[directorIndex].movies.filter((_, index) => index !== movieIndex);
    setDraftCatalog(nextCatalog);
  }

  return (
    <main className="shell shell--catalog">
      <section className="settings-card">
        <div className="settings-header">
          <div>
            <p className="eyebrow">Catalog Admin</p>
            <h1>감독 / 영화 관리자</h1>
          </div>
          <Link href="/" className="ghost-link">
            체크리스트로 돌아가기
          </Link>
        </div>

        <div className="admin-toolbar">
          <button type="button" className="ghost-link admin-add-button" onClick={addDirector}>
            감독 추가
          </button>
          <button
            type="button"
            className="primary-button admin-save-button"
            onClick={async () => {
              await onSave(draftCatalog);
              pushToast("카탈로그를 저장했습니다.", "success");
            }}
            disabled={isSaving}
          >
            {isSaving ? "저장 중..." : "변경 저장"}
          </button>
        </div>

        {pendingRequests.length > 0 ? (
          <section className="admin-card request-review" aria-label="추가 요청">
            <div className="admin-card-header">
              <strong>추가 요청 {pendingRequests.length}건</strong>
            </div>
            <p className="request-hint">승인하면 지금 편집 중인 내용과 함께 바로 저장됩니다.</p>
            <ul className="request-list">
              {pendingRequests.map((r) => (
                <li key={r.id}>
                  <span className="request-list__title">
                    {r.titleKo}
                    {r.titleOriginal ? ` (${r.titleOriginal})` : ""}{" "}
                    <span className="request-list__meta">
                      {r.directorNameKo}
                      {r.directorId ? "" : " · 새 감독"} · {r.year}
                      {r.requesterEmail ? ` · ${r.requesterEmail}` : ""}
                      {r.note ? ` · ${r.note}` : ""}
                    </span>
                  </span>
                  <span className="request-list__actions">
                    <button type="button" className="ghost-link" disabled={decidingId === r.id || isSaving} onClick={() => void rejectRequest(r)}>
                      반려
                    </button>
                    <button type="button" className="primary-button" disabled={decidingId === r.id || isSaving} onClick={() => void approveRequest(r)}>
                      승인
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="admin-list">
          {draftCatalog.map((director, directorIndex) => (
            <section key={`${director.id}-${directorIndex}`} className="admin-card">
              <div className="admin-card-header">
                <strong>{director.sortOrder}. 감독</strong>
                <button type="button" className="ghost-link" onClick={() => removeDirector(directorIndex)}>
                  감독 삭제
                </button>
              </div>

              <div className="admin-grid">
                <label className="field-label">
                  감독명(한글)
                  <input
                    className="text-input"
                    value={director.nameKo}
                    onChange={(event) => updateDirector(directorIndex, { nameKo: event.target.value })}
                  />
                </label>
                <label className="field-label">
                  감독명(원문)
                  <input
                    className="text-input"
                    value={director.nameOriginal ?? ""}
                    onChange={(event) => updateDirector(directorIndex, { nameOriginal: event.target.value })}
                  />
                </label>
              </div>

              <div className="admin-movie-list">
                {director.movies.map((movie, movieIndex) => (
                  <div key={`${movie.id}-${movieIndex}`} className="admin-movie-row">
                    <input
                      className="text-input"
                      placeholder="영화 제목(한글)"
                      value={movie.titleKo}
                      onChange={(event) => updateMovie(directorIndex, movieIndex, { titleKo: event.target.value })}
                    />
                    <input
                      className="text-input"
                      placeholder="원제"
                      value={movie.titleOriginal ?? ""}
                      onChange={(event) => updateMovie(directorIndex, movieIndex, { titleOriginal: event.target.value })}
                    />
                    <input
                      className="text-input"
                      placeholder="포스터 경로 (TMDB, 예: /abc.jpg)"
                      value={movie.posterPath ?? ""}
                      onChange={(event) => updateMovie(directorIndex, movieIndex, { posterPath: event.target.value.trim() || undefined })}
                    />
                    <input
                      className="text-input"
                      type="number"
                      placeholder="연도"
                      value={movie.year}
                      onChange={(event) => updateMovie(directorIndex, movieIndex, { year: Number(event.target.value) })}
                    />
                    <button type="button" className="ghost-link" onClick={() => removeMovie(directorIndex, movieIndex)}>
                      삭제
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className="ghost-link admin-add-button" onClick={() => addMovie(directorIndex)}>
                영화 추가
              </button>
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
