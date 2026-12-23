"use client";

import { useState } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { submitRequest, useMyRequests } from "@/hooks/use-requests";
import { validateRequest, type RequestDraft } from "@/lib/requests";
import type { CatalogRequestStatus, Director } from "@/types/movie";

const NEW_DIRECTOR = "__new__";

const STATUS_LABEL: Record<CatalogRequestStatus, string> = {
  pending: "검토 중",
  approved: "추가됨",
  rejected: "반려됨",
};

function emptyDraft(): RequestDraft {
  return { directorId: null, directorNameKo: "", directorNameOriginal: "", titleKo: "", titleOriginal: "", year: new Date().getFullYear(), note: "" };
}

/** 설정 화면: 목록에 없는 감독·영화를 관리자에게 추가 요청한다. */
export function RequestForm({ uid, email, catalog }: { uid: string; email: string | null; catalog: Director[] }) {
  const { pushToast } = useToast();
  const myRequests = useMyRequests(uid);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<RequestDraft>(emptyDraft);
  const [directorChoice, setDirectorChoice] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof RequestDraft>(key: K, value: RequestDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const { value, error } = validateRequest(
      { ...draft, directorId: directorChoice && directorChoice !== NEW_DIRECTOR ? directorChoice : null },
      catalog,
    );
    if (!value) {
      pushToast(error ?? "입력을 확인해 주세요.");
      return;
    }
    setSaving(true);
    try {
      await submitRequest(uid, email, value);
      pushToast("요청을 보냈어요. 관리자가 확인하면 목록에 추가돼요.", "success");
      setDraft(emptyDraft());
      setDirectorChoice("");
      setOpen(false);
    } catch {
      pushToast("요청을 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="request-section" aria-labelledby="request-title">
      <div className="request-head">
        <h2 id="request-title">감독·영화 추가 요청</h2>
        {!open ? (
          <button type="button" className="ghost-link" onClick={() => setOpen(true)}>
            요청하기
          </button>
        ) : null}
      </div>
      <p className="request-hint">목록에 없는 영화나 감독을 적어 보내면 관리자가 확인한 뒤 추가해요.</p>

      {open ? (
        <form className="request-form" onSubmit={submit}>
          <label className="field-label">
            감독
            <select className="text-input" value={directorChoice} onChange={(e) => setDirectorChoice(e.target.value)} required>
              <option value="" disabled>
                감독을 고르세요
              </option>
              {catalog.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nameKo}
                </option>
              ))}
              <option value={NEW_DIRECTOR}>+ 목록에 없는 감독</option>
            </select>
          </label>

          {directorChoice === NEW_DIRECTOR ? (
            <div className="request-grid">
              <label className="field-label">
                감독 이름(한글)
                <input className="text-input" value={draft.directorNameKo} maxLength={60} onChange={(e) => set("directorNameKo", e.target.value)} />
              </label>
              <label className="field-label">
                감독 이름(원어)
                <input className="text-input" value={draft.directorNameOriginal} maxLength={60} onChange={(e) => set("directorNameOriginal", e.target.value)} />
              </label>
            </div>
          ) : null}

          <div className="request-grid">
            <label className="field-label">
              영화 제목(한글)
              <input className="text-input" value={draft.titleKo} maxLength={120} onChange={(e) => set("titleKo", e.target.value)} />
            </label>
            <label className="field-label">
              원제
              <input className="text-input" value={draft.titleOriginal} maxLength={120} onChange={(e) => set("titleOriginal", e.target.value)} />
            </label>
          </div>
          <div className="request-grid">
            <label className="field-label">
              개봉 연도
              <input className="text-input" type="number" inputMode="numeric" value={draft.year} onChange={(e) => set("year", Number(e.target.value))} />
            </label>
            <label className="field-label">
              메모 (선택)
              <input className="text-input" value={draft.note} maxLength={300} placeholder="예: 감독판 포함" onChange={(e) => set("note", e.target.value)} />
            </label>
          </div>

          <div className="request-actions">
            <button type="button" className="ghost-link" onClick={() => setOpen(false)}>
              취소
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "보내는 중..." : "요청 보내기"}
            </button>
          </div>
        </form>
      ) : null}

      {myRequests.length > 0 ? (
        <ul className="request-list">
          {myRequests.slice(0, 8).map((r) => (
            <li key={r.id}>
              <span className="request-list__title">
                {r.titleKo} <span className="request-list__meta">{r.directorNameKo} · {r.year}</span>
              </span>
              <span className={`status-pill status-pill--${r.status}`}>{STATUS_LABEL[r.status]}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
