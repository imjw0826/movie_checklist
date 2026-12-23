"use client";

import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type Timestamp,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { firestore } from "@/lib/firebase/client";
import type { RequestDraft } from "@/lib/requests";
import type { CatalogRequest, CatalogRequestStatus } from "@/types/movie";

const COLLECTION = "requests";

function toRequest(id: string, data: DocumentData): CatalogRequest {
  const created = data.createdAt as Timestamp | null | undefined;
  return {
    id,
    directorId: data.directorId ?? null,
    directorNameKo: data.directorNameKo ?? "",
    directorNameOriginal: data.directorNameOriginal ?? "",
    titleKo: data.titleKo ?? "",
    titleOriginal: data.titleOriginal ?? "",
    year: Number(data.year) || 0,
    note: data.note ?? "",
    requesterUid: data.requesterUid ?? "",
    requesterEmail: data.requesterEmail ?? null,
    status: (data.status as CatalogRequestStatus) ?? "pending",
    createdAt: created?.toDate ? created.toDate().toISOString() : null,
  };
}

const newestFirst = (a: CatalogRequest, b: CatalogRequest) => (b.createdAt ?? "9").localeCompare(a.createdAt ?? "9");

/** 내 요청 목록 (uid가 없으면 구독하지 않음). */
export function useMyRequests(uid: string | null) {
  const [requests, setRequests] = useState<CatalogRequest[]>([]);

  useEffect(() => {
    if (!firestore || !uid) return;
    return onSnapshot(
      query(collection(firestore, COLLECTION), where("requesterUid", "==", uid)),
      (snap) => setRequests(snap.docs.map((d) => toRequest(d.id, d.data())).sort(newestFirst)),
      () => setRequests([]),
    );
  }, [uid]);

  return requests;
}

/** 관리자용: 승인을 기다리는 요청 */
export function usePendingRequests(enabled: boolean) {
  const [requests, setRequests] = useState<CatalogRequest[]>([]);

  useEffect(() => {
    if (!firestore || !enabled) return;
    return onSnapshot(
      query(collection(firestore, COLLECTION), where("status", "==", "pending")),
      (snap) => setRequests(snap.docs.map((d) => toRequest(d.id, d.data())).sort(newestFirst).reverse()),
      () => setRequests([]),
    );
  }, [enabled]);

  return requests;
}

export async function submitRequest(uid: string, email: string | null, draft: RequestDraft) {
  if (!firestore) throw new Error("Firebase가 연결되지 않았습니다.");
  await addDoc(collection(firestore, COLLECTION), {
    ...draft,
    requesterUid: uid,
    requesterEmail: email,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function setRequestStatus(id: string, status: Exclude<CatalogRequestStatus, "pending">) {
  if (!firestore) throw new Error("Firebase가 연결되지 않았습니다.");
  await updateDoc(doc(firestore, COLLECTION, id), { status, decidedAt: serverTimestamp() });
}
