"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getOverallProgress, formatSyncLabel } from "@/lib/catalog";
import type { Director, MovieState, SyncSnapshot } from "@/types/movie";
import { RequestForm } from "@/components/requests/request-form";

type SettingsViewProps = {
  uid?: string;
  email: string | null | undefined;
  catalog: Director[];
  syncSnapshot: SyncSnapshot;
  movieStates: Record<string, MovieState>;
  isAdmin?: boolean;
  onLogout: () => Promise<void>;
};

export function SettingsView({ uid, email, catalog, syncSnapshot, movieStates, isAdmin = false, onLogout }: SettingsViewProps) {
  const router = useRouter();
  const progress = getOverallProgress(movieStates, catalog);
  const syncCopy = syncSnapshot.pendingCount > 0 ? "변경사항을 저장하는 중입니다." : `${formatSyncLabel(syncSnapshot.lastSyncedAt)} 저장되었습니다.`;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.push("/");
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <main className="shell shell--narrow shell--centered">
      <section className="settings-card">
        <Link href="/" className="settings-close" aria-label="체크리스트로 돌아가기">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="settings-close__icon">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </Link>
        <div className="settings-header">
          <div>
            <h1>설정</h1>
          </div>
        </div>

        <div className="settings-prose">
          <p>
            현재 {email ?? "이메일이 없는 계정"}으로 로그인되어 있습니다.
          </p>
          <p>
            지금까지 {progress.watchedCount}편을 기록했습니다.
            <br />
            {syncCopy}
          </p>
        </div>

        {uid ? <RequestForm uid={uid} email={email ?? null} catalog={catalog} /> : null}

        <div className="settings-actions">
          {isAdmin ? (
            <Link href="/admin" className="ghost-link">
              관리자
            </Link>
          ) : null}
        </div>

        <button type="button" className="danger-button" onClick={onLogout}>
          로그아웃
        </button>
      </section>
    </main>
  );
}
