"use client";

import Link from "next/link";
import { useState } from "react";
import { useCatalog } from "@/hooks/use-catalog";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingScreen } from "@/components/common/loading-screen";
import type { Director } from "@/types/movie";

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
