"use client";

import Link from "next/link";
import { getOverallProgress, formatSyncLabel } from "@/lib/catalog";
import type { Director, MovieState, SyncSnapshot } from "@/types/movie";

type SettingsViewProps = {
  email: string | null | undefined;
  catalog: Director[];
  syncSnapshot: SyncSnapshot;
  movieStates: Record<string, MovieState>;
  isAdmin?: boolean;
  onLogout: () => Promise<void>;
};

export function SettingsView({ email, catalog, syncSnapshot, movieStates, isAdmin = false, onLogout }: SettingsViewProps) {
  const progress = getOverallProgress(movieStates, catalog);

  return (
    <main className="shell shell--narrow shell--centered">
      <section className="settings-card">
        <div className="settings-header">
          <div>
            <p className="eyebrow">Account</p>
            <h1>설정</h1>
          </div>
          <Link href="/" className="ghost-link">
            체크리스트로 돌아가기
          </Link>
          {isAdmin ? (
            <Link href="/admin" className="ghost-link">
              관리자
            </Link>
          ) : null}
        </div>

        <div className="settings-grid">
          <article className="settings-panel">
            <h2>로그인 계정</h2>
            <p>{email ?? "이메일 없음"}</p>
          </article>
          <article className="settings-panel">
            <h2>동기화 상태</h2>
            <p>{syncSnapshot.pendingCount > 0 ? "저장 중" : formatSyncLabel(syncSnapshot.lastSyncedAt)}</p>
          </article>
          <article className="settings-panel">
            <h2>감상 진행률</h2>
            <p>
              {progress.watchedCount} / {progress.totalCount} 작품 완료
            </p>
          </article>
          <article className="settings-panel">
            <h2>카탈로그 규모</h2>
            <p>{catalog.length}명의 감독</p>
          </article>
        </div>

        <button type="button" className="danger-button" onClick={onLogout}>
          로그아웃
        </button>
      </section>
    </main>
  );
}
